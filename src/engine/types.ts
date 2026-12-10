/** Maths generators use 1 to 3. Question banks add 4 for high-school questions. */
export type Level = 1 | 2 | 3 | 4;

/** School grade, roughly ages 10 to 16. */
export type Grade = 5 | 6 | 7 | 8 | 9 | 10;
export const GRADES: Grade[] = [5, 6, 7, 8, 9, 10];

export type Subject = 'maths' | 'history' | 'us-history' | 'science';

export type WorldHistorySkillId = 'h-first-civ' | 'h-greece-rome' | 'h-medieval' | 'h-explore' | 'h-revolutions' | 'h-modern';
export type UsHistorySkillId = 'u-colonies' | 'u-revolution' | 'u-nation' | 'u-civil-war' | 'u-industry' | 'u-modern';
/** Skills whose questions come from a written bank rather than a generator. */
export type ScienceSkillId = 's-cells' | 's-body' | 's-eco' | 's-matter' | 's-forces' | 's-energy' | 's-earth' | 's-space';
export type HistorySkillId = WorldHistorySkillId | UsHistorySkillId | ScienceSkillId;

export type SkillId =
  | HistorySkillId
  | 'mult'
  | 'div'
  | 'order-ops'
  | 'frac-equiv'
  | 'frac-compare'
  | 'frac-addsub'
  | 'frac-mul'
  | 'dec-addsub'
  | 'dec-mul'
  | 'fdp'
  | 'pct-of'
  | 'int-addsub'
  | 'int-muldiv'
  | 'exponents'
  | 'ratio'
  | 'expr'
  | 'eq1'
  | 'eq2'
  | 'prob'
  | 'eq3'
  | 'pythag'
  | 'linear'
  | 'simul'
  | 'quad'
  | 'geometry'
  | 'mean';

export type MathsSkillId = Exclude<SkillId, HistorySkillId>;

/** Optional labelled diagram shown above the expression. */
export interface Figure {
  type: 'rect' | 'tri';
  /** Label for the horizontal side (width / base). */
  a: string;
  /** Label for the vertical side (height). */
  b: string;
}

/**
 * What a generator returns. Text fields use a tiny markup:
 * `{a/b}` is a stacked fraction, `^2` is a superscript, `▢` is a blank.
 */
export interface Draft {
  /** Short instruction, e.g. "Simplify fully". Omitted for bare arithmetic. */
  ask?: string;
  /** The maths itself, shown large. */
  expr: string;
  fig?: Figure;
  /** The correct answer as display text (without unit). */
  answer: string;
  /** Wrong answers, most instructive first. Duplicates and accidental matches are filtered out. */
  distractors: string[];
  /** Full answer options in a fixed order, for cards where shuffling would confuse (e.g. < = >). */
  choices?: string[];
  /** Set when the answer is a whole number, which allows keypad entry and neighbour distractors. */
  numeric?: number;
  /** Unit appended to every choice, e.g. "cm²". */
  unit?: string;
  /** One-line nudge shown after a first miss. Never gives the answer away. */
  hint: string;
  /** Worked solution shown after a second miss. */
  steps: string[];
}

export interface Problem extends Omit<Draft, 'distractors' | 'choices'> {
  id: string;
  skill: SkillId;
  level: Level;
  /** Shuffled answer options, always containing `answer`. */
  choices: string[];
  /** How the learner answers this card. */
  input: 'choice' | 'keypad';
  /** True when this card came back from the retry queue. */
  retry?: boolean;
}
