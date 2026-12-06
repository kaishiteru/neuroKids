import type { Rng } from './rng';
import { BANK, drawHistory, isBankSkill } from './history';
import { SKILL_BY_ID, makeProblem, problemFromDraft, skillsOf } from './skills';
import type { Level, Problem, SkillId, Subject } from './types';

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

export type StartLevel = 'warmup' | 'middle' | 'push';

const STARTS: Record<StartLevel, SkillId[]> = {
  warmup: ['mult', 'div'],
  middle: ['mult', 'div', 'order-ops', 'frac-equiv', 'dec-addsub'],
  push: ['mult', 'div', 'order-ops', 'frac-equiv', 'frac-compare', 'dec-addsub', 'int-addsub', 'expr', 'geometry'],
};

/** Points granted up front so a later start does not begin with times tables. */
const HEAD_START: Record<StartLevel, Partial<Record<SkillId, number>>> = {
  warmup: {},
  middle: { mult: 6, div: 4 },
  push: { mult: 9, div: 8, 'order-ops': 5, 'frac-equiv': 5, 'dec-addsub': 4 },
};

export function newProgress(subject: Subject, start: StartLevel = 'warmup'): Progress {
  if (subject !== 'maths') {
    // Other subjects always begin at the start of their timeline.
    return { subject, skills: {}, unlocked: [skillsOf(subject)[0].id], cards: 0, retry: [], recent: [] };
  }
  const skills: Progress['skills'] = {};
  for (const [id, points] of Object.entries(HEAD_START[start])) {
    skills[id as SkillId] = { points: points!, seen: 0, correct: 0, last: 0 };
  }
  const progress: Progress = { subject, skills, unlocked: [...STARTS[start]], cards: 0, retry: [], recent: [] };
  // Anything the head start already qualifies for is open from the beginning.
  progress.unlocked.push(...newlyUnlockable(progress));
  return progress;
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
    const draft = drawHistory(skill, levelFor(st.points), p.dealt?.[skill] ?? [], p.recent, r);
    return problemFromDraft(draft, skill, levelFor(st.points), r);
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
