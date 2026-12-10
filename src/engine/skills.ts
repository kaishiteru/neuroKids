import { MINUS } from './format';
import { GENERATORS, type Gen } from './generators';
import { HISTORY_GENERATORS } from './history';
import type { Rng } from './rng';
import type { Draft, Level, Problem, SkillId, Subject } from './types';

export interface SkillMeta {
  id: SkillId;
  subject: Subject;
  name: string;
  /** One-line description shown on the path. */
  blurb: string;
  arc: ArcId;
  /** Skills that must reach UNLOCK_AT points before this one opens. */
  needs: SkillId[];
  /** Maths only: the school grade where this is usually first taught. */
  grade?: number;
}

export type ArcId = 'core' | 'fractions' | 'decimals' | 'below-zero' | 'algebra' | 'shapes' | 'higher' | 'ancient' | 'middle-ages' | 'change' | 'modern' | 'us-founding' | 'us-growth' | 'us-modern' | 'life' | 'physical' | 'earth-space';

export const ARCS: { id: ArcId; subject: Subject; name: string; tagline: string }[] = [
  { subject: 'maths', id: 'core', name: 'Core Drills', tagline: 'Speed and accuracy with whole numbers' },
  { subject: 'maths', id: 'fractions', name: 'Fraction Arc', tagline: 'Parts of a whole' },
  { subject: 'maths', id: 'decimals', name: 'Decimal & Percent Arc', tagline: 'Points, places and percentages' },
  { subject: 'maths', id: 'below-zero', name: 'Below Zero Arc', tagline: 'Negative numbers and powers' },
  { subject: 'maths', id: 'algebra', name: 'Algebra Arc', tagline: 'Letters that stand for numbers' },
  { subject: 'maths', id: 'shapes', name: 'Shapes & Data Arc', tagline: 'Area, volume, chance and averages' },
  { subject: 'maths', id: 'higher', name: 'High School Arc', tagline: 'Harder equations, lines and triangles' },
  { subject: 'history', id: 'ancient', name: 'Ancient World', tagline: 'The first cities, Greece and Rome' },
  { subject: 'history', id: 'middle-ages', name: 'Middle Ages', tagline: 'Castles, empires and trade routes' },
  { subject: 'history', id: 'change', name: 'Age of Change', tagline: 'Explorers, inventors and revolutions' },
  { subject: 'history', id: 'modern', name: 'Modern World', tagline: 'The twentieth century' },
  { subject: 'us-history', id: 'us-founding', name: 'Founding', tagline: 'First peoples, colonies and a new country' },
  { subject: 'us-history', id: 'us-growth', name: 'A Growing Nation', tagline: 'Westward expansion, civil war and industry' },
  { subject: 'us-history', id: 'us-modern', name: 'Modern America', tagline: 'From World War II to today' },
  { subject: 'science', id: 'life', name: 'Life Science', tagline: 'Cells, bodies and ecosystems' },
  { subject: 'science', id: 'physical', name: 'Physical Science', tagline: 'Matter, forces and energy' },
  { subject: 'science', id: 'earth-space', name: 'Earth & Space', tagline: 'Our planet and beyond' },
];

