import { describe, expect, it } from 'vitest';
import { gcd, toSpeech } from './format';
import { makeRng } from './rng';
import { SKILLS, SKILL_BY_ID, makeProblem, skillsOf } from './skills';
import { BANK } from './history';
import { cardLevel, focusSkills, gradeOf, newProgress, nextProblem, record, setGrade, stateOf, tooEasy, UNLOCK_AT } from './progress';
import type { Level, Problem, SkillId } from './types';

// ---- An independent evaluator for the problem markup, using exact fractions. ----
type Q = { n: number; d: number };
const q = (n: number, d = 1): Q => {
  if (d < 0) [n, d] = [-n, -d];
  const g = gcd(n, d) || 1;
  return { n: n / g, d: d / g };
};
const add = (a: Q, b: Q) => q(a.n * b.d + b.n * a.d, a.d * b.d);
const mul = (a: Q, b: Q) => q(a.n * b.n, a.d * b.d);
const inv = (a: Q) => q(a.d, a.n);
const eq = (a: Q, b: Q) => a.n === b.n && a.d === b.d;

function evaluate(src: string): Q {
  const s = src.replace(/\s+/g, '').replace(/of/g, '×');
  let i = 0;
  const peek = () => s[i];
  const number = (): Q => {
    const m = /^\d+(\.\d+)?/.exec(s.slice(i));
    if (!m) throw new Error(`number expected at ${i} in "${src}"`);
    i += m[0].length;
    const places = m[1] ? m[1].length - 1 : 0;
    return q(Number(m[0].replace('.', '')), 10 ** places);
  };
  const primary = (): Q => {
    if (peek() === '(') {
      i++;
      const v = expr();
      i++;
      return v;
    }
    if (peek() === '{') {
      i++;
      const top = expr();
      if (s[i] !== '/') throw new Error(`/ expected in "${src}"`);
      i++;
      const bottom = expr();
      i++;
      return mul(top, inv(bottom));
    }
    if (peek() === '√') {
      i++;
      const v = primary();
      return q(Math.sqrt(v.n), Math.sqrt(v.d));
    }
    return number();
  };
  const power = (): Q => {
    const base = primary();
    if (peek() === '^') {
      i++;
      const k = number().n;
      return q(base.n ** k, base.d ** k);
    }
    return base;
  };
  const unary = (): Q => {
    if (peek() === '−') {
      i++;
      return mul(q(-1), unary());
    }
    return power();
  };
  const term = (): Q => {
    let v = unary();
    for (;;) {
      if (peek() === '×') {
        i++;
        v = mul(v, unary());
      } else if (peek() === '÷') {
        i++;
        v = mul(v, inv(unary()));
      } else if (peek() === '(') {
        v = mul(v, unary());
      } else return v;
    }
  };
  function expr(): Q {
    let v = term();
    for (;;) {
      if (peek() === '+') {
        i++;
        v = add(v, term());
      } else if (peek() === '−') {
        i++;
        v = add(v, mul(q(-1), term()));
      } else return v;
    }
  }
  const out = expr();
  if (i !== s.length) throw new Error(`trailing input at ${i} in "${src}"`);
  return out;
}

const withX = (text: string, x: string) => text.replace(/x/g, `(${x})`);
const value = (text: string): Q =>
  text.endsWith('%') ? mul(evaluate(text.slice(0, -1)), q(1, 100)) : evaluate(text);
const nums = (text: string) => (text.match(/\d+/g) ?? []).map(Number);

