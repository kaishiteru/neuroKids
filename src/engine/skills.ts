import { MINUS } from './format';
import { GENERATORS } from './generators';
import type { Rng } from './rng';
import type { Level, Problem, SkillId } from './types';

export interface SkillMeta {
  id: SkillId;
  name: string;
  /** One-line description shown on the path. */
  blurb: string;
  arc: ArcId;
  /** Skills that must reach UNLOCK_AT points before this one opens. */
  needs: SkillId[];
}

export type ArcId = 'core' | 'fractions' | 'decimals' | 'below-zero' | 'algebra' | 'shapes';

export const ARCS: { id: ArcId; name: string; tagline: string }[] = [
  { id: 'core', name: 'Core Drills', tagline: 'Speed and accuracy with whole numbers' },
  { id: 'fractions', name: 'Fraction Arc', tagline: 'Parts of a whole' },
  { id: 'decimals', name: 'Decimal & Percent Arc', tagline: 'Points, places and percentages' },
  { id: 'below-zero', name: 'Below Zero Arc', tagline: 'Negative numbers and powers' },
  { id: 'algebra', name: 'Algebra Arc', tagline: 'Letters that stand for numbers' },
  { id: 'shapes', name: 'Shapes & Data Arc', tagline: 'Area, volume and averages' },
];

/** Ordered easiest first. The order is also the order new skills come into focus. */
export const SKILLS: SkillMeta[] = [
  { id: 'mult', name: 'Multiplication', blurb: 'Times tables to mental multiplying', arc: 'core', needs: [] },
  { id: 'div', name: 'Division', blurb: 'Dividing without a calculator', arc: 'core', needs: ['mult'] },
  { id: 'order-ops', name: 'Order of Operations', blurb: 'Which part to do first', arc: 'core', needs: ['div'] },
  { id: 'frac-equiv', name: 'Equivalent Fractions', blurb: 'Same value, different numbers', arc: 'fractions', needs: ['mult'] },
  { id: 'frac-compare', name: 'Comparing Fractions', blurb: 'Bigger, smaller or equal', arc: 'fractions', needs: ['frac-equiv'] },
  { id: 'dec-addsub', name: 'Adding Decimals', blurb: 'Add and subtract with a point', arc: 'decimals', needs: ['div'] },
  { id: 'frac-addsub', name: 'Adding Fractions', blurb: 'Add and subtract fractions', arc: 'fractions', needs: ['frac-compare'] },
  { id: 'int-addsub', name: 'Negative Numbers', blurb: 'Adding and subtracting below zero', arc: 'below-zero', needs: ['order-ops'] },
  { id: 'dec-mul', name: 'Multiplying Decimals', blurb: 'Shifting places and multiplying', arc: 'decimals', needs: ['dec-addsub'] },
  { id: 'frac-mul', name: 'Multiplying Fractions', blurb: 'Multiply, divide and fractions of amounts', arc: 'fractions', needs: ['frac-addsub'] },
  { id: 'geometry', name: 'Area & Volume', blurb: 'Rectangles, triangles and boxes', arc: 'shapes', needs: ['mult'] },
  { id: 'fdp', name: 'Fractions, Decimals, Percents', blurb: 'Three ways to write one number', arc: 'decimals', needs: ['dec-mul', 'frac-equiv'] },
  { id: 'exponents', name: 'Powers & Roots', blurb: 'Squares, cubes and square roots', arc: 'below-zero', needs: ['order-ops'] },
  { id: 'int-muldiv', name: 'Multiplying Negatives', blurb: 'Sign rules for × and ÷', arc: 'below-zero', needs: ['int-addsub'] },
  { id: 'pct-of', name: 'Percent of an Amount', blurb: 'Discounts and percentages', arc: 'decimals', needs: ['fdp'] },
  { id: 'mean', name: 'Mean, Median, Range', blurb: 'Describing a set of numbers', arc: 'shapes', needs: ['div'] },
  { id: 'ratio', name: 'Ratios & Rates', blurb: 'Comparing and scaling amounts', arc: 'algebra', needs: ['frac-equiv', 'div'] },
  { id: 'expr', name: 'Expressions', blurb: 'Swapping letters for numbers', arc: 'algebra', needs: ['order-ops'] },
  { id: 'eq1', name: 'One-Step Equations', blurb: 'Find x with one move', arc: 'algebra', needs: ['expr'] },
  { id: 'eq2', name: 'Two-Step Equations', blurb: 'Find x with two moves', arc: 'algebra', needs: ['eq1', 'int-addsub'] },
];

export const SKILL_BY_ID = Object.fromEntries(SKILLS.map((s) => [s.id, s])) as Record<SkillId, SkillMeta>;

let counter = 0;

/** Build a ready-to-show problem: dedupe distractors, top up numeric ones, order the choices. */
export function makeProblem(skill: SkillId, level: Level, r: Rng, allowKeypad = false): Problem {
  const { distractors, choices: fixedChoices, ...draft } = GENERATORS[skill](r, level);
  let choices: string[];
  if (fixedChoices) {
    choices = fixedChoices;
  } else {
    const seen = new Set([draft.answer]);
    const unique: string[] = [];
    for (const d of distractors) {
      if (!seen.has(d)) {
        seen.add(d);
        unique.push(d);
      }
    }
    // Keep the two most instructive wrong answers, vary the third.
    const picked = unique.slice(0, 2);
    if (unique.length > 2) picked.push(r.pick(unique.slice(2)));
    if (draft.numeric !== undefined) {
      const allowNegative = draft.numeric < 0 || picked.some((p) => p.startsWith(MINUS));
      for (const offset of r.shuffle([1, -1, 2, -2, 3, 10, -10])) {
        if (picked.length >= 3) break;
        const v = draft.numeric + offset;
        const text = v < 0 ? MINUS + -v : String(v);
        if ((v >= 0 || allowNegative) && !seen.has(text)) {
          seen.add(text);
          picked.push(text);
        }
      }
    }
    choices = [draft.answer, ...picked];
    const asNumber = (s: string) => Number(s.replace(MINUS, '-'));
    choices = choices.every((c) => Number.isFinite(asNumber(c)))
      ? choices.sort((p, q) => asNumber(p) - asNumber(q))
      : r.shuffle(choices);
  }
  const keypad = allowKeypad && draft.numeric !== undefined && Math.abs(draft.numeric) < 100000;
  return {
    ...draft,
    id: `p${Date.now().toString(36)}-${counter++}`,
    skill,
    level,
    choices,
    input: keypad ? 'keypad' : 'choice',
  };
}