/** Ordered easiest first. The order is also the order new skills come into focus. */
export const SKILLS: SkillMeta[] = [
  { subject: 'maths', grade: 4, id: 'mult', name: 'Multiplication', blurb: 'Times tables to mental multiplying', arc: 'core', needs: [] },
  { subject: 'maths', grade: 4, id: 'div', name: 'Division', blurb: 'Dividing without a calculator', arc: 'core', needs: ['mult'] },
  { subject: 'maths', grade: 5, id: 'order-ops', name: 'Order of Operations', blurb: 'Which part to do first', arc: 'core', needs: ['div'] },
  { subject: 'maths', grade: 5, id: 'frac-equiv', name: 'Equivalent Fractions', blurb: 'Same value, different numbers', arc: 'fractions', needs: ['mult'] },
  { subject: 'maths', grade: 5, id: 'frac-compare', name: 'Comparing Fractions', blurb: 'Bigger, smaller or equal', arc: 'fractions', needs: ['frac-equiv'] },
  { subject: 'maths', grade: 5, id: 'dec-addsub', name: 'Adding Decimals', blurb: 'Add and subtract with a point', arc: 'decimals', needs: ['div'] },
  { subject: 'maths', grade: 6, id: 'frac-addsub', name: 'Adding Fractions', blurb: 'Add and subtract fractions', arc: 'fractions', needs: ['frac-compare'] },
  { subject: 'maths', grade: 6, id: 'int-addsub', name: 'Negative Numbers', blurb: 'Adding and subtracting below zero', arc: 'below-zero', needs: ['order-ops'] },
  { subject: 'maths', grade: 6, id: 'dec-mul', name: 'Multiplying Decimals', blurb: 'Shifting places and multiplying', arc: 'decimals', needs: ['dec-addsub'] },
  { subject: 'maths', grade: 6, id: 'frac-mul', name: 'Multiplying Fractions', blurb: 'Multiply, divide and fractions of amounts', arc: 'fractions', needs: ['frac-addsub'] },
  { subject: 'maths', grade: 5, id: 'geometry', name: 'Area & Volume', blurb: 'Rectangles, triangles and boxes', arc: 'shapes', needs: ['mult'] },
  { subject: 'maths', grade: 6, id: 'fdp', name: 'Fractions, Decimals, Percents', blurb: 'Three ways to write one number', arc: 'decimals', needs: ['dec-mul', 'frac-equiv'] },
  { subject: 'maths', grade: 7, id: 'exponents', name: 'Powers & Roots', blurb: 'Squares, cubes and square roots', arc: 'below-zero', needs: ['order-ops'] },
  { subject: 'maths', grade: 7, id: 'int-muldiv', name: 'Multiplying Negatives', blurb: 'Sign rules for × and ÷', arc: 'below-zero', needs: ['int-addsub'] },
  { subject: 'maths', grade: 7, id: 'pct-of', name: 'Percent of an Amount', blurb: 'Discounts and percentages', arc: 'decimals', needs: ['fdp'] },
  { subject: 'maths', grade: 6, id: 'mean', name: 'Mean, Median, Range', blurb: 'Describing a set of numbers', arc: 'shapes', needs: ['div'] },
  { subject: 'maths', grade: 6, id: 'ratio', name: 'Ratios & Rates', blurb: 'Comparing and scaling amounts', arc: 'algebra', needs: ['frac-equiv', 'div'] },
  { subject: 'maths', grade: 6, id: 'expr', name: 'Expressions', blurb: 'Swapping letters for numbers', arc: 'algebra', needs: ['order-ops'] },
  { subject: 'maths', grade: 7, id: 'eq1', name: 'One-Step Equations', blurb: 'Find x with one move', arc: 'algebra', needs: ['expr'] },
  { subject: 'maths', grade: 7, id: 'eq2', name: 'Two-Step Equations', blurb: 'Find x with two moves', arc: 'algebra', needs: ['eq1', 'int-addsub'] },
  { subject: 'maths', grade: 7, id: 'prob', name: 'Probability', blurb: 'Chance as a fraction', arc: 'shapes', needs: ['frac-equiv', 'ratio'] },
  { subject: 'maths', grade: 8, id: 'eq3', name: 'Multi-Step Equations', blurb: 'Brackets and x on both sides', arc: 'higher', needs: ['eq2'] },
  { subject: 'maths', grade: 8, id: 'pythag', name: 'Pythagoras', blurb: 'Sides of a right triangle', arc: 'higher', needs: ['exponents', 'geometry'] },
  { subject: 'maths', grade: 8, id: 'linear', name: 'Lines & Slope', blurb: 'Steepness and where a line crosses', arc: 'higher', needs: ['eq2', 'int-muldiv'] },
  { subject: 'maths', grade: 9, id: 'simul', name: 'Simultaneous Equations', blurb: 'Two equations, two unknowns', arc: 'higher', needs: ['eq3'] },
  { subject: 'maths', grade: 9, id: 'quad', name: 'Quadratics', blurb: 'Equations with x squared', arc: 'higher', needs: ['eq3', 'exponents'] },
  { subject: 'history', id: 'h-first-civ', name: 'First Civilisations', blurb: 'Egypt, Mesopotamia and the first cities', arc: 'ancient', needs: [] },
  { subject: 'history', id: 'h-greece-rome', name: 'Greece & Rome', blurb: 'Democracy, myths and an empire', arc: 'ancient', needs: ['h-first-civ'] },
  { subject: 'history', id: 'h-medieval', name: 'Medieval World', blurb: 'Knights, plague and the Silk Road', arc: 'middle-ages', needs: ['h-greece-rome'] },
  { subject: 'history', id: 'h-explore', name: 'Explorers & Renaissance', blurb: 'New routes, new art, new ideas', arc: 'change', needs: ['h-medieval'] },
  { subject: 'history', id: 'h-revolutions', name: 'Revolutions', blurb: 'America, France and the age of steam', arc: 'change', needs: ['h-explore'] },
  { subject: 'history', id: 'h-modern', name: 'The 20th Century', blurb: 'World wars, the space race and civil rights', arc: 'modern', needs: ['h-revolutions'] },
  { subject: 'us-history', id: 'u-colonies', name: 'First Peoples & Colonies', blurb: 'Native nations, Jamestown and the thirteen colonies', arc: 'us-founding', needs: [] },
  { subject: 'us-history', id: 'u-revolution', name: 'The Revolution', blurb: 'From the Boston Tea Party to Yorktown', arc: 'us-founding', needs: ['u-colonies'] },
  { subject: 'us-history', id: 'u-nation', name: 'A New Nation', blurb: 'The Constitution and the early republic', arc: 'us-founding', needs: ['u-revolution'] },
  { subject: 'us-history', id: 'u-civil-war', name: 'Westward & Civil War', blurb: 'Expansion, slavery and the war between the states', arc: 'us-growth', needs: ['u-nation'] },
  { subject: 'us-history', id: 'u-industry', name: 'Industry & Reform', blurb: 'Railroads, inventors, immigration and the vote', arc: 'us-growth', needs: ['u-civil-war'] },
  { subject: 'us-history', id: 'u-modern', name: 'Modern America', blurb: 'Civil rights, the space race and after', arc: 'us-modern', needs: ['u-industry'] },
  { subject: 'science', id: 's-cells', name: 'Cells & Plants', blurb: 'What living things are made of', arc: 'life', needs: [] },
  { subject: 'science', id: 's-body', name: 'The Human Body', blurb: 'Organs and the systems they form', arc: 'life', needs: ['s-cells'] },
  { subject: 'science', id: 's-eco', name: 'Ecosystems & Heredity', blurb: 'Food chains, adaptation and genes', arc: 'life', needs: ['s-body'] },
  { subject: 'science', id: 's-matter', name: 'Matter', blurb: 'States, atoms and chemical change', arc: 'physical', needs: ['s-cells'] },
  { subject: 'science', id: 's-forces', name: 'Forces & Motion', blurb: 'Gravity, friction and Newton’s laws', arc: 'physical', needs: ['s-matter'] },
  { subject: 'science', id: 's-energy', name: 'Energy & Waves', blurb: 'Heat, light, sound and electricity', arc: 'physical', needs: ['s-forces'] },
  { subject: 'science', id: 's-earth', name: 'Planet Earth', blurb: 'Rocks, plates, water and air', arc: 'earth-space', needs: ['s-matter'] },
  { subject: 'science', id: 's-space', name: 'Space', blurb: 'The Sun, Moon, planets and stars', arc: 'earth-space', needs: ['s-earth'] },
];