/** Returns true when `candidate` is a correct answer to the problem, worked out independently. */
function isCorrect(p: Problem, candidate: string): boolean {
  const { skill, expr, ask = '' } = p;
  if (SKILL_BY_ID[skill].subject !== 'maths') {
    const q = Object.values(BANK).flat().find((item) => item.q === expr);
    return !!q && q.answer === candidate;
  }
  switch (skill) {
    case 'mult':
    case 'div':
    case 'order-ops':
    case 'frac-addsub':
    case 'frac-mul':
    case 'dec-addsub':
    case 'dec-mul':
    case 'int-addsub':
    case 'int-muldiv':
    case 'exponents':
      return eq(evaluate(expr), value(candidate));
    case 'frac-equiv': {
      if (expr.includes('▢')) {
        const [l, r] = expr.replace('▢', candidate).split('=');
        return eq(evaluate(l), evaluate(r));
      }
      const m = /^\{(\d+)\/(\d+)\}$/.exec(candidate);
      return !!m && gcd(+m[1], +m[2]) === 1 && eq(evaluate(expr), evaluate(candidate));
    }
    case 'frac-compare': {
      const [l, r] = expr.split('▢').map(evaluate);
      const diff = l.n * r.d - r.n * l.d;
      return candidate === (diff > 0 ? '>' : diff < 0 ? '<' : '=');
    }
    case 'fdp':
      if (ask === 'Write as a fraction') {
        const m = /^\{(\d+)\/(\d+)\}$/.exec(candidate);
        return !!m && gcd(+m[1], +m[2]) === 1 && eq(value(expr), value(candidate));
      }
      if (ask === 'Write as a percent' && !candidate.endsWith('%')) return false;
      return eq(value(expr), value(candidate));
    case 'pct-of': {
      const [a, b] = nums(expr);
      if (expr.includes('% off')) return eq(q(b * (100 - a), 100), value(candidate));
      if (expr.includes('% of')) return eq(q(a * b, 100), value(candidate));
      return eq(q(a * 100, b), value(candidate));
    }
    case 'ratio': {
      if (ask === 'Write in simplest form') {
        const [a, b] = nums(expr);
        const [c, d] = nums(candidate);
        return a * d === b * c && gcd(c, d) === 1;
      }
      if (ask.includes('notebooks')) {
        const [n1, cost] = nums(ask);
        return eq(q(cost * nums(expr)[0], n1), value(candidate));
      }
      if (ask.includes('train')) {
        const [km, h] = nums(ask);
        return eq(q(km, h), value(candidate));
      }
      const [l, r] = withX(expr, candidate).split('=');
      return eq(evaluate(l), evaluate(r));
    }
    case 'expr': {
      if (ask === 'Simplify') {
        return ['2', '−3', '7'].every((x) => eq(evaluate(withX(expr, x)), evaluate(withX(candidate, x))));
      }
      const x = ask.replace('When x = ', '');
      return eq(evaluate(withX(expr, x)), value(candidate));
    }
    case 'eq1':
    case 'eq2':
    case 'eq3': {
      const [l, r] = withX(expr, candidate).split('=');
      return eq(evaluate(l), evaluate(r));
    }
    case 'geometry': {
      const c = Number(candidate);
      if (p.fig?.type === 'rect' && expr === 'Area = ?') return c === nums(p.fig.a)[0] * nums(p.fig.b)[0];
      if (p.fig?.type === 'rect' && expr === 'Perimeter = ?') return c === 2 * (nums(p.fig.a)[0] + nums(p.fig.b)[0]);
      if (p.fig?.type === 'tri') return c === (nums(p.fig.a)[0] * nums(p.fig.b)[0]) / 2;
      if (p.fig?.type === 'rect') return c * nums(p.fig.b)[0] === nums(expr)[0];
      if (ask === 'Volume of a box') return c === nums(expr.replace(/cm/g, '')).reduce((a, b) => a * b, 1);
      return c === (nums(ask)[0] / 4) ** 2;
    }
    case 'mean': {
      const c = Number(candidate);
      const xs = nums(expr);
      const sorted = xs.slice().sort((a, b) => a - b);
      if (ask === 'Find the mean') return c * xs.length === xs.reduce((a, b) => a + b, 0);
      if (ask === 'Find the median') return c === sorted[2];
      if (ask === 'Find the range') return c === sorted[4] - sorted[0];
      const [count, m] = nums(ask);
      return xs.reduce((a, b) => a + b, 0) + c === count * m;
    }
    case 'prob': {
      const counts = nums(ask);
      const total = counts.reduce((a, b) => a + b, 0);
      const x = counts[['red', 'blue', 'green'].findIndex((c) => expr.includes(c))];
      const want = expr.includes('not') ? q(total - x, total) : expr.includes('both') ? q(x * x, total * total) : q(x, total);
      const m = /^\{(\d+)\/(\d+)\}$/.exec(candidate);
      return !!m && gcd(+m[1], +m[2]) === 1 && eq(want, evaluate(candidate));
    }
    case 'pythag': {
      const [m, n] = nums(expr);
      const c = Number(candidate);
      return expr.startsWith('a = ?') ? c > 0 && c * c === n * n - m * m : c * c === m * m + n * n;
    }
    case 'linear': {
      const signed = (text: string) => (text.match(/−?\d+/g) ?? []).map((t) => Number(t.replace('−', '-')));
      const line = /^y = (−?)(\d*)x ([+−]) (\d+)$/.exec(expr);
      if (line) {
        const slope = (line[1] ? -1 : 1) * Number(line[2] || 1);
        const cut = (line[3] === '−' ? -1 : 1) * Number(line[4]);
        return signed(candidate)[0] === (ask.includes('slope') ? slope : cut) && /^−?\d+$/.test(candidate);
      }
      const [x1, y1, x2, y2] = signed(expr);
      return eq(value(candidate), q(y2 - y1, x2 - x1));
    }
    case 'simul': {
      const sides = expr.split(', ').map((e) => e.split('='));
      const sols: [number, number][] = [];
      for (let x = 0; x <= 12; x++) {
        for (let y = 0; y <= 12; y++) {
          const sub = (t: string) => evaluate(t.replace(/x/g, `(${x})`).replace(/y/g, `(${y})`));
          if (sides.every(([l, r]) => eq(sub(l), sub(r)))) sols.push([x, y]);
        }
      }
      return sols.length === 1 && candidate === String(sols[0][ask === 'Find x' ? 0 : 1]);
    }
    case 'quad': {
      const [l, r] = expr.split('=');
      const roots: number[] = [];
      for (let x = -20; x <= 20; x++) {
        const at = x < 0 ? `−${-x}` : String(x);
        if (eq(evaluate(withX(l, at)), evaluate(withX(r, at)))) roots.push(x);
      }
      const c = Number(candidate.replace('−', '-'));
      if (ask.includes('positive')) return c > 0 && roots.includes(c);
      return roots.length === 2 && c === (ask.includes('larger') ? roots[1] : roots[0]);
    }
    default:
      return false;
  }
}

