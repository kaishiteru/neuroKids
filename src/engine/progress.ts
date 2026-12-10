import type { Rng } from './rng';
import { BANK, drawHistory, isBankSkill } from './history';
import { SKILL_BY_ID, makeProblem, problemFromDraft, skillsOf } from './skills';
import type { Grade, Level, Problem, SkillId, Subject } from './types';

/** Points a skill can hold. Four pips of three points each. */
export const MAX_POINTS = 12;
/** A skill opens once everything it needs has this many points. */
export const UNLOCK_AT = 5;
/** How many unmastered skills get most of the airtime at once. */
const FOCUS_SIZE = 3;
/** A missed card comes back after this many other cards. */
const RETRY_GAP = 3;
/** How many recent prompts to steer away from. */
const RECENT = 6;

export interface SkillState {
  points: number;
  seen: number;
  correct: number;
  /** Value of the global card counter when this skill last appeared. */
  last: number;
}

export interface Progress {
  subject: Subject;
  /** The grade the questions are pitched at. Missing in older saves. */
  grade?: Grade;
  skills: Partial<Record<SkillId, SkillState>>;
  unlocked: SkillId[];
  /** Total cards answered, used as a clock for spacing. */
  cards: number;
  /** Missed problems waiting to come back. */
  retry: { due: number; problem: Problem }[];
  /** Prompts of the last few cards, so the same question is not dealt twice in a row. */
  recent: string[];
  /** For question-bank topics: the questions already dealt in the current pass, so none repeats early. */
  dealt?: Partial<Record<SkillId, string[]>>;
}

export const DEFAULT_GRADE: Grade = 6;
export const gradeOf = (p: Progress): Grade => p.grade ?? DEFAULT_GRADE;

/** Question-bank level a grade starts each topic at. Points in the topic raise it from there. */
const BANK_BASE: Record<Grade, number> = { 5: 1, 6: 1, 7: 2, 8: 2, 9: 3, 10: 4 };

/**
 * Give a maths learner credit for what their grade has already covered, so a
 * ninth grader does not begin with times tables. Never lowers anything.
 */
function applyHeadStart(p: Progress, grade: number): Progress {
  const skills = { ...p.skills };
  const unlocked = [...p.unlocked];
  for (const s of skillsOf('maths')) {
    const ahead = grade - (s.grade ?? 99);
    if (ahead < 0) continue;
    if (!unlocked.includes(s.id)) unlocked.push(s.id);
    const points = ahead >= 2 ? MAX_POINTS : ahead === 1 ? 8 : 0;
    const st = skills[s.id] ?? { points: 0, seen: 0, correct: 0, last: 0 };
    if (points > st.points) skills[s.id] = { ...st, points };
  }
  const next: Progress = { ...p, skills, unlocked };
  for (let more = newlyUnlockable(next); more.length; more = newlyUnlockable(next)) next.unlocked.push(...more);
  return next;
}

/** `grade` below 5 means a maths path with no head start at all. */
export function newProgress(subject: Subject, grade: number = DEFAULT_GRADE): Progress {
  const stored = Math.min(10, Math.max(5, grade)) as Grade;
  if (subject !== 'maths') {
    // Topics run in order whatever the grade; the grade sets how hard the questions are.
    return { subject, grade: stored, skills: {}, unlocked: [skillsOf(subject)[0].id], cards: 0, retry: [], recent: [] };
  }
  return applyHeadStart({ subject, grade: stored, skills: {}, unlocked: [], cards: 0, retry: [], recent: [] }, grade);
}

/**
 * Change how hard a subject is. Going up a grade in maths adds that grade's head
 * start; going down drops the techniques in focus by a level. In the other
 * subjects the grade simply moves which questions are dealt first.
 */
export function setGrade(p: Progress, grade: Grade): Progress {
  const before = gradeOf(p);
  let next: Progress = { ...p, grade };
  if (p.subject !== 'maths' || grade === before) return next;
  if (grade > before) return applyHeadStart(next, grade);
  const skills = { ...next.skills };
  for (const id of focusSkills(next)) {
    const st = stateOf(next, id);
    skills[id] = { ...st, points: Math.max(0, st.points - 4) };
  }
  next = { ...next, skills };
  return next;
}

/** The learner said a card was too easy: go up a grade, or at the top grade lift that skill a level. */
export function tooEasy(p: Progress, skill: SkillId): Progress {
  const grade = gradeOf(p);
  if (grade < 10) return setGrade(p, (grade + 1) as Grade);
  const st = stateOf(p, skill);
  const progress: Progress = { ...p, skills: { ...p.skills, [skill]: { ...st, points: Math.min(MAX_POINTS, st.points + 4) } } };
  progress.unlocked = [...progress.unlocked, ...newlyUnlockable(progress)];
  return progress;
}

/** The level of the next card for a skill. */
export function cardLevel(p: Progress, skill: SkillId): Level {
  const byPoints = levelFor(stateOf(p, skill).points);
  if (!isBankSkill(skill)) return byPoints;
  return Math.min(4, BANK_BASE[gradeOf(p)] + byPoints - 1) as Level;
}

