import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { CompanionDef } from '../data/companions';
import { itemsEarned, rankFor, storyBeat, type Item } from '../data/rewards';
import { MINUS, toSpeech } from '../engine/format';
import { gradeOf, nextProblem, record, tooEasy, type Outcome, type Progress } from '../engine/progress';
import { makeRng } from '../engine/rng';
import { SKILL_BY_ID } from '../engine/skills';
import type { Problem, SkillId } from '../engine/types';
import { today, type EpisodeRun, type Save, type Session } from '../store';
import { Attack } from './Attack';
import { Buddy, type Mood } from './Buddy';
import { FigureView, MathText } from './MathText';
import { canSpeak, play, speak } from './sound';

type Phase = 'ask' | 'retry' | 'correct' | 'reveal';

interface Summary {
  episode: number;
  xp: number;
  clean: number;
  total: number;
  bestCombo: number;
  opened: SkillId[];
  item?: Item;
  rankUp?: string;
  story: string;
  suggestBreak: boolean;
}

const EFFORT_SPARKS = 2;
/** The companion attacks after every this many answers. */
const ATTACK_EVERY = 5;
const ZERO_RUN: EpisodeRun = { done: 0, xp: 0, clean: 0, best: 0, opened: [] };

const withUnit = (text: string, unit?: string) => (unit ? (unit === '%' ? `${text}%` : `${text} ${unit}`) : text);