describe('problem generators', () => {
  for (const skill of SKILLS) {
    for (const level of [1, 2, 3] as Level[]) {
      it(`${skill.id} level ${level}: one right answer, the rest wrong`, () => {
        const r = makeRng(level * 1000 + skill.id.length * 17 + skill.id.charCodeAt(0));
        for (let n = 0; n < 400; n++) {
          const p = makeProblem(skill.id, level, r);
          const label = `${p.ask ?? ''} | ${p.expr} | ${p.choices.join(' ; ')} | answer ${p.answer}`;
          expect(p.choices, label).toContain(p.answer);
          expect(new Set(p.choices).size, label).toBe(p.choices.length);
          expect(p.choices.length, label).toBeGreaterThanOrEqual(3);
          expect(p.choices.length, label).toBeLessThanOrEqual(4);
          for (const c of p.choices) {
            expect(isCorrect(p, c), `${label} | checking ${c}`).toBe(c === p.answer);
          }
          if (p.numeric !== undefined) expect(String(p.numeric), label).toBe(p.answer.replace('−', '-'));
          expect(p.hint.length, label).toBeGreaterThan(10);
          expect(p.hint, label).not.toMatch(/NaN|undefined|Infinity/);
          expect(p.steps.join(' '), label).not.toMatch(/NaN|undefined|Infinity|\d\.\d{4,}/);
          expect(p.steps.length, label).toBeGreaterThan(0);
          // Negative numbers must use the real minus sign, never an ASCII hyphen.
          const allText = [p.ask ?? '', p.expr, p.hint, ...p.steps, ...p.choices].join(' ; ');
          expect(allText, label).not.toMatch(/-\d/);
          expect(toSpeech(`${p.ask ?? ''} ${p.expr}`), label).not.toMatch(/[{}^]/);
        }
      });
    }
  }
});