export const stateOf = (p: Progress, id: SkillId): SkillState =>
  p.skills[id] ?? { points: 0, seen: 0, correct: 0, last: 0 };

export const levelFor = (points: number): Level => (points < 4 ? 1 : points < 8 ? 2 : 3);
export const pipsFor = (points: number) => Math.floor(points / 3);
export const isMastered = (points: number) => points >= MAX_POINTS;

/** Skills whose prerequisites are met but which are not open yet. */
export function newlyUnlockable(p: Progress): SkillId[] {
  return skillsOf(p.subject).filter(
    (s) => !p.unlocked.includes(s.id) && s.needs.every((n) => stateOf(p, n).points >= UNLOCK_AT),
  ).map((s) => s.id);
}

/** The unmastered skills that get most of the practice right now, easiest first. */
export function focusSkills(p: Progress): SkillId[] {
  return skillsOf(p.subject).filter((s) => p.unlocked.includes(s.id) && !isMastered(stateOf(p, s.id).points))
    .slice(0, FOCUS_SIZE)
    .map((s) => s.id);
}

/**
 * Choose the next card. Missed cards return first once they are due; otherwise
 * pick a skill weighted towards the current focus, with a little review mixed in.
 */
export function nextProblem(p: Progress, r: Rng, opts: { only?: SkillId; avoid?: SkillId } = {}): Problem {
  const dueIndex = p.retry.findIndex((q) => q.due <= p.cards && (!opts.only || q.problem.skill === opts.only));
  if (dueIndex >= 0) return { ...p.retry[dueIndex].problem, retry: true };

  let skill: SkillId;
  if (opts.only) {
    skill = opts.only;
  } else {
    const focus = focusSkills(p);
    const weighted: [SkillId, number][] = p.unlocked.map((id) => {
      const st = stateOf(p, id);
      let w: number;
      if (focus.includes(id)) w = 5;
      else if (isMastered(st.points)) w = Math.min(1.2, 0.2 + (p.cards - st.last) / 40);
      else w = 1;
      // Short bursts on one skill are good; long runs are not.
      if (id === opts.avoid) w *= 0.35;
      return [id, w];
    });
    const total = weighted.reduce((s, [, w]) => s + w, 0);
    let roll = r.next() * total;
    skill = weighted[weighted.length - 1][0];
    for (const [id, w] of weighted) {
      roll -= w;
      if (roll <= 0) {
        skill = id;
        break;
      }
    }
  }
  const st = stateOf(p, skill);
  // Once a skill is going well, sometimes ask for a typed answer instead of a tap.
  const keypad = st.points >= 6 && r.chance(0.3);
  if (isBankSkill(skill)) {
    const level = cardLevel(p, skill);
    const draft = drawHistory(skill, level, p.dealt?.[skill] ?? [], p.recent, r);
    return problemFromDraft(draft, skill, level, r);
  }
  // Re-draw a few times rather than repeat a question the learner has just seen.
  let problem = makeProblem(skill, levelFor(st.points), r, keypad);
  for (let i = 0; i < 8 && p.recent.includes(problem.expr); i++) {
    problem = makeProblem(skill, levelFor(st.points), r, keypad);
  }
  return problem;
}

export type Outcome = 'first-try' | 'second-try' | 'missed';

/** Record an answered card and return the updated progress plus any skills that just opened. */
export function record(p: Progress, problem: Problem, outcome: Outcome): { progress: Progress; opened: SkillId[] } {
  const st = { ...stateOf(p, problem.skill) };
  st.seen += 1;
  st.last = p.cards + 1;
  if (outcome === 'first-try') {
    st.correct += 1;
    // A card that came back from the retry queue rebuilds what the miss cost.
    st.points = Math.min(MAX_POINTS, st.points + 1);
  } else if (outcome === 'missed') {
    st.points = Math.max(0, st.points - 1);
  }
  let retry = p.retry.filter((q) => q.problem.id !== problem.id);
  if (outcome === 'missed') {
    retry = [...retry, { due: p.cards + 1 + RETRY_GAP, problem: { ...problem, retry: undefined } }];
  }
  const progress: Progress = {
    ...p,
    skills: { ...p.skills, [problem.skill]: st },
    cards: p.cards + 1,
    retry,
    recent: [...p.recent, problem.expr].slice(-RECENT),
  };
  if (isBankSkill(problem.skill)) {
    const before = p.dealt?.[problem.skill] ?? [];
    const dealt = before.includes(problem.expr) ? before : [...before, problem.expr];
    // Once the whole topic has been dealt, start a new pass.
    progress.dealt = { ...p.dealt, [problem.skill]: dealt.length >= BANK[problem.skill].length ? [] : dealt };
  }
  const opened = newlyUnlockable(progress);
  if (opened.length) progress.unlocked = [...progress.unlocked, ...opened];
  return { progress, opened };
}

export const skillName = (id: SkillId) => SKILL_BY_ID[id].name;
