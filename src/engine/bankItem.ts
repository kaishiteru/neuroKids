import type { Level } from './types';

export interface HistoryItem {
  level: Level;
  q: string;
  answer: string;
  wrong: [string, string, string];
  /** A clue that does not name the answer. */
  hint: string;
  /** Shown after a second miss. */
  why: string;
}

export const item = (
  level: Level,
  q: string,
  answer: string,
  wrong: [string, string, string],
  hint: string,
  why: string,
): HistoryItem => ({ level, q, answer, wrong, hint, why });