describe('history bank', () => {
  it('has five questions per level, unique prompts and four distinct options each', () => {
    const prompts = new Set<string>();
    for (const [skill, items] of Object.entries(BANK)) {
      for (const level of [1, 2, 3, 4]) expect(items.filter((i) => i.level === level).length, `${skill} L${level}`).toBe(5);
      for (const item of items) {
        expect(prompts.has(item.q), item.q).toBe(false);
        prompts.add(item.q);
        expect(new Set([item.answer, ...item.wrong]).size, item.q).toBe(4);
        expect(item.hint.toLowerCase(), item.q).not.toContain(item.answer.toLowerCase());
      }
    }
  });

  for (const subject of ['history', 'us-history', 'science'] as const) {
    it(`walks the whole ${subject} path`, () => {
      const r = makeRng(5);
      let p = newProgress(subject);
      for (let n = 0; n < 400; n++) p = record(p, nextProblem(p, r), 'first-try').progress;
      expect(p.unlocked.length).toBe(skillsOf(subject).length);
      expect(p.unlocked.every((id) => SKILL_BY_ID[id].subject === subject)).toBe(true);
    });

    it(`deals all 20 ${subject} questions in a topic before any repeats`, () => {
      const r = makeRng(9);
      const only = skillsOf(subject)[0].id;
      let p = newProgress(subject);
      const seen: string[] = [];
      for (let n = 0; n < 30; n++) {
        const problem = nextProblem(p, r, { only });
        seen.push(problem.expr);
        p = record(p, problem, 'first-try').progress;
      }
      for (let n = 0; n < 10; n++) {
        const problem = nextProblem(p, r, { only });
        seen.push(problem.expr);
        p = record(p, problem, 'first-try').progress;
      }
      expect(new Set(seen.slice(0, 20)).size).toBe(20);
      expect(new Set(seen.slice(20)).size).toBe(20);
      expect(seen[20]).not.toBe(seen[19]);
    });
  }
});

describe('scheduler', () => {
  it('unlocks every skill for a learner who keeps answering correctly', () => {
    const r = makeRng(7);
    let p = newProgress('maths', 4);
    for (let n = 0; n < 4000; n++) {
      const problem = nextProblem(p, r);
      p = record(p, problem, 'first-try').progress;
    }
    expect(p.unlocked.length).toBe(skillsOf('maths').length);
    expect(focusSkills(p)).toEqual([]);
  });

  it('only serves unlocked skills and brings a missed card back', () => {
    const r = makeRng(11);
    let p = newProgress('maths', 4);
    const first = nextProblem(p, r);
    p = record(p, first, 'missed').progress;
    const seen: SkillId[] = [];
    let cameBack = false;
    for (let n = 0; n < 8; n++) {
      const problem = nextProblem(p, r);
      seen.push(problem.skill);
      if (problem.id === first.id) {
        cameBack = true;
        expect(problem.retry).toBe(true);
        expect(n).toBeGreaterThanOrEqual(3);
      }
      p = record(p, problem, 'first-try').progress;
    }
    expect(cameBack).toBe(true);
    expect(p.retry).toEqual([]);
    for (const s of seen) expect(['mult', 'div']).toContain(s);
  });

  it('never drops points below zero and opens skills at the unlock threshold', () => {
    const r = makeRng(3);
    let p = newProgress('maths', 4);
    p = record(p, makeProblem('mult', 1, r), 'missed').progress;
    expect(stateOf(p, 'mult').points).toBe(0);
    let opened: SkillId[] = [];
    for (let n = 0; n < UNLOCK_AT; n++) {
      const res = record(p, makeProblem('mult', 1, r), 'first-try');
      p = res.progress;
      opened = res.opened;
    }
    expect(opened).toContain('frac-equiv');
    expect(opened).toContain('geometry');
  });
});

describe('grades', () => {
  it('gives older learners a head start in maths and never begins them on times tables', () => {
    expect(focusSkills(newProgress('maths', 5))).toEqual(['mult', 'div', 'order-ops']);
    const ninth = newProgress('maths', 9);
    expect(focusSkills(ninth)).toEqual(['eq3', 'pythag', 'linear']);
    expect(ninth.unlocked).toContain('quad');
    expect(newProgress('maths', 10).unlocked.length).toBe(skillsOf('maths').length);
  });

  it('pitches bank questions by grade and deals the hardest tier to grade 10', () => {
    const r = makeRng(21);
    expect(cardLevel(newProgress('science', 5), 's-cells')).toBe(1);
    expect(cardLevel(newProgress('science', 8), 's-cells')).toBe(2);
    const p = newProgress('science', 10);
    for (let n = 0; n < 5; n++) expect(nextProblem(p, r, { only: 's-cells' }).level).toBe(4);
  });

  it('moves up a grade when a card is too easy and keeps earned points when moving', () => {
    let p = newProgress('maths', 6);
    p = tooEasy(p, 'order-ops');
    expect(gradeOf(p)).toBe(7);
    expect(stateOf(p, 'order-ops').points).toBe(12);
    const down = setGrade(p, 6);
    expect(gradeOf(down)).toBe(6);
    expect(down.unlocked).toEqual(p.unlocked);
    let top = newProgress('history', 10);
    top = tooEasy(top, 'h-first-civ');
    expect(gradeOf(top)).toBe(10);
    expect(stateOf(top, 'h-first-civ').points).toBe(4);
  });
});