export const SKILL_BY_ID = Object.fromEntries(SKILLS.map((s) => [s.id, s])) as Record<SkillId, SkillMeta>;

const ALL_GENERATORS: Record<SkillId, Gen> = { ...GENERATORS, ...HISTORY_GENERATORS };

export const SUBJECTS: { id: Subject; name: string }[] = [
  { id: 'maths', name: 'Maths' },
  { id: 'history', name: 'World History' },
  { id: 'us-history', name: 'US History' },
  { id: 'science', name: 'Science' },
];

export const skillsOf = (subject: Subject) => SKILLS.filter((s) => s.subject === subject);

let counter = 0;

/** Build a ready-to-show problem: dedupe distractors, top up numeric ones, order the choices. */
export function makeProblem(skill: SkillId, level: Level, r: Rng, allowKeypad = false): Problem {
  // Maths generators have three levels; level 4 exists only in the question banks.
  const genLevel = (SKILL_BY_ID[skill].subject === 'maths' ? Math.min(level, 3) : level) as Level;
  return problemFromDraft(ALL_GENERATORS[skill](r, genLevel), skill, genLevel, r, allowKeypad);
}

export function problemFromDraft(full: Draft, skill: SkillId, level: Level, r: Rng, allowKeypad = false): Problem {
  const { distractors, choices: fixedChoices, ...draft } = full;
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