export function Feed({
  save,
  update,
  def,
  only,
  onClearOnly,
  onExit,
}: {
  save: Save;
  update: (fn: (s: Save) => Save) => void;
  def: CompanionDef;
  /** When set, the feed practises just this skill. */
  only?: SkillId;
  onClearOnly: () => void;
  /** Leave for the home screen. The episode is already saved. */
  onExit: () => void;
}) {
  const rng = useMemo(() => makeRng(), []);
  const { settings } = save;
  // The scheduler needs the newest progress straight away, before React re-renders.
  const progressRef = useRef<Progress>(save.progress);
  const xpRef = useRef(save.xp);
  const startedAt = useRef(Date.now());
  const timer = useRef<number>();
  const pick = <T,>(xs: T[]) => xs[Math.floor(Math.random() * xs.length)];

  // Pick up a saved episode if there is one for this mode.
  const resumed = useMemo(() => (save.session && save.session.only === only ? save.session : null), []); // eslint-disable-line react-hooks/exhaustive-deps
  const episodesRef = useRef(save.episodes);
  const queued = useRef<Problem | null>(null);
  const answeredRef = useRef(save.answered);
  const attackDue = useRef(false);
  const [attacking, setAttacking] = useState(false);
  const sameSkillRun = useRef(1);
  const drag = useRef<number | null>(null);

  const [card, setCard] = useState<Problem>(() => resumed?.card ?? nextProblem(save.progress, rng, { only }));
  const [phase, setPhase] = useState<Phase>(resumed?.phase ?? 'ask');
  const [wrong, setWrong] = useState<string[]>(resumed?.wrong ?? []);
  const [entry, setEntry] = useState('');
  const [combo, setCombo] = useState(resumed?.combo ?? 0);
  const [run, setRun] = useState<EpisodeRun>(resumed?.run ?? ZERO_RUN);
  const [mood, setMood] = useState<Mood>(resumed?.phase === 'retry' ? 'think' : 'idle');
  const [line, setLine] = useState(() => pick(resumed?.phase === 'retry' ? def.lines.hint : def.lines.greet));
  const [hint, setHint] = useState<string | null>(resumed?.phase === 'retry' ? resumed.card.hint : null);
  const [gain, setGain] = useState<number | null>(null);
  const [leaving, setLeaving] = useState(false);
  const [summary, setSummary] = useState<Summary | null>(null);
  const [resting, setResting] = useState(false);

  const persist = (session: Session | null) => update((s) => ({ ...s, session }));

  useEffect(() => {
    // A fresh episode is saved as soon as its first card is dealt.
    if (!resumed) persist({ card, phase: 'ask', wrong: [], run, combo, only });
    return () => window.clearTimeout(timer.current);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const spoken = `${card.ask ?? ''} ${card.expr}`;
  useEffect(() => {
    if (settings.autoRead && phase === 'ask') speak(toSpeech(spoken));
    // Only when a new card arrives.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [card.id]);

  const sfx = useCallback((name: Parameters<typeof play>[0]) => settings.sound && play(name), [settings.sound]);

  function pickNext(progress: Progress) {
    const avoid = sameSkillRun.current >= 3 ? card.skill : undefined;
    const next = nextProblem(progress, rng, { only, avoid });
    sameSkillRun.current = next.skill === card.skill ? sameSkillRun.current + 1 : 1;
    return next;
  }

  /** Deal the next card. `fresh` is given when no card was queued at answer time (skip, new episode). */
  function showNext(fresh?: { run: EpisodeRun; combo: number }) {
    let next = queued.current;
    queued.current = null;
    if (!next || fresh) {
      next = pickNext(progressRef.current);
      persist({ card: next, phase: 'ask', wrong: [], run: fresh?.run ?? run, combo: fresh?.combo ?? combo, only });
    }
    setCard(next);
    setPhase('ask');
    setWrong([]);
    setEntry('');
    setHint(null);
    setGain(null);
    setMood('idle');
    setLeaving(false);
  }

  function finishEpisode(nextRun: EpisodeRun) {
    // The episode itself was counted and saved when its last card was answered.
    const episode = episodesRef.current;
    const item = itemsEarned(episode).find((i) => i.at === episode);
    const rankBefore = rankFor(xpRef.current - nextRun.xp).letter;
    const rankNow = rankFor(xpRef.current).letter;
    const minutes = (Date.now() - startedAt.current) / 60000;
    sfx('episode');
    setMood('cheer');
    setSummary({
      episode,
      xp: nextRun.xp,
      clean: nextRun.clean,
      total: nextRun.done,
      bestCombo: nextRun.best,
      opened: nextRun.opened,
      item,
      rankUp: rankNow !== rankBefore ? rankNow : undefined,
      story: storyBeat(episode, def.name),
      suggestBreak: settings.breakAfter > 0 && minutes >= settings.breakAfter,
    });
  }

  function advance(nextRun: EpisodeRun) {
    window.clearTimeout(timer.current);
    if (attacking) return;
    if (attackDue.current) {
      attackDue.current = false;
      setAttacking(true);
      sfx('attack');
      timer.current = window.setTimeout(
        () => {
          setAttacking(false);
          proceed(nextRun);
        },
        settings.still ? 1100 : 1750,
      );
      return;
    }
    proceed(nextRun);
  }

  function proceed(nextRun: EpisodeRun) {
    if (nextRun.done >= settings.episodeLen) {
      finishEpisode(nextRun);
      return;
    }
    setLeaving(true);
    timer.current = window.setTimeout(() => showNext(), settings.still ? 0 : 170);
  }

  function settle(outcome: Outcome, xpGain: number, nextCombo: number) {
    const { progress, opened } = record(progressRef.current, card, outcome);
    progressRef.current = progress;
    xpRef.current += xpGain;
    answeredRef.current += 1;
    if (answeredRef.current % ATTACK_EVERY === 0) attackDue.current = true;
    const nextRun = {
      done: run.done + 1,
      xp: run.xp + xpGain,
      clean: run.clean + (outcome === 'first-try' ? 1 : 0),
      best: Math.max(run.best, nextCombo),
      opened: [...run.opened, ...opened],
    };
    setRun(nextRun);
    setCombo(nextCombo);
    // Save the state the learner would come back to: the next card, or a finished episode.
    const finished = nextRun.done >= settings.episodeLen;
    let session: Session | null = null;
    if (finished) {
      episodesRef.current += 1;
    } else {
      queued.current = pickNext(progress);
      session = { card: queued.current, phase: 'ask', wrong: [], run: nextRun, combo: nextCombo, only };
    }
    update((s) => ({
      ...s,
      progress,
      session,
      episodes: s.episodes + (finished ? 1 : 0),
      days: !finished || s.days.includes(today()) ? s.days : [...s.days.slice(-89), today()],
      xp: s.xp + xpGain,
      answered: s.answered + 1,
      firstTry: s.firstTry + (outcome === 'first-try' ? 1 : 0),
      bestCombo: Math.max(s.bestCombo, nextCombo),
    }));
    return nextRun;
  }

  function answer(choice: string) {
    if (phase === 'correct' || phase === 'reveal' || leaving) return;
    const right =
      card.input === 'keypad' ? Number(choice.replace(MINUS, '-')) === card.numeric : choice === card.answer;
    if (right) {
      const first = phase === 'ask';
      const xpGain = first ? 10 + Math.min(5, combo) : 5;
      const nextCombo = first ? combo + 1 : combo;
      const nextRun = settle(first ? 'first-try' : 'second-try', xpGain, nextCombo);
      const bigCombo = first && nextCombo >= 3 && nextCombo % 3 === 0;
      setPhase('correct');
      setHint(null);
      setGain(xpGain);
      setMood(bigCombo ? 'cheer' : 'happy');
      setLine(
        bigCombo
          ? pick(def.lines.combo).replace('{n}', String(nextCombo))
          : card.retry
            ? pick(def.lines.comeback)
            : pick(def.lines.correct),
      );
      sfx(bigCombo ? 'combo' : 'correct');
      timer.current = window.setTimeout(() => advance(nextRun), 950);
    } else if (phase === 'ask') {
      setPhase('retry');
      setWrong([choice]);
      persist({ card, phase: 'retry', wrong: [choice], run, combo, only });
      setEntry('');
      setMood('think');
      setLine(pick(def.lines.hint));
      setHint(card.hint);
      sfx('notyet');
    } else {
      // A few sparks for sticking with a hard one, so effort is never worth nothing.
      settle('missed', EFFORT_SPARKS, 0);
      setPhase('reveal');
      setWrong((w) => [...w, choice]);
      setHint(null);
      setMood('soft');
      setLine(pick(def.lines.reveal));
      sfx('notyet');
    }
  }

  function skip() {
    if (phase !== 'ask' || leaving) return;
    if (card.retry) {
      // Push a skipped comeback card further back, otherwise it would be dealt again straight away.
      const p = progressRef.current;
      const progress = { ...p, retry: p.retry.map((q) => (q.problem.id === card.id ? { ...q, due: p.cards + 3 } : q)) };
      progressRef.current = progress;
      update((s) => ({ ...s, progress }));
    }
    setLeaving(true);
    timer.current = window.setTimeout(() => showNext({ run, combo }), settings.still ? 0 : 170);
  }

  /** The learner says this is too easy: step the subject up and deal a harder card. */
  function harder() {
    if (phase !== 'ask' || leaving) return;
    const p = progressRef.current;
    const stepped = tooEasy(p, card.skill);
    const progress = { ...stepped, retry: stepped.retry.map((q) => (q.problem.id === card.id ? { ...q, due: p.cards + 3 } : q)) };
    progressRef.current = progress;
    update((s) => ({ ...s, progress }));
    setLine(gradeOf(progress) > gradeOf(p) ? `Turning it up to Grade ${gradeOf(progress)}. Here we go!` : 'Turning it up. Here we go!');
    sfx('combo');
    setLeaving(true);
    timer.current = window.setTimeout(() => showNext({ run, combo }), settings.still ? 0 : 170);
  }

  function nextEpisode() {
    setSummary(null);
    setResting(false);
    setRun(ZERO_RUN);
    setLine(pick(def.lines.greet));
    showNext({ run: ZERO_RUN, combo });
  }

  function key(k: string) {
    if (phase === 'correct' || phase === 'reveal') return;
    sfx('tap');
    if (k === 'del') setEntry((e) => e.slice(0, -1));
    else if (k === 'sign') setEntry((e) => (e.startsWith(MINUS) ? e.slice(1) : MINUS + e));
    else setEntry((e) => (e.replace(MINUS, '').length >= 6 ? e : e + k));
  }

  const rank = rankFor(save.xp);
  const meta = SKILL_BY_ID[card.skill];
  const exprSize = card.expr.length > 40 ? 'text' : card.expr.length > 22 ? 'small' : card.expr.length > 12 ? 'medium' : 'large';
  const longest = Math.max(...card.choices.map((c) => c.length));
  const wordy = card.choices.some((c) => !c.includes('{') && c.length > 9) ? (longest > 24 ? 'wordy stacked' : 'wordy') : '';
  const pending = phase === 'correct' || phase === 'reveal';

  if (resting) {
    return (
      <div className="screen rest">
        <Buddy def={def} look={save.look} mood="happy" size={200} framed />
        <h1 className="display">Break time</h1>
        <p className="lead">{def.lines.rest[0]}</p>
        <p className="muted">Your progress is saved.</p>
        <div className="stack">
          <button className="btn primary" onClick={nextEpisode}>
            Back to training
          </button>
          <button className="btn ghost" onClick={onExit}>
            Home
          </button>
        </div>
      </div>
    );
  }

  if (summary) {
    return (
      <div className="screen summary">
        <div className="burst" aria-hidden="true" />
        <h1 className="display clear">Clear!</h1>
        <h2 className="section-title">Episode {summary.episode} complete</h2>
        <div className="stat-row">
          <div className="stat">
            <b>+{summary.xp}</b>
            <span>sparks</span>
          </div>
          {/* After a rough episode, count the effort instead of the misses. */}
          {summary.clean * 2 >= summary.total ? (
            <div className="stat">
              <b>
                {summary.clean}/{summary.total}
              </b>
              <span>first try</span>
            </div>
          ) : (
            <div className="stat">
              <b>{summary.total}</b>
              <span>cards done</span>
            </div>
          )}
          {summary.bestCombo >= 2 && (
            <div className="stat">
              <b>×{summary.bestCombo}</b>
              <span>best combo</span>
            </div>
          )}
        </div>
        <div className="story">
          <Buddy def={def} look={save.look} mood="cheer" size={84} />
          <p>{summary.story}</p>
        </div>
        <ul className="unlocks">
          {summary.rankUp && (
            <li>
              <b>Rank up.</b> You reached Rank {summary.rankUp}.
            </li>
          )}
          {summary.item && (
            <li>
              <b>New {summary.item.kind}.</b> {summary.item.name}. Find it under Buddy.
            </li>
          )}
          {summary.opened.map((id) => (
            <li key={id}>
              <b>New technique.</b> {SKILL_BY_ID[id].name}
            </li>
          ))}
        </ul>
        {summary.suggestBreak && <p className="muted">You have been training for a while. A short break helps it stick.</p>}
        <div className="stack">
          <button className={`btn ${summary.suggestBreak ? '' : 'primary'}`} onClick={nextEpisode}>
            Next episode
          </button>
          <button className={`btn ${summary.suggestBreak ? 'primary' : 'ghost'}`} onClick={() => setResting(true)}>
            Take a break
          </button>
          <button className="link" onClick={onExit}>
            Back to home
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="screen feed">
      <header className="hud">
        <button className="back" onClick={onExit} aria-label="Back to home. Your episode is saved.">
          <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
            <path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
        <div className="rank" title={`Rank ${rank.letter}`}>
          <span>{rank.letter}</span>
        </div>
        <div className="xp">
          <div className="xp-label">
            <span>{save.xp} sparks</span>
            <span>{rank.next ? `${rank.toGo} to Rank ${rank.next}` : 'Top rank'}</span>
          </div>
          <div className="bar" role="progressbar" aria-valuenow={Math.round(rank.fill * 100)} aria-valuemin={0} aria-valuemax={100} aria-label="Progress to next rank">
            <i style={{ width: `${Math.max(3, rank.fill * 100)}%` }} />
          </div>
        </div>
        <div className={`combo ${combo >= 2 ? 'on' : ''}`} aria-label={`Combo ${combo}`}>
          {combo >= 2 ? `×${combo}` : ''}
        </div>
      </header>

      <div className="pips" aria-label={`Card ${Math.min(run.done + 1, settings.episodeLen)} of ${settings.episodeLen}`}>
        {Array.from({ length: settings.episodeLen }, (_, i) => (
          <i key={i} className={i < run.done ? 'done' : i === run.done ? 'now' : ''} />
        ))}
      </div>

      {only && (
        <button className="focus-chip" onClick={onClearOnly}>
          {meta.name} only <b>Back to mix ✕</b>
        </button>
      )}

      <main className="stage">
        <article
          key={card.id}
          className={`panel ${leaving ? 'leaving' : ''} is-${phase}`}
          onPointerDown={(e) => (drag.current = e.clientY)}
          onPointerUp={(e) => {
            const dy = drag.current === null ? 0 : e.clientY - drag.current;
            drag.current = null;
            if (dy < -60) {
              if (phase === 'reveal') advance(run);
              else if (phase === 'ask') skip();
            }
          }}
        >
          {phase === 'correct' && <div className="burst" aria-hidden="true" />}
          <div className="panel-top">
            <h2 className="card-title">{card.retry ? `Comeback: ${meta.name}` : meta.name}</h2>
            {canSpeak() && (
              <button className="icon-btn" onClick={() => speak(toSpeech(spoken))} aria-label="Read the question aloud">
                <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
                  <path d="M4 9v6h4l5 4V5L8 9H4z" fill="currentColor" />
                  <path d="M16 8.5a5 5 0 010 7M18.5 6a8.5 8.5 0 010 12" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                </svg>
              </button>
            )}
          </div>
          <div className="panel-body">
            {card.ask && <p className="ask">{card.ask}</p>}
            {card.fig && <FigureView fig={card.fig} />}
            <p className={`expr ${exprSize}`}>
              <MathText text={card.expr} />
            </p>
            {phase === 'reveal' && (
              <ol className="steps">
                {card.steps.map((s, i) => (
                  <li key={i}>
                    <MathText text={s} />
                  </li>
                ))}
              </ol>
            )}
          </div>
          {gain !== null && <span className="gain">+{gain}</span>}
        </article>
        {attacking && <Attack def={def} look={save.look} />}
      </main>

      <section className="talk" aria-live="polite">
        <Buddy def={def} look={save.look} mood={mood} size={84} />
        <div className={`bubble ${mood}`}>
          <p>{line}</p>
          {hint && (
            <p className="hint">
              <MathText text={hint} />
            </p>
          )}
        </div>
      </section>

      {phase === 'reveal' ? (
        <section className="answers reveal">
          <div className="solution">
            <span>Answer</span>
            <b>
              <MathText text={withUnit(card.answer, card.unit)} />
            </b>
          </div>
          <button className="btn primary" onClick={() => advance(run)} disabled={attacking}>
            Got it, next
          </button>
        </section>
      ) : card.input === 'keypad' ? (
        <section className="answers keypad">
          <div className={`entry ${phase === 'correct' ? 'right' : ''}`}>
            <span className="entry-value">{entry || <i>Type your answer</i>}</span>
            {card.unit && <span className="entry-unit">{card.unit}</span>}
          </div>
          <div className="keys">
            {['1', '2', '3', '4', '5', '6', '7', '8', '9', '0'].map((k) => (
              <button key={k} onClick={() => key(k)} disabled={pending}>
                {k}
              </button>
            ))}
            <button onClick={() => key('sign')} disabled={pending} aria-label="Plus or minus">
              +/−
            </button>
            <button onClick={() => key('del')} disabled={pending} aria-label="Delete">
              ⌫
            </button>
            <button className="check" onClick={() => entry.replace(MINUS, '') && answer(entry)} disabled={pending || !entry.replace(MINUS, '')}>
              Check
            </button>
          </div>
        </section>
      ) : (
        <section className={`answers choices n${card.choices.length} ${wordy}`}>
          {card.choices.map((c) => {
            const isWrong = wrong.includes(c);
            const isRight = phase === 'correct' && c === card.answer;
            return (
              <button
                key={c}
                className={`choice ${isWrong ? 'notyet' : ''} ${isRight ? 'right' : ''}`}
                disabled={isWrong || pending}
                onClick={() => answer(c)}
              >
                <MathText text={withUnit(c, card.unit)} />
                {isWrong && <small>Not this one</small>}
              </button>
            );
          })}
        </section>
      )}

      <div className="feed-foot">
        {phase === 'ask' ? (
          <>
            <button className="link" onClick={skip}>
              Skip for now
            </button>
            <button className="link" onClick={harder}>
              Too easy
            </button>
          </>
        ) : (
          <span className="muted small">{phase === 'retry' ? 'One more try. No rush.' : ' '}</span>
        )}
      </div>
    </div>
  );
}
