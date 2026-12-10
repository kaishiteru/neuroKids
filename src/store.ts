import type { CompanionId } from './data/companions';
import { newProgress, type Progress } from './engine/progress';
import type { Grade, Problem, SkillId, Subject } from './engine/types';

export interface Settings {
  sound: boolean;
  /** Turn off slides, bursts and bounces. */
  still: boolean;
  /** Muted colours and no patterns. */
  calm: boolean;
  night: boolean;
  /** Cards per episode. */
  episodeLen: 5 | 8 | 12;
  /** Read each card aloud as it appears. */
  autoRead: boolean;
  /** Minutes of practice before the companion suggests a break. 0 turns it off. */
  breakAfter: number;
}

export interface Look {
  hair?: string;
  skin?: string;
  gear?: string;
  backdrop?: string;
}

export interface EpisodeRun {
  done: number;
  xp: number;
  clean: number;
  best: number;
  opened: SkillId[];
}

/** The episode in progress, kept so it can be resumed after leaving or closing the app. */
export interface Session {
  card: Problem;
  phase: 'ask' | 'retry';
  wrong: string[];
  run: EpisodeRun;
  combo: number;
  only?: SkillId;
}

interface Shared {
  v: 2;
  companion: CompanionId | null;
  /** The grade chosen when starting. Each subject then keeps its own, which can drift from this. */
  grade?: Grade;
  look: Look;
  /** The subject currently selected on the home screen. */
  subject: Subject;
  xp: number;
  episodes: number;
  bestCombo: number;
  answered: number;
  firstTry: number;
  /** ISO dates (local) on which at least one episode was finished. */
  days: string[];
  settings: Settings;
}

export interface SubjectState {
  progress: Progress;
  /** The episode in progress for this subject, if any. */
  session: Session | null;
}

/** What is written to storage: shared rewards plus separate progress for each subject. */
export interface Stored extends Shared {
  subjects: Record<Subject, SubjectState>;
}

/** What the screens work with: the shared rewards plus the current subject's progress and episode. */
export interface Save extends Shared, SubjectState {}

export const viewOf = (stored: Stored): Save => {
  const { subjects, ...shared } = stored;
  return { ...shared, ...subjects[stored.subject] };
};

/** Apply a change made against the current subject's view back onto the stored state. */
export function applyView(stored: Stored, fn: (s: Save) => Save): Stored {
  const { progress, session, ...shared } = fn(viewOf(stored));
  // The change may itself switch subject; its progress still belongs to the subject it was made in.
  return { ...shared, subjects: { ...stored.subjects, [stored.subject]: { progress, session } } };
}

const KEY = 'neurokids.save.v2';
const OLD_KEY = 'neurokids.save.v1';

export function defaultSettings(): Settings {
  const mq = (q: string) => typeof matchMedia === 'function' && matchMedia(q).matches;
  return {
    sound: true,
    still: mq('(prefers-reduced-motion: reduce)'),
    calm: false,
    night: mq('(prefers-color-scheme: dark)'),
    episodeLen: 8,
    autoRead: false,
    breakAfter: 15,
  };
}

export function freshSave(): Stored {
  return {
    v: 2,
    companion: null,
    look: {},
    subject: 'maths',
    subjects: {
      maths: { progress: newProgress('maths'), session: null },
      history: { progress: newProgress('history'), session: null },
      'us-history': { progress: newProgress('us-history'), session: null },
      science: { progress: newProgress('science'), session: null },
    },
    xp: 0,
    episodes: 0,
    bestCombo: 0,
    answered: 0,
    firstTry: 0,
    days: [],
    settings: defaultSettings(),
  };
}

/** Fill in anything a save from an older version lacks. Returns null if it is not a save at all. */
function normalise(parsed: unknown): Stored | null {
  const p = parsed as Stored | null;
  if (!p || p.v !== 2 || !p.subjects || typeof p.subjects !== 'object') return null;
  const fresh = freshSave();
  return {
    ...fresh,
    ...p,
    subjects: { ...fresh.subjects, ...p.subjects },
    settings: { ...fresh.settings, ...p.settings },
  };
}

/** The whole save as a code that can be copied to another device or kept as a backup. */
export function exportSave(save: Stored): string {
  const bytes = new TextEncoder().encode(JSON.stringify(save));
  let binary = '';
  for (const b of bytes) binary += String.fromCharCode(b);
  return 'NK2.' + btoa(binary);
}

/** Read a backup code back into a save, or null if the code is damaged or not one of ours. */
export function importSave(code: string): Stored | null {
  try {
    const body = code.trim().replace(/\s+/g, '');
    if (!body.startsWith('NK2.')) return null;
    const binary = atob(body.slice(4));
    const bytes = Uint8Array.from(binary, (c) => c.charCodeAt(0));
    return normalise(JSON.parse(new TextDecoder().decode(bytes)));
  } catch {
    return null;
  }
}

/** Storage can be missing or blocked (private mode, embedded viewers), so every call is guarded. */
export function loadSave(): Stored {
  const fresh = freshSave();
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      const current = normalise(JSON.parse(raw));
      if (current) return current;
    }
    // Carry over a save from before subjects existed: it was all maths.
    const old = localStorage.getItem(OLD_KEY);
    if (old) {
      const { progress, session, v: _v, ...rest } = JSON.parse(old);
      if (progress) {
        return {
          ...fresh,
          ...rest,
          v: 2,
          subject: 'maths',
          subjects: {
            ...fresh.subjects,
            maths: { progress: { ...progress, subject: 'maths', recent: [] }, session: session ?? null },
          },
          settings: { ...fresh.settings, ...rest.settings },
        };
      }
    }
  } catch {
    // fall through to a fresh save
  }
  return fresh;
}

export function storeSave(save: Stored): boolean {
  try {
    localStorage.setItem(KEY, JSON.stringify(save));
    return true;
  } catch {
    return false;
  }
}

/** Begin with a training partner and a grade. Every subject starts pitched at that grade. */
export function startSave(save: Stored, companion: CompanionId, grade: Grade): Stored {
  const start = (subject: Subject): SubjectState => ({ progress: newProgress(subject, grade), session: null });
  return {
    ...save,
    companion,
    grade,
    subjects: { maths: start('maths'), history: start('history'), 'us-history': start('us-history'), science: start('science') },
  };
}

export function today(): string {
  const d = new Date();
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

/** Current run of training days. One missed day is forgiven, so a single off day never wipes a streak. */
export function streak(days: string[]): number {
  if (!days.length) return 0;
  const toNum = (iso: string) => Math.round(new Date(`${iso}T12:00:00`).getTime() / 86400000);
  const sorted = [...new Set(days)].map(toNum).sort((a, b) => b - a);
  if (toNum(today()) - sorted[0] > 2) return 0;
  let run = 1;
  for (let i = 1; i < sorted.length; i++) {
    if (sorted[i - 1] - sorted[i] <= 2) run++;
    else break;
  }
  return run;
}
