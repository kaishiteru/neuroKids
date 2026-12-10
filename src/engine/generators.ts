import { fmtDec, fmtFrac, fmtInt, gcd, lcm, paren, rawFrac } from './format';
import type { Rng } from './rng';
import type { Draft, Level, MathsSkillId } from './types';

export type Gen = (r: Rng, L: Level) => Draft;

const strs = (xs: number[]) => xs.map(fmtInt);
const positive = (xs: number[]) => xs.filter((x) => x > 0);
const fracs = (pairs: [number, number][]) =>
  pairs.filter(([n, d]) => n > 0 && d > 0).map(([n, d]) => fmtFrac(n, d));
const coef = (k: number) => (k === 1 ? 'x' : `${fmtInt(k)}x`);

/** A proper fraction in lowest terms with denominator in [dMin, dMax]. */
function properFrac(r: Rng, dMin: number, dMax: number): [number, number] {
  for (;;) {
    const d = r.int(dMin, dMax);
    const n = r.int(1, d - 1);
    if (gcd(n, d) === 1) return [n, d];
  }
}

function intNot(r: Rng, min: number, max: number, not: number): number {
  for (;;) {
    const v = r.int(min, max);
    if (v !== not) return v;
  }
}

/** Decimal with a fixed number of places, no trimming: fixed(250, 2) is "2.50". */
function fixed(v: number, places: number): string {
  const digits = String(Math.abs(v)).padStart(places + 1, '0');
  return digits.slice(0, digits.length - places) + '.' + digits.slice(digits.length - places);
}

// ---------------------------------------------------------------- core drills

const mult: Gen = (r, L) => {
  let a: number;
  let b: number;
  let hint: string;
  let steps: string[];
  if (L === 3 && r.chance(0.5)) {
    a = r.int(2, 9) * 10;
    b = r.int(2, 9) * 10;
    hint = `Work out ${a / 10} × ${b / 10} first, then put two zeros on the end.`;
    steps = [`${a / 10} × ${b / 10} = ${(a * b) / 100}`, `Put the two zeros back: ${a * b}`];
  } else if (L === 3) {
    a = r.int(13, 29);
    if (a % 10 === 0) a += 3;
    b = r.int(3, 9);
    const tens = Math.floor(a / 10) * 10;
    const ones = a % 10;
    hint = `Split ${a} into ${tens} and ${ones}, then multiply each part by ${b}.`;
    steps = [
      `${tens} × ${b} = ${tens * b}`,
      `${ones} × ${b} = ${ones * b}`,
      `${tens * b} + ${ones * b} = ${a * b}`,
    ];
  } else {
    a = L === 1 ? r.int(2, 9) : r.int(6, 12);
    b = L === 1 ? r.int(2, 9) : r.int(3, 12);
    hint = `You know ${a} × ${b - 1} = ${a * (b - 1)}. Add one more ${a}.`;
    steps = [`${a} × ${b - 1} = ${a * (b - 1)}`, `${a * (b - 1)} + ${a} = ${a * b}`];
  }
  const ans = a * b;
  return {
    expr: `${a} × ${b}`,
    answer: String(ans),
    numeric: ans,
    distractors: strs(positive([a * (b + 1), a * (b - 1), (a + 1) * b, (a - 1) * b, ans + 10, ans - 10])),
    hint,
    steps,
  };
};

const div: Gen = (r, L) => {
  const b = L === 1 ? r.int(2, 9) : L === 2 ? r.int(3, 12) : r.int(3, 9);
  const q = L === 1 ? r.int(2, 9) : L === 2 ? r.int(3, 12) : r.int(12, 40);
  const n = b * q;
  const steps =
    L === 3
      ? [
          `${b} × ${Math.floor(q / 10) * 10} = ${b * Math.floor(q / 10) * 10}`,
          `${n - b * Math.floor(q / 10) * 10} left over, and ${b} × ${q % 10} = ${b * (q % 10)}`,
          `${Math.floor(q / 10) * 10} + ${q % 10} = ${q}`,
        ]
      : [`${b} × ${q} = ${n}`, `So ${n} ÷ ${b} = ${q}`];
  return {
    expr: `${n} ÷ ${b}`,
    answer: String(q),
    numeric: q,
    distractors: strs(positive([q + 1, q - 1, q + 10, q - 2, q + 2])),
    hint:
      L === 3
        ? `Take out the tens first: how many ${b}s fit in ${Math.floor(q / 10) * 10 * b}?`
        : `Turn it around: ${b} × what = ${n}?`,
    steps,
  };
};

const orderOps: Gen = (r, L) => {
  const a = r.int(2, 9);
  const b = r.int(2, 9);
  const c = r.int(2, 9);
  const d = r.int(1, 9);
  const v = r.int(1, 3);
  let expr: string;
  let ans: number;
  let wrong: number[];
  let hint: string;
  let steps: string[];
  if (L === 1) {
    if (v === 1) {
      expr = `${a} + ${b} × ${c}`;
      ans = a + b * c;
      wrong = [(a + b) * c, a + b + c, a * b + c];
      hint = `Multiply before you add. Start with ${b} × ${c}.`;
      steps = [`${b} × ${c} = ${b * c}`, `${a} + ${b * c} = ${ans}`];
    } else if (v === 2) {
      const big = b * c + d;
      expr = `${big} − ${b} × ${c}`;
      ans = d;
      wrong = [(big - b) * c, big - b - c, d + b];
      hint = `Multiply before you subtract. Start with ${b} × ${c}.`;
      steps = [`${b} × ${c} = ${b * c}`, `${big} − ${b * c} = ${ans}`];
    } else {
      expr = `${a} × ${b} + ${c}`;
      ans = a * b + c;
      wrong = [a * (b + c), a + b + c, a * b * c];
      hint = `The multiplication comes first: ${a} × ${b}.`;
      steps = [`${a} × ${b} = ${a * b}`, `${a * b} + ${c} = ${ans}`];
    }
  } else if (L === 2) {
    if (v === 1) {
      expr = `(${a} + ${b}) × ${c}`;
      ans = (a + b) * c;
      wrong = [a + b * c, a + b + c, a * c + b];
      hint = 'Brackets go first, before anything else.';
      steps = [`${a} + ${b} = ${a + b}`, `${a + b} × ${c} = ${ans}`];
    } else if (v === 2) {
      const d2 = r.int(2, 6);
      const p = a * b;
      const q = c * d2;
      if (p > q) {
        expr = `${a} × ${b} − ${c} × ${d2}`;
        ans = p - q;
        wrong = [(p - c) * d2, p - c - d2, p + q];
        steps = [`${a} × ${b} = ${p}`, `${c} × ${d2} = ${q}`, `${p} − ${q} = ${ans}`];
      } else {
        expr = `${a} × ${b} + ${c} × ${d2}`;
        ans = p + q;
        wrong = [(p + c) * d2, p + c + d2, a * (b + c) * d2];
        steps = [`${a} × ${b} = ${p}`, `${c} × ${d2} = ${q}`, `${p} + ${q} = ${ans}`];
      }
      hint = 'Do both multiplications first, then deal with what is between them.';
    } else {
      const sub = r.int(1, Math.min(9, a + b * c - 1));
      expr = `${a} + ${b} × ${c} − ${sub}`;
      ans = a + b * c - sub;
      wrong = [(a + b) * c - sub, a + b + c - sub, a + b * c + sub];
      hint = `Only one multiplication here. Do ${b} × ${c} first, then work left to right.`;
      steps = [`${b} × ${c} = ${b * c}`, `${a} + ${b * c} = ${a + b * c}`, `${a + b * c} − ${sub} = ${ans}`];
    }
  } else if (v === 1) {
    const e = r.int(2, 5);
    const m = r.int(2, 5);
    expr = `${a} + ${e}^2 × ${m}`;
    ans = a + e * e * m;
    wrong = [(a + e * e) * m, a + (e * m) ** 2, a + e * 2 * m];
    hint = `Powers first, then multiply, then add. Start with ${e}^2.`;
    steps = [`${e}^2 = ${e * e}`, `${e * e} × ${m} = ${e * e * m}`, `${a} + ${e * e * m} = ${ans}`];
  } else if (v === 2) {
    const p = r.int(1, 6);
    const q = r.int(1, 6);
    const sub = r.int(1, Math.min(9, (p + q) ** 2 - 1));
    expr = `(${p} + ${q})^2 − ${sub}`;
    ans = (p + q) ** 2 - sub;
    wrong = [p + q * q - sub, (p + q) * 2 - sub, p * p + q * q - sub];
    hint = 'Brackets first, then the power, then subtract.';
    steps = [`${p} + ${q} = ${p + q}`, `${p + q}^2 = ${(p + q) ** 2}`, `${(p + q) ** 2} − ${sub} = ${ans}`];
  } else {
    const p = r.int(1, 5);
    const q = r.int(1, 5);
    const k = r.int(2, 9);
    const m = r.int(2, 5);
    const n = (p + q) * k;
    expr = `${n} ÷ (${p} + ${q}) × ${m}`;
    ans = k * m;
    wrong = [k, (p + q) * m, k + m, n * m];
    hint = 'Brackets first. After that, ÷ and × go left to right.';
    steps = [`${p} + ${q} = ${p + q}`, `${n} ÷ ${p + q} = ${k}`, `${k} × ${m} = ${ans}`];
  }
  return { expr, answer: fmtInt(ans), numeric: ans, distractors: strs(positive(wrong)), hint, steps };
};

// ------------------------------------------------------------------ fractions

const fracEquiv: Gen = (r, L) => {
  if (L === 1 || (L === 3 && r.chance(0.5))) {
    const [n, d] = properFrac(r, 2, L === 1 ? 6 : 9);
    const k = L === 1 ? r.int(2, 5) : r.int(4, 9);
    const missingTop = L === 1 || r.chance(0.5);
    const ans = missingTop ? n * k : d * k;
    const expr = missingTop
      ? `${rawFrac(n, d)} = ${rawFrac('▢', d * k)}`
      : `${rawFrac(n, d)} = ${rawFrac(n * k, '▢')}`;
    return {
      ask: 'Find the missing number',
      expr,
      answer: String(ans),
      numeric: ans,
      distractors: strs(
        positive(missingTop ? [n + (d * k - d), k, n * k + n, n * k - 1] : [d + (n * k - n), k, d * k + d, d * k - 1]),
      ),
      hint: missingTop
        ? `What was ${d} multiplied by to make ${d * k}? Do the same to the top.`
        : `What was ${n} multiplied by to make ${n * k}? Do the same to the bottom.`,
      steps: missingTop
        ? [`${d} × ${k} = ${d * k}`, `So the top is ${n} × ${k} = ${ans}`]
        : [`${n} × ${k} = ${n * k}`, `So the bottom is ${d} × ${k} = ${ans}`],
    };
  }
  const [n, d] = properFrac(r, 2, L === 2 ? 7 : 9);
  const k = L === 2 ? r.int(2, 6) : r.pick([6, 8, 9, 12]);
  return {
    ask: 'Simplify fully',
    expr: rawFrac(n * k, d * k),
    answer: fmtFrac(n, d),
    distractors: fracs([
      [n + 1, d + 1],
      [n, d + 1],
      [n + 1, d],
      [n * k - 1, d * k - 1],
      [d, n],
      [n, d + 2],
    ]),
    hint: `Find the biggest number that divides both ${n * k} and ${d * k}.`,
    steps: [`Both divide by ${k}`, `${n * k} ÷ ${k} = ${n} and ${d * k} ÷ ${k} = ${d}`, fmtFrac(n, d)],
  };
};

const fracCompare: Gen = (r, L) => {
  let a: number;
  let b: number;
  let c: number;
  let d: number;
  let hint: string;
  if (L === 1 && r.chance(0.5)) {
    b = d = r.int(3, 12);
    a = r.int(1, b - 1);
    c = intNot(r, 1, b - 1, a);
    hint = 'The bottom numbers match, so just compare the tops.';
  } else if (L === 1) {
    a = c = r.int(1, 5);
    b = r.int(a + 1, 11);
    d = intNot(r, a + 1, 12, b);
    hint = 'The tops match. A bigger bottom number means smaller pieces.';
  } else if (L === 2) {
    b = r.int(2, 6);
    const k = r.int(2, 4);
    d = b * k;
    a = r.int(1, b - 1);
    c = a * k;
    if (!r.chance(0.25)) {
      c = Math.min(d - 1, Math.max(1, a * k + r.pick([-2, -1, 1, 2])));
      if (c === a * k) c = a * k > 1 ? a * k - 1 : a * k + 1;
    }
    hint = `Rewrite ${rawFrac(a, b)} with ${d} on the bottom, then compare.`;
  } else {
    [a, b] = properFrac(r, 3, 12);
    do {
      [c, d] = properFrac(r, 3, 12);
    } while (d === b);
    hint = `Give both fractions the same bottom number: ${lcm(b, d)} works.`;
  }
  const left = a * d;
  const right = c * b;
  const sign = left > right ? '>' : left < right ? '<' : '=';
  const l = lcm(b, d);
  const steps =
    b === d
      ? [`Same bottom number, so compare ${a} and ${c}`, `${rawFrac(a, b)} ${sign} ${rawFrac(c, d)}`]
      : a === c
        ? [
            `Same top number. ${Math.min(b, d)} pieces are bigger than ${Math.max(b, d)} pieces`,
            `${rawFrac(a, b)} ${sign} ${rawFrac(c, d)}`,
          ]
        : [
            `${rawFrac(a, b)} = ${rawFrac((a * l) / b, l)}`,
            `${rawFrac(c, d)} = ${rawFrac((c * l) / d, l)}`,
            `${(a * l) / b} ${sign} ${(c * l) / d}, so ${rawFrac(a, b)} ${sign} ${rawFrac(c, d)}`,
          ];
  return {
    ask: 'Which sign fits?',
    expr: `${rawFrac(a, b)} ▢ ${rawFrac(c, d)}`,
    answer: sign,
    distractors: [],
    choices: ['<', '=', '>'],
    hint,
    steps,
  };
};

const fracAddSub: Gen = (r, L) => {
  let n1: number;
  let d1: number;
  let n2: number;
  let d2: number;
  if (L === 1) {
    d1 = d2 = r.int(3, 12);
    n1 = r.int(1, d1 - 1);
    n2 = r.int(1, d1 - 1);
  } else if (L === 2) {
    [n1, d1] = properFrac(r, 2, 6);
    const k = r.int(2, 4);
    d2 = d1 * k;
    do {
      n2 = r.int(1, d2 - 1);
    } while (gcd(n2, d2) !== 1);
  } else {
    [d1, d2] = r.pick<[number, number]>([
      [2, 3], [2, 5], [3, 4], [3, 5], [4, 5], [4, 6], [5, 6], [3, 8], [5, 8], [6, 8], [2, 7], [3, 7],
    ]);
    if (r.chance(0.5)) [d1, d2] = [d2, d1];
    do n1 = r.int(1, d1 - 1);
    while (gcd(n1, d1) !== 1);
    do n2 = r.int(1, d2 - 1);
    while (gcd(n2, d2) !== 1);
  }
  const l = lcm(d1, d2);
  let plus = r.chance(0.5);
  // Keep subtraction results positive by putting the larger fraction first.
  if (!plus) {
    if (n1 * d2 === n2 * d1) plus = true;
    else if (n1 * d2 < n2 * d1) [n1, d1, n2, d2] = [n2, d2, n1, d1];
  }
  const A = (n1 * l) / d1;
  const B = (n2 * l) / d2;
  const N = plus ? A + B : A - B;
  const op = plus ? '+' : '−';
  const answer = fmtFrac(N, l);
  const steps: string[] = [];
  if (d1 !== l) steps.push(`${rawFrac(n1, d1)} = ${rawFrac(A, l)}`);
  if (d2 !== l) steps.push(`${rawFrac(n2, d2)} = ${rawFrac(B, l)}`);
  steps.push(`${rawFrac(A, l)} ${op} ${rawFrac(B, l)} = ${rawFrac(N, l)}`);
  if (answer !== rawFrac(N, l)) steps.push(`Simplify: ${answer}`);
  return {
    expr: `${rawFrac(n1, d1)} ${op} ${rawFrac(n2, d2)}`,
    answer,
    distractors: fracs([
      [plus ? n1 + n2 : n1 - n2, plus ? d1 + d2 : Math.max(d1, d2)],
      [plus ? n1 + n2 : n1 - n2, Math.max(d1, d2)],
      [N + 1, l],
      [N - 1, l],
      [N, l + 1],
      [N + 2, l],
    ]),
    hint:
      d1 === d2
        ? `The bottom numbers match, so only ${plus ? 'add' : 'subtract'} the tops. The bottom stays ${d1}.`
        : `Rewrite both fractions with ${l} on the bottom first.`,
    steps,
  };
};

const fracMul: Gen = (r, L) => {
  if (L === 1 && r.chance(0.5)) {
    const [n, d] = properFrac(r, 2, 6);
    const k = r.int(2, 9);
    const N = d * k;
    return {
      expr: `${rawFrac(n, d)} of ${N}`,
      answer: String(n * k),
      numeric: n * k,
      distractors: strs(positive([k === n * k ? k + 1 : k, N * n, N - d, n * k + n, n * k - 1])),
      hint:
        n === 1
          ? `${rawFrac(1, d)} of a number means splitting it into ${d} equal parts.`
          : `Find ${rawFrac(1, d)} of ${N} first, then take ${n} of those parts.`,
      steps: n === 1 ? [`${N} ÷ ${d} = ${k}`] : [`${N} ÷ ${d} = ${k}`, `${k} × ${n} = ${n * k}`],
    };
  }
  if (L === 1) {
    const [n, d] = properFrac(r, 2, 9);
    const w = r.int(2, 7);
    const answer = fmtFrac(n * w, d);
    const steps = [`${n} × ${w} = ${n * w}, and the bottom stays ${d}`, rawFrac(n * w, d)];
    if (answer !== rawFrac(n * w, d)) steps.push(`Simplify: ${answer}`);
    return {
      expr: `${rawFrac(n, d)} × ${w}`,
      answer,
      distractors: fracs([
        [n, d * w],
        [n + w, d],
        [n * w + 1, d],
        [n * w, d + w],
        [n * w - 1, d],
      ]),
      hint: `Only the top gets multiplied by ${w}. The size of the pieces does not change.`,
      steps,
    };
  }
  const [a, b] = properFrac(r, 2, 9);
  const [c, d] = properFrac(r, 2, 9);
  if (L === 2) {
    const answer = fmtFrac(a * c, b * d);
    const steps = [`Tops: ${a} × ${c} = ${a * c}`, `Bottoms: ${b} × ${d} = ${b * d}`, rawFrac(a * c, b * d)];
    if (answer !== rawFrac(a * c, b * d)) steps.push(`Simplify: ${answer}`);
    return {
      expr: `${rawFrac(a, b)} × ${rawFrac(c, d)}`,
      answer,
      distractors: fracs([
        [a * d, b * c],
        [a + c, b + d],
        [a * c, b + d],
        [a * c + 1, b * d],
        [a + c, b * d],
      ]),
      hint: 'Multiply top by top and bottom by bottom. Then simplify.',
      steps,
    };
  }
  const answer = fmtFrac(a * d, b * c);
  const steps = [
    `Flip the second fraction: ${rawFrac(d, c)}`,
    `${rawFrac(a, b)} × ${rawFrac(d, c)} = ${rawFrac(a * d, b * c)}`,
  ];
  if (answer !== rawFrac(a * d, b * c)) steps.push(`Simplify: ${answer}`);
  return {
    expr: `${rawFrac(a, b)} ÷ ${rawFrac(c, d)}`,
    answer,
    distractors: fracs([
      [a * c, b * d],
      [b * c, a * d],
      [a + d, b + c],
      [a * d + 1, b * c],
      [a * d, b * c + 1],
    ]),
    hint: `Dividing by a fraction is the same as multiplying by its flip. Flip ${rawFrac(c, d)}.`,
    steps,
  };
};

// ------------------------------------------------------- decimals and percent

const decAddSub: Gen = (r, L) => {
  // Everything is held in hundredths.
  let A: number;
  let B: number;
  let plus = r.chance(0.5);
  const tenths = (lo: number, hi: number) => {
    let t = r.int(lo, hi);
    if (t % 10 === 0) t += 3;
    return t * 10;
  };
  const hundredths = (lo: number, hi: number) => {
    let h = r.int(lo, hi);
    if (h % 10 === 0) h += 7;
    return h;
  };
  if (L === 1) {
    A = tenths(11, 95);
    B = tenths(11, 95);
  } else if (L === 2) {
    A = tenths(2, 59);
    B = hundredths(11, 499);
  } else if (r.chance(0.5)) {
    A = r.int(3, 20) * 100;
    B = hundredths(11, A - 11);
    plus = false;
  } else {
    A = r.int(2, 20) * 100 + r.int(1, 9);
    B = tenths(2, 59);
  }
  if (!plus && A < B) [A, B] = [B, A];
  if (!plus && A === B) plus = true;
  const ans = plus ? A + B : A - B;
  const op = plus ? '+' : '−';
  const places = A % 10 === 0 && B % 10 === 0 ? 1 : 2;
  const show = (v: number) => fixed(places === 1 ? v / 10 : v, places);
  // The worked solution counts in the smallest unit, which sidesteps place-value slips.
  const unit = places === 1 ? 'tenths' : 'hundredths';
  const inUnit = (v: number) => (places === 1 ? v / 10 : v);
  // The classic slip: ignore the decimal point and treat both as whole numbers.
  const digits = (v: number) => Number(fmtDec(v, 2).replace('.', ''));
  const slip = plus ? digits(A) + digits(B) : Math.abs(digits(A) - digits(B));
  const wrong = [slip, ans + 10, ans - 10, ans + 100, ans - 100, ans + 90, ans + 1].filter((v) => v > 0);
  return {
    expr: `${fmtDec(A, 2)} ${op} ${fmtDec(B, 2)}`,
    answer: fmtDec(ans, 2),
    distractors: wrong.map((v) => fmtDec(v, 2)),
    hint:
      places === 1
        ? `Line up the decimal points. ${plus ? 'Add' : 'Subtract'} the tenths first.`
        : `Line up the decimal points. Fill gaps with zeros: ${show(A)} and ${show(B)}.`,
    steps: [
      `${fmtDec(A, 2)} is ${inUnit(A)} ${unit}. ${fmtDec(B, 2)} is ${inUnit(B)} ${unit}.`,
      `${inUnit(A)} ${op} ${inUnit(B)} = ${inUnit(ans)} ${unit}`,
      `${inUnit(ans)} ${unit} = ${fmtDec(ans, 2)}`,
    ],
  };
};

const decMul: Gen = (r, L) => {
  if (L === 1) {
    let k = r.int(12, 999);
    if (k % 10 === 0) k += 3;
    const p = r.pick([1, 2]);
    const shift = r.pick(p === 1 ? [-1, -2, 1, 2] : [-1, -2, 1]);
    const times = shift < 0;
    const amount = Math.abs(shift) === 1 ? 10 : 100;
    const answer = fmtDec(k, p + shift);
    const word = Math.abs(shift) === 1 ? 'one place' : 'two places';
    return {
      expr: `${fmtDec(k, p)} ${times ? '×' : '÷'} ${amount}`,
      answer,
      distractors: [p - shift, p + 2 * shift, p, p + shift + 1, p + shift - 1].map((q) => fmtDec(k, q)),
      hint: times
        ? `Multiplying by ${amount} makes it bigger: every digit moves ${word} to the left.`
        : `Dividing by ${amount} makes it smaller: every digit moves ${word} to the right.`,
      steps: [`The digits move ${word} to the ${times ? 'left' : 'right'}`, `= ${answer}`],
    };
  }
  if (L === 2) {
    let t = r.int(2, 29);
    if (t % 10 === 0) t += 1;
    const w = r.int(2, 9);
    return {
      expr: `${fmtDec(t, 1)} × ${w}`,
      answer: fmtDec(t * w, 1),
      distractors: [fmtDec(t * w, 0), fmtDec(t * w, 2), fmtDec(t * w + w, 1), fmtDec(t * w - w, 1)],
      hint: `Ignore the point for a moment: ${t} × ${w}. Then put one decimal place back.`,
      steps: [
        `${t} × ${w} = ${t * w}`,
        `One decimal place in the question, so one in the answer: ${fmtDec(t * w, 1)}`,
      ],
    };
  }
  let a = r.int(2, 15);
  if (a % 10 === 0) a += 2;
  const b = r.int(2, 9);
  return {
    expr: `${fmtDec(a, 1)} × ${fmtDec(b, 1)}`,
    answer: fmtDec(a * b, 2),
    distractors: [fmtDec(a * b, 1), fmtDec(a * b, 3), fmtDec(a * b, 0), fmtDec(a * b + b, 2)],
    hint: `Multiply ${a} × ${b} as whole numbers. The question has two decimal places in total.`,
    steps: [`${a} × ${b} = ${a * b}`, `Two decimal places in total: ${fmtDec(a * b, 2)}`],
  };
};

const BENCHMARKS: [number, number, number][] = [
  [1, 2, 50], [1, 4, 25], [3, 4, 75], [1, 5, 20], [2, 5, 40], [3, 5, 60],
  [4, 5, 80], [1, 10, 10], [3, 10, 30], [7, 10, 70], [9, 10, 90],
];

const fdp: Gen = (r, L) => {
  if (L === 1) {
    const [n, d, p] = r.pick(BENCHMARKS);
    if (r.chance(0.5)) {
      return {
        ask: 'Write as a percent',
        expr: rawFrac(n, d),
        answer: `${p}%`,
        distractors: [`${d}%`, `${n}${d}%`, `${d * 10}%`, `${100 - p}%`, `${n * 10}%`, `${p + 5}%`],
        hint: `Percent means out of 100. What do you multiply ${d} by to reach 100?`,
        steps: [
          `${d} × ${100 / d} = 100`,
          `${n} × ${100 / d} = ${p}`,
          `${rawFrac(n, d)} = ${rawFrac(p, 100)} = ${p}%`,
        ],
      };
    }
    return {
      ask: 'Write as a fraction',
      expr: `${p}%`,
      answer: fmtFrac(n, d),
      distractors: fracs([
        [1, p],
        [n, d + 1],
        [n + 1, d + 2],
        [1, d + 1],
        [n + 1, d + 1],
      ]),
      hint: `${p}% means ${rawFrac(p, 100)}. Now simplify it.`,
      steps: [`${p}% = ${rawFrac(p, 100)}`, `Divide top and bottom by ${gcd(p, 100)}: ${fmtFrac(n, d)}`],
    };
  }
  if (L === 2) {
    if (r.chance(0.5)) {
      const h = r.pick([r.int(1, 9), r.int(11, 99), r.int(11, 99), r.int(101, 250)]);
      return {
        ask: 'Write as a percent',
        expr: fmtDec(h, 2),
        answer: `${h}%`,
        distractors: [`${fmtDec(h, 1)}%`, `${fmtDec(h, 2)}%`, `${h * 10}%`, `${fmtDec(h, 3)}%`],
        hint: 'To turn a decimal into a percent, multiply by 100.',
        steps: [`${fmtDec(h, 2)} × 100 = ${h}`, `${h}%`],
      };
    }
    const p = r.pick([r.int(1, 9), r.int(11, 99), r.int(11, 99), r.pick([125, 150, 175, 210])]);
    return {
      ask: 'Write as a decimal',
      expr: `${p}%`,
      answer: fmtDec(p, 2),
      distractors: [fmtDec(p, 1), fmtDec(p, 3), fmtDec(p, 0), fmtDec(p, 4)],
      hint: 'Percent means out of 100, so divide by 100.',
      steps: [`${p} ÷ 100 = ${fmtDec(p, 2)}`],
    };
  }
  const d = r.pick([8, 20, 25, 40, 50]);
  let n: number;
  do n = r.int(1, d - 1);
  while (gcd(n, d) !== 1);
  const v = (n * 1000) / d;
  const answer = fmtDec(v, 3);
  const scale = 100 / d;
  const steps =
    d === 8 || d === 40
      ? [`${rawFrac(1, d)} = ${fmtDec(1000 / d, 3)}`, `${n} × ${fmtDec(1000 / d, 3)} = ${answer}`]
      : [`${rawFrac(n, d)} = ${rawFrac(n * scale, 100)}`, `${n * scale} hundredths = ${answer}`];
  return {
    ask: 'Write as a decimal',
    expr: rawFrac(n, d),
    answer,
    distractors: [`${n}.${d}`, fmtDec(v, 2), fmtDec(v, 4), fmtDec(v + 100, 3), fmtDec(v + 50, 3)],
    hint:
      d === 8 || d === 40
        ? `${rawFrac(1, d)} = ${fmtDec(1000 / d, 3)}. How many of those do you have?`
        : `Multiply top and bottom by ${scale} to get hundredths.`,
    steps,
  };
};

const pctOf: Gen = (r, L) => {
  if (L === 1) {
    const p = r.pick([10, 50, 25]);
    const N = p === 10 ? 10 * r.int(2, 15) : p === 50 ? 2 * r.int(4, 40) : 4 * r.int(2, 20);
    const ans = (N * p) / 100;
    return {
      expr: `${p}% of ${N}`,
      answer: String(ans),
      numeric: ans,
      distractors: strs(positive([N - p, p, ans * 2, N - ans, ans + 5, ans - 1])),
      hint:
        p === 10
          ? '10% is one tenth. Divide by 10.'
          : p === 50
            ? '50% is one half.'
            : '25% is one quarter: halve it, then halve it again.',
      steps:
        p === 25
          ? [`Half of ${N} is ${N / 2}`, `Half of ${N / 2} is ${ans}`]
          : [`${N} ÷ ${p === 10 ? 10 : 2} = ${ans}`],
    };
  }
  if (L === 2 || r.chance(0.6)) {
    const p = L === 2 ? r.pick([20, 75, 5, 30, 40, 60, 15]) : r.pick([10, 15, 20, 25, 30, 40]);
    const N = 20 * r.int(1, 10);
    const part = (N * p) / 100;
    const ten = N / 10;
    const partSteps =
      p === 75 || p === 25
        ? [`25% of ${N} = ${N / 4}`, ...(p === 75 ? [`3 × ${N / 4} = ${part}`] : [])]
        : p === 5
          ? [`10% of ${N} = ${ten}`, `Half of that is ${part}`]
          : p === 15
            ? [`10% of ${N} = ${ten}`, `5% is half of that: ${ten / 2}`, `${ten} + ${ten / 2} = ${part}`]
            : p === 10
              ? [`10% of ${N} = ${ten}`]
              : [`10% of ${N} = ${ten}`, `${p / 10} × ${ten} = ${part}`];
    if (L === 2) {
      return {
        expr: `${p}% of ${N}`,
        answer: String(part),
        numeric: part,
        distractors: strs(positive([N - p, p, N - part, part * 2, part + ten, ten])),
        hint:
          p === 75
            ? `Find 25% of ${N} first, then take three of them.`
            : `Find 10% of ${N} first, then build ${p}% from it.`,
        steps: partSteps,
      };
    }
    const ans = N - part;
    return {
      ask: 'Find the sale price',
      expr: `${p}% off ${N}`,
      answer: String(ans),
      numeric: ans,
      unit: 'coins',
      distractors: strs(positive([part, N - p, N + part, ans + 5, ans - 5])),
      hint: `Find ${p}% of ${N} first. Then take that amount off the price.`,
      steps: [...partSteps, `${N} − ${part} = ${ans}`],
    };
  }
  const p = r.pick([10, 20, 25, 40, 50, 75]);
  const N = 20 * r.int(1, 10);
  const part = (N * p) / 100;
  return {
    ask: 'What percent is it?',
    expr: `${part} out of ${N}`,
    answer: String(p),
    numeric: p,
    unit: '%',
    distractors: strs(positive([part, N - part, 100 - p, p + 10, p + 5])),
    hint: `Write it as the fraction ${rawFrac(part, N)} and simplify.`,
    steps: [`${rawFrac(part, N)} = ${fmtFrac(part, N)}`, `${fmtFrac(part, N)} = ${rawFrac(p, 100)} = ${p}%`],
  };
};

// -------------------------------------------------------------- below zero

const intAddSub: Gen = (r, L) => {
  const a = r.int(1, 12);
  const b = r.int(1, 12);
  const forms: [number, '+' | '−', number][] =
    L === 1
      ? [[-a, '+', b], [a, '−', a + r.int(1, 8)]]
      : L === 2
        ? [[-a, '−', b], [a, '+', -b], [-a, '+', b]]
        : [[a, '−', -b], [-a, '−', -b], [-a, '+', -b]];
  const [x, op, y] = r.pick(forms);
  const move = op === '+' ? y : -y;
  const ans = x + move;
  const dir = move > 0 ? 'right' : 'left';
  const steps: string[] = [];
  let hint: string;
  if (y < 0 && op === '−') {
    hint = `Subtracting a negative is the same as adding. Rewrite it as ${fmtInt(x)} + ${-y}.`;
    steps.push(`${fmtInt(x)} − (${fmtInt(y)}) = ${fmtInt(x)} + ${-y}`);
  } else if (y < 0) {
    hint = `Adding a negative is the same as subtracting. Rewrite it as ${fmtInt(x)} − ${-y}.`;
    steps.push(`${fmtInt(x)} + (${fmtInt(y)}) = ${fmtInt(x)} − ${-y}`);
  } else {
    hint = `Picture a number line. Start at ${fmtInt(x)} and move ${Math.abs(move)} to the ${dir}.`;
  }
  steps.push(`Start at ${fmtInt(x)} and move ${Math.abs(move)} to the ${dir}`, `You land on ${fmtInt(ans)}`);
  const ay = Math.abs(y);
  const ax = Math.abs(x);
  return {
    expr: `${fmtInt(x)} ${op} ${paren(y)}`,
    answer: fmtInt(ans),
    numeric: ans,
    distractors: strs([-ans, ax + ay, -(ax + ay), ax - ay, ay - ax, ans + 1, ans - 1]),
    hint,
    steps,
  };
};

const intMulDiv: Gen = (r, L) => {
  const a = r.int(2, 9);
  const b = r.int(2, 9);
  let expr: string;
  let ans: number;
  let negatives: number;
  let plain: string;
  if (L === 1) {
    const first = r.chance(0.5);
    expr = first ? `${fmtInt(-a)} × ${b}` : `${a} × ${paren(-b)}`;
    ans = -a * b;
    negatives = 1;
    plain = `${a} × ${b} = ${a * b}`;
  } else if (L === 2) {
    const v = r.int(1, 4);
    const n = a * b;
    if (v === 1) {
      expr = `${fmtInt(-a)} × ${paren(-b)}`;
      ans = a * b;
      negatives = 2;
      plain = `${a} × ${b} = ${a * b}`;
    } else {
      const [top, bottom] = v === 2 ? [-n, b] : v === 3 ? [n, -b] : [-n, -b];
      expr = `${fmtInt(top)} ÷ ${paren(bottom)}`;
      ans = top / bottom;
      negatives = v === 4 ? 2 : 1;
      plain = `${n} ÷ ${b} = ${a}`;
    }
  } else {
    const v = r.int(1, 4);
    const p = r.int(2, 5);
    const q = r.int(2, 5);
    const s = r.int(2, 5);
    if (v === 1) {
      expr = `${fmtInt(-p)} × ${q} × ${paren(-s)}`;
      ans = p * q * s;
      negatives = 2;
      plain = `${p} × ${q} × ${s} = ${p * q * s}`;
    } else if (v === 2) {
      expr = `${fmtInt(-p)} × ${paren(-q)} × ${paren(-s)}`;
      ans = -p * q * s;
      negatives = 3;
      plain = `${p} × ${q} × ${s} = ${p * q * s}`;
    } else if (v === 3) {
      expr = `(${fmtInt(-a)})^2`;
      ans = a * a;
      negatives = 2;
      plain = `${a} × ${a} = ${a * a}`;
    } else {
      const c = r.int(2, 4);
      expr = `(${fmtInt(-c)})^3`;
      ans = -c * c * c;
      negatives = 3;
      plain = `${c} × ${c} × ${c} = ${c * c * c}`;
    }
  }
  const mag = Math.abs(ans);
  return {
    expr,
    answer: fmtInt(ans),
    numeric: ans,
    distractors: strs([-ans, ans < 0 ? -(mag + b) : mag + b, ans < 0 ? mag + b : -(mag + b), a + b, -(a + b)]),
    hint:
      negatives === 1
        ? 'One negative and one positive always make a negative.'
        : 'Count the negative signs. An even number of them makes a positive, an odd number makes a negative.',
    steps: [
      `Ignore the signs first: ${plain}`,
      `${negatives} negative sign${negatives === 1 ? '' : 's'}, so the answer is ${ans < 0 ? 'negative' : 'positive'}: ${fmtInt(ans)}`,
    ],
  };
};

const exponents: Gen = (r, L) => {
  if (L === 1) {
    const n = r.int(2, 12);
    return {
      expr: `${n}^2`,
      answer: String(n * n),
      numeric: n * n,
      distractors: strs(positive([2 * n, n * (n + 1), n * (n - 1), n * n + n + 1])),
      hint: `${n}^2 means ${n} × ${n}. It does not mean ${n} × 2.`,
      steps: [`${n} × ${n} = ${n * n}`],
    };
  }
  if (L === 2) {
    const v = r.int(1, 3);
    const [base, k] = v === 1 ? [r.int(2, 5), 3] : v === 2 ? [2, r.int(3, 7)] : [10, r.int(2, 5)];
    const ans = base ** k;
    return {
      expr: `${base}^${k}`,
      answer: String(ans),
      numeric: ans,
      distractors: strs(positive([base * k, base ** (k - 1), base ** (k + 1), k ** 2 === ans ? ans + base : k ** 2])),
      hint: `The small number says how many ${base}s to multiply together.`,
      steps: [`${Array(k).fill(base).join(' × ')}`, `= ${ans}`],
    };
  }
  const v = r.int(1, 4);
  if (v === 1 || v === 2) {
    let a = r.int(2, 9);
    let b = intNot(r, 2, 9, a);
    const plus = v === 1;
    if (!plus && a < b) [a, b] = [b, a];
    const ans = plus ? a * a + b * b : a * a - b * b;
    const op = plus ? '+' : '−';
    return {
      expr: `${a}^2 ${op} ${b}^2`,
      answer: String(ans),
      numeric: ans,
      distractors: strs(positive([plus ? (a + b) ** 2 : (a - b) ** 2, plus ? 2 * a + 2 * b : 2 * a - 2 * b, ans + a, ans - b])),
      hint: `Work out each square on its own first, then ${plus ? 'add' : 'subtract'}.`,
      steps: [`${a}^2 = ${a * a}`, `${b}^2 = ${b * b}`, `${a * a} ${op} ${b * b} = ${ans}`],
    };
  }
  if (v === 3) {
    const n = r.int(4, 12);
    return {
      expr: `√${n * n}`,
      answer: String(n),
      numeric: n,
      distractors: strs(positive([(n * n) / 2, n + 1, n - 1, n * 2].filter(Number.isInteger))),
      hint: `Which number times itself makes ${n * n}?`,
      steps: [`${n} × ${n} = ${n * n}`, `So √${n * n} = ${n}`],
    };
  }
  const [p, i] = r.pick<[number, number]>([[2, 2], [2, 3], [3, 2], [2, 4]]);
  const q = r.pick([3, 5, 10].filter((x) => x !== p));
  const ans = p ** i * q * q;
  return {
    expr: `${p}^${i} × ${q}^2`,
    answer: String(ans),
    numeric: ans,
    distractors: strs(positive([p * i * q * 2, (p * q) ** 2 === ans ? ans + q : (p * q) ** 2, p ** i + q * q, ans + p * q])),
    hint: 'Work out each power on its own first, then multiply the results.',
    steps: [`${p}^${i} = ${p ** i}`, `${q}^2 = ${q * q}`, `${p ** i} × ${q * q} = ${ans}`],
  };
};

// ------------------------------------------------------------------ algebra

const ratio: Gen = (r, L) => {
  if (L === 1) {
    let a: number;
    let b: number;
    do {
      a = r.int(1, 7);
      b = r.int(1, 7);
    } while (a === b || gcd(a, b) !== 1);
    const k = r.int(2, 6);
    return {
      ask: 'Write in simplest form',
      expr: `${a * k} : ${b * k}`,
      answer: `${a} : ${b}`,
      distractors: [`${b} : ${a}`, `${a} : ${b + 1}`, `${a + 1} : ${b}`, `${a + 1} : ${b + 1}`],
      hint: `Divide both numbers by the same thing. What goes into both ${a * k} and ${b * k}?`,
      steps: [`Both divide by ${k}`, `${a * k} ÷ ${k} = ${a} and ${b * k} ÷ ${k} = ${b}`, `${a} : ${b}`],
    };
  }
  if (L === 2 && r.chance(0.5)) {
    const n1 = r.int(2, 6);
    const unit = r.int(2, 9);
    const n2 = intNot(r, 2, 9, n1);
    const ans = n2 * unit;
    return {
      ask: `${n1} notebooks cost ${n1 * unit} coins.`,
      expr: `${n2} notebooks = ?`,
      answer: String(ans),
      numeric: ans,
      unit: 'coins',
      distractors: strs(positive([n1 * unit + (n2 - n1), unit, n1 * unit + n2, ans + unit, ans - unit])),
      hint: 'Find the price of one notebook first.',
      steps: [`One notebook: ${n1 * unit} ÷ ${n1} = ${unit} coins`, `${n2} × ${unit} = ${ans} coins`],
    };
  }
  if (L === 2) {
    const h = r.int(2, 5);
    const v = r.pick([12, 15, 40, 50, 60, 70, 80, 90]);
    return {
      ask: `A train travels ${v * h} km in ${h} hours.`,
      expr: 'Speed = ?',
      answer: String(v),
      numeric: v,
      unit: 'km per hour',
      distractors: strs(positive([v * h, v * h - h, v + h, v - 10, v + 10])),
      hint: `Speed is the distance covered in one hour. Share ${v * h} km equally between ${h} hours.`,
      steps: [`${v * h} ÷ ${h} = ${v}`, `${v} km per hour`],
    };
  }
  let a: number;
  let b: number;
  do {
    b = r.int(2, 9);
    a = r.int(1, b + 3);
  } while (a === b || gcd(a, b) !== 1);
  const k = r.int(2, 6);
  return {
    ask: 'Solve for x',
    expr: `${rawFrac('x', b * k)} = ${rawFrac(a, b)}`,
    answer: String(a * k),
    numeric: a * k,
    distractors: strs(positive([a + (b * k - b), b * k - a, a * k + k, k, a * k - 1])),
    hint: `What was ${b} multiplied by to make ${b * k}? Do the same to the top.`,
    steps: [`${b} × ${k} = ${b * k}`, `${a} × ${k} = ${a * k}`, `x = ${a * k}`],
  };
};

const expr: Gen = (r, L) => {
  const a = r.int(2, 9);
  const c = r.int(1, 9);
  if (L === 1) {
    const x = r.int(2, 9);
    const plus = r.chance(0.6) || a * x <= c;
    const ans = plus ? a * x + c : a * x - c;
    const op = plus ? '+' : '−';
    const glued = a * 10 + x;
    return {
      ask: `When x = ${x}`,
      expr: `${a}x ${op} ${c}`,
      answer: String(ans),
      numeric: ans,
      distractors: strs(positive([plus ? glued + c : glued - c, a + x + c, a * x, plus ? a * (x + c) : a * (x - c)])),
      hint: `${a}x means ${a} × x. Swap the x for ${x} first.`,
      steps: [`${a} × ${x} = ${a * x}`, `${a * x} ${op} ${c} = ${ans}`],
    };
  }
  if (L === 2) {
    const v = r.int(1, 3);
    if (v === 1) {
      const x = r.int(3, 9);
      const k = r.int(1, x - 1);
      const ans = x * x - k * x;
      return {
        ask: `When x = ${x}`,
        expr: `x^2 − ${coef(k)}`,
        answer: String(ans),
        numeric: ans,
        distractors: strs(positive([x * x + k * x, x * x - k, 2 * x + k * x, (x - k) ** 2, ans + x])),
        hint: `Work out x^2 and ${coef(k)} separately, then subtract.`,
        steps: [`x^2 = ${x} × ${x} = ${x * x}`, `${coef(k)} = ${k * x}`, `${x * x} − ${k * x} = ${ans}`],
      };
    }
    if (v === 2) {
      const x = r.int(2, 9);
      const ans = a * (x + c);
      return {
        ask: `When x = ${x}`,
        expr: `${a}(x + ${c})`,
        answer: String(ans),
        numeric: ans,
        distractors: strs(positive([a * x + c, a + x + c, a * 10 + x + c, ans + a])),
        hint: `Brackets first: work out x + ${c}, then multiply by ${a}.`,
        steps: [`${x} + ${c} = ${x + c}`, `${a} × ${x + c} = ${ans}`],
      };
    }
    const k = r.int(2, 5);
    const q = r.int(2, 9);
    const add = r.int(1, k * q - 1);
    const x = k * q - add;
    return {
      ask: `When x = ${x}`,
      expr: `(x + ${add}) ÷ ${k}`,
      answer: String(q),
      numeric: q,
      distractors: strs(positive([x + add, q + 1, q - 1, x + add - k, q + k])),
      hint: `Brackets first: work out x + ${add}, then divide by ${k}.`,
      steps: [`${x} + ${add} = ${x + add}`, `${x + add} ÷ ${k} = ${q}`],
    };
  }
  const v = r.int(1, 3);
  if (v === 1) {
    const b = r.int(2, 7);
    const p = r.int(3, 9);
    const q = r.int(1, p - 1);
    return {
      ask: 'Simplify',
      expr: `${a}x + ${p} + ${b}x − ${q}`,
      answer: `${a + b}x + ${p - q}`,
      distractors: [`${a + b}x + ${p + q}`, `${a + b + p - q}x`, `${a * b}x + ${p - q}`, `${a + b}x − ${p - q}`],
      hint: 'Collect the x terms together and the plain numbers together.',
      steps: [`x terms: ${a}x + ${b}x = ${a + b}x`, `Numbers: ${p} − ${q} = ${p - q}`, `${a + b}x + ${p - q}`],
    };
  }
  const x = -r.int(1, 6);
  if (v === 2) {
    const ans = a * x + c;
    return {
      ask: `When x = ${fmtInt(x)}`,
      expr: `${a}x + ${c}`,
      answer: fmtInt(ans),
      numeric: ans,
      distractors: strs([a * -x + c, -(a * -x + c), a + x + c, a * x - c, ans + 1]),
      hint: `${a} × (${fmtInt(x)}) is negative. Work that out first, then add ${c}.`,
      steps: [`${a} × (${fmtInt(x)}) = ${fmtInt(a * x)}`, `${fmtInt(a * x)} + ${c} = ${fmtInt(ans)}`],
    };
  }
  const ans = x * x + c;
  return {
    ask: `When x = ${fmtInt(x)}`,
    expr: `x^2 + ${c}`,
    answer: fmtInt(ans),
    numeric: ans,
    distractors: strs([-(x * x) + c, 2 * x + c, x * x - c, x + c, ans + 2]),
    hint: `A negative times a negative is positive, so (${fmtInt(x)})^2 is positive.`,
    steps: [`(${fmtInt(x)}) × (${fmtInt(x)}) = ${x * x}`, `${x * x} + ${c} = ${ans}`],
  };
};

const eq1: Gen = (r, L) => {
  let e: string;
  let x: number;
  let wrong: number[];
  let hint: string;
  let steps: string[];
  const v = r.int(1, 3);
  if (L === 1) {
    if (v === 1) {
      x = r.int(2, 15);
      const a = r.int(2, 12);
      e = `x + ${a} = ${x + a}`;
      wrong = [x + 2 * a, a, x + 1];
      hint = `Undo the + ${a}: subtract ${a} from both sides.`;
      steps = [`x = ${x + a} − ${a}`, `x = ${x}`];
    } else if (v === 2) {
      const a = r.int(2, 12);
      x = a + r.int(1, 12);
      e = `x − ${a} = ${x - a}`;
      wrong = [x - 2 * a, x - a, x + 1];
      hint = `Undo the − ${a}: add ${a} to both sides.`;
      steps = [`x = ${x - a} + ${a}`, `x = ${x}`];
    } else {
      const a = r.int(2, 9);
      x = r.int(2, 12);
      e = `${a}x = ${a * x}`;
      wrong = [a * x - a, a * x + a, x + 1];
      hint = `${a}x means ${a} × x. Undo it: divide both sides by ${a}.`;
      steps = [`x = ${a * x} ÷ ${a}`, `x = ${x}`];
    }
  } else if (L === 2) {
    if (v === 1) {
      const a = r.int(2, 9);
      const b = r.int(2, 12);
      x = a * b;
      e = `${rawFrac('x', a)} = ${b}`;
      wrong = [a + b, b, x + a, x - a];
      hint = `x is being divided by ${a}. Undo it: multiply both sides by ${a}.`;
      steps = [`x = ${b} × ${a}`, `x = ${x}`];
    } else if (v === 2) {
      const a = r.int(8, 30);
      x = r.int(1, a - 1);
      e = `${a} − x = ${a - x}`;
      wrong = [a + (a - x), a - x, x + 1];
      hint = `What do you take away from ${a} to leave ${a - x}?`;
      steps = [`x = ${a} − ${a - x}`, `x = ${x}`];
    } else {
      const a = r.int(10, 60);
      x = r.int(10, 60);
      e = `${a} + x = ${a + x}`;
      wrong = [a + x + a, x + 10, x - 10, x + 1];
      hint = `Undo the ${a} +: subtract ${a} from both sides.`;
      steps = [`x = ${a + x} − ${a}`, `x = ${x}`];
    }
  } else if (v === 1) {
    const a = r.int(5, 15);
    x = -r.int(1, a - 1);
    e = `x + ${a} = ${a + x}`;
    wrong = [-x, a + x + a, x - 1, x + 1];
    hint = `Subtract ${a} from both sides. The answer will drop below zero.`;
    steps = [`x = ${a + x} − ${a}`, `x = ${fmtInt(x)}`];
  } else if (v === 2) {
    const a = r.int(2, 9);
    x = r.pick([-1, 1]) * r.int(2, 9);
    e = `${fmtInt(-a)}x = ${fmtInt(-a * x)}`;
    wrong = [-x, -a * x + a, x + 1, x - 1];
    hint = `Divide both sides by ${fmtInt(-a)}. Watch the signs.`;
    steps = [`x = ${fmtInt(-a * x)} ÷ (${fmtInt(-a)})`, `x = ${fmtInt(x)}`];
  } else {
    const a = r.int(2, 9);
    const b = r.int(2, 9);
    x = -a * b;
    e = `${rawFrac('x', a)} = ${fmtInt(-b)}`;
    wrong = [-x, -b, -(a + b), x + a];
    hint = `Multiply both sides by ${a}. A negative times a positive is negative.`;
    steps = [`x = ${fmtInt(-b)} × ${a}`, `x = ${fmtInt(x)}`];
  }
  return {
    ask: 'Solve for x',
    expr: e,
    answer: fmtInt(x),
    numeric: x,
    distractors: strs(x < 0 ? wrong : positive(wrong)),
    hint,
    steps,
  };
};

const eq2: Gen = (r, L) => {
  const a = r.int(2, 5);
  const x = r.int(2, 9);
  const b = r.int(1, 9);
  let e: string;
  let ans = x;
  let wrong: number[];
  let hint: string;
  let steps: string[];
  const v = r.int(1, 2);
  if (L === 1) {
    const c = a * x + b;
    e = `${a}x + ${b} = ${c}`;
    wrong = [Math.round((c + b) / a), c - b, Math.round(c / a)];
    hint = `Undo things in reverse order: first the + ${b}, then the × ${a}.`;
    steps = [`Subtract ${b}: ${a}x = ${c - b}`, `Divide by ${a}: x = ${x}`];
  } else if (L === 2 && v === 1) {
    const b = r.int(1, Math.min(9, a * x - 1));
    const c = a * x - b;
    e = `${a}x − ${b} = ${c}`;
    wrong = [Math.round((c - b) / a), c + b, Math.round(c / a)];
    hint = `Undo things in reverse order: first the − ${b}, then the × ${a}.`;
    steps = [`Add ${b}: ${a}x = ${c + b}`, `Divide by ${a}: x = ${x}`];
  } else if (L === 2) {
    ans = a * x;
    const c = x + b;
    e = `${rawFrac('x', a)} + ${b} = ${c}`;
    wrong = [a * c, x, a * (c + b), c - b + a];
    hint = `First undo the + ${b}. Then undo the ÷ ${a}.`;
    steps = [`Subtract ${b}: ${rawFrac('x', a)} = ${x}`, `Multiply by ${a}: x = ${ans}`];
  } else if (v === 1) {
    const c = a * (x + b);
    e = `${a}(x + ${b}) = ${c}`;
    wrong = [Math.round((c - b) / a), c / a, c - a - b];
    hint = `The whole bracket is multiplied by ${a}. Divide both sides by ${a} first.`;
    steps = [`Divide by ${a}: x + ${b} = ${c / a}`, `Subtract ${b}: x = ${x}`];
  } else {
    const small = r.int(1, 4);
    const big = small + r.int(1, 4);
    const d = (big - small) * x + b;
    e = `${coef(big)} + ${b} = ${coef(small)} + ${d}`;
    wrong = [d - b, Math.round((d + b) / (big + small)), Math.round(d / big)];
    hint = `Get the x terms on one side: subtract ${coef(small)} from both sides.`;
    steps = [
      `Subtract ${coef(small)}: ${coef(big - small)} + ${b} = ${d}`,
      `Subtract ${b}: ${coef(big - small)} = ${d - b}`,
      ...(big - small === 1 ? [] : [`Divide by ${big - small}: x = ${x}`]),
    ];
  }
  return {
    ask: 'Solve for x',
    expr: e,
    answer: String(ans),
    numeric: ans,
    distractors: strs(positive([...wrong, ans + 1, ans - 1])),
    hint,
    steps,
  };
};

// ------------------------------------------------------------- shapes and data

const geometry: Gen = (r, L) => {
  const v = r.chance(0.5);
  if (L === 1) {
    const w = r.int(3, 12);
    const h = intNot(r, 2, 9, w);
    const fig = { type: 'rect' as const, a: `${w} cm`, b: `${h} cm` };
    if (v) {
      return {
        expr: 'Area = ?',
        fig,
        answer: String(w * h),
        numeric: w * h,
        unit: 'cm²',
        distractors: strs([2 * (w + h), w + h, w * h + w, w * h - h]),
        hint: 'Area is the space inside: width × height.',
        steps: [`${w} × ${h} = ${w * h}`, `${w * h} cm²`],
      };
    }
    return {
      expr: 'Perimeter = ?',
      fig,
      answer: String(2 * (w + h)),
      numeric: 2 * (w + h),
      unit: 'cm',
      distractors: strs([w * h, w + h, 2 * w + h, w + 2 * h]),
      hint: 'Perimeter is the distance all the way around. Count all four sides.',
      steps: [`${w} + ${h} + ${w} + ${h}`, `= ${2 * (w + h)} cm`],
    };
  }
  if (L === 2 && v) {
    const b = r.int(4, 14);
    let h = r.int(3, 10);
    if ((b * h) % 2) h += 1;
    const ans = (b * h) / 2;
    return {
      expr: 'Area = ?',
      fig: { type: 'tri', a: `${b} cm`, b: `${h} cm` },
      answer: String(ans),
      numeric: ans,
      unit: 'cm²',
      distractors: strs([b * h, b + h, ans + b, ans - 1]),
      hint: 'A triangle is half of the rectangle around it: base × height, then halve.',
      steps: [`${b} × ${h} = ${b * h}`, `${b * h} ÷ 2 = ${ans}`, `${ans} cm²`],
    };
  }
  if (L === 2) {
    const w = r.int(3, 12);
    const h = r.int(2, 9);
    return {
      ask: 'Find the missing side',
      expr: `Area = ${w * h} cm²`,
      fig: { type: 'rect', a: '? cm', b: `${h} cm` },
      answer: String(w),
      numeric: w,
      unit: 'cm',
      distractors: strs(positive([w * h - h, w * h * h, w + 1, w - 1, w + h])),
      hint: `Width × ${h} = ${w * h}. Undo the multiplication.`,
      steps: [`${w * h} ÷ ${h} = ${w}`, `${w} cm`],
    };
  }
  if (v) {
    const l = r.int(2, 9);
    const w = r.int(2, 6);
    const h = r.int(2, 5);
    return {
      ask: 'Volume of a box',
      expr: `${l} cm × ${w} cm × ${h} cm`,
      answer: String(l * w * h),
      numeric: l * w * h,
      unit: 'cm³',
      distractors: strs([l + w + h, 2 * (l * w + l * h + w * h), l * w + h, l * w * h + l * w]),
      hint: 'Multiply two of the sides first, then multiply by the third.',
      steps: [`${l} × ${w} = ${l * w}`, `${l * w} × ${h} = ${l * w * h}`, `${l * w * h} cm³`],
    };
  }
  const s = r.int(3, 12);
  return {
    ask: `A square has a perimeter of ${4 * s} cm.`,
    expr: 'Area = ?',
    answer: String(s * s),
    numeric: s * s,
    unit: 'cm²',
    distractors: strs([4 * s, 2 * s, (2 * s) ** 2, s * s + s].filter((x) => x !== s * s)),
    hint: 'A square has four equal sides. Find one side first.',
    steps: [`One side: ${4 * s} ÷ 4 = ${s} cm`, `${s} × ${s} = ${s * s}`, `${s * s} cm²`],
  };
};

const mean: Gen = (r, L) => {
  if (L === 1 || L === 3) {
    const count = L === 1 ? r.int(3, 4) : 4;
    for (;;) {
      const m = r.int(4, 12);
      const xs: number[] = [];
      for (let i = 0; i < count - 1; i++) xs.push(Math.max(1, m + r.int(-4, 4)));
      const last = m * count - xs.reduce((s, x) => s + x, 0);
      if (last < 1 || last > 25) continue;
      const sumRest = xs.reduce((s, x) => s + x, 0);
      if (L === 3) {
        if (last === m) continue;
        return {
          ask: `The mean of these ${count} numbers is ${m}.`,
          expr: `${xs.join(', ')}, ?`,
          answer: String(last),
          numeric: last,
          distractors: strs(positive([m, Math.round(sumRest / (count - 1)), last + 1, last - 1, m * count - sumRest + count])),
          hint: `If the mean is ${m}, all ${count} numbers must add up to ${count} × ${m}.`,
          steps: [
            `Total needed: ${count} × ${m} = ${m * count}`,
            `${xs.join(' + ')} = ${sumRest}`,
            `${m * count} − ${sumRest} = ${last}`,
          ],
        };
      }
      const all = r.shuffle([...xs, last]);
      const sum = m * count;
      return {
        ask: 'Find the mean',
        expr: all.join(', '),
        answer: String(m),
        numeric: m,
        distractors: strs(positive([sum, Math.max(...all), m + 1, m - 1, Math.min(...all)])),
        hint: `Add them all up, then divide by how many there are (${count}).`,
        steps: [`${all.join(' + ')} = ${sum}`, `${sum} ÷ ${count} = ${m}`],
      };
    }
  }
  const pool = r.shuffle(Array.from({ length: 20 }, (_, i) => i + 1)).slice(0, 5);
  const sorted = pool.slice().sort((p, q) => p - q);
  if (r.chance(0.5)) {
    return {
      ask: 'Find the median',
      expr: pool.join(', '),
      answer: String(sorted[2]),
      numeric: sorted[2],
      distractors: strs([pool[2], sorted[1], sorted[3], sorted[4], sorted[0]]),
      hint: 'Put the numbers in order first. The median is the one in the middle.',
      steps: [`In order: ${sorted.join(', ')}`, `The middle one is ${sorted[2]}`],
    };
  }
  const range = sorted[4] - sorted[0];
  return {
    ask: 'Find the range',
    expr: pool.join(', '),
    answer: String(range),
    numeric: range,
    distractors: strs(positive([sorted[4], sorted[2], sorted[4] + sorted[0], Math.abs(pool[4] - pool[0]), range + 1])),
    hint: 'The range is the gap between the biggest and the smallest number.',
    steps: [`Biggest: ${sorted[4]}. Smallest: ${sorted[0]}`, `${sorted[4]} − ${sorted[0]} = ${range}`],
  };
};

// ----------------------------------------------------------------- high school

const COLOURS = ['red', 'blue', 'green'];

const prob: Gen = (r, L) => {
  if (L === 1) {
    const a = r.int(2, 6);
    const b = intNot(r, 2, 7, a);
    const which = r.int(0, 1);
    const want = [a, b][which];
    const n = a + b;
    return {
      ask: `A bag has ${a} red and ${b} blue marbles. One is picked at random`,
      expr: `P(${COLOURS[which]}) = ?`,
      answer: fmtFrac(want, n),
      distractors: [fmtFrac(want, n - want), fmtFrac(n - want, n), fmtFrac(1, n), fmtFrac(1, 2), fmtFrac(1, 3)],
      hint: 'Count the marbles you want, then count all the marbles in the bag.',
      steps: [`${want} ${COLOURS[which]} out of ${n} marbles`, `P(${COLOURS[which]}) = ${fmtFrac(want, n)}`],
    };
  }
  if (L === 2) {
    const counts = [r.int(1, 5), r.int(1, 5), r.int(2, 5)];
    const which = r.int(0, 2);
    const x = counts[which];
    const n = counts[0] + counts[1] + counts[2];
    return {
      ask: `A bag has ${counts[0]} red, ${counts[1]} blue and ${counts[2]} green marbles. One is picked at random`,
      expr: `P(not ${COLOURS[which]}) = ?`,
      answer: fmtFrac(n - x, n),
      distractors: [fmtFrac(x, n), fmtFrac(n - x - 1, n), fmtFrac(1, 3), fmtFrac(2, 3), fmtFrac(1, n), fmtFrac(1, 2), fmtFrac(3, 4), fmtFrac(1, 4)].filter((t) => t !== '0'),
      hint: `Count every marble that is not ${COLOURS[which]}, then divide by the total.`,
      steps: [`${n} marbles in all, ${x} ${COLOURS[which]}`, `${n} − ${x} = ${n - x} are not ${COLOURS[which]}`, `P(not ${COLOURS[which]}) = ${fmtFrac(n - x, n)}`],
    };
  }
  const a = r.int(2, 5);
  const b = intNot(r, 2, 5, a);
  const which = r.int(0, 1);
  const x = [a, b][which];
  const n = a + b;
  return {
    ask: `A bag has ${a} red and ${b} blue marbles. One is picked, put back, then another is picked`,
    expr: `P(both ${COLOURS[which]}) = ?`,
    answer: fmtFrac(x * x, n * n),
    distractors: [fmtFrac(x, n), fmtFrac(x * (x - 1), n * (n - 1)), fmtFrac(x, n * n), fmtFrac(2 * x, n * n), fmtFrac(1, 2)],
    hint: 'The marble goes back, so both picks have the same chance. Multiply the two chances.',
    steps: [`Each pick: P(${COLOURS[which]}) = ${fmtFrac(x, n)}`, `${fmtFrac(x, n)} × ${fmtFrac(x, n)} = ${fmtFrac(x * x, n * n)}`],
  };
};

const eq3: Gen = (r, L) => {
  const a = r.int(2, 5);
  let e: string;
  let ans: number;
  let wrong: number[];
  let hint: string;
  let steps: string[];
  if (L === 1) {
    const x = r.int(1, 9);
    const b = r.int(1, 6);
    const c = r.int(1, 9);
    const d = a * (x + b) + c;
    ans = x;
    e = `${a}(x + ${b}) + ${c} = ${d}`;
    wrong = [x + b, a * x, Math.round((d - c - b) / a)];
    hint = `Undo the + ${c} first, then divide by ${a}, then deal with what is left in the bracket.`;
    steps = [`Subtract ${c}: ${a}(x + ${b}) = ${d - c}`, `Divide by ${a}: x + ${b} = ${x + b}`, `Subtract ${b}: x = ${x}`];
  } else if (L === 2) {
    const small = r.int(1, 4);
    const big = small + r.int(2, 4);
    const x = r.int(2, 9);
    const b = r.int(1, Math.min(12, (big - small) * x - 1));
    const d = (big - small) * x - b;
    ans = x;
    e = `${big}x − ${b} = ${coef(small)} + ${d}`;
    wrong = [d + b, Math.round((d + b) / (big + small)), Math.round(d / (big - small))];
    hint = 'Collect the x terms on the left and the plain numbers on the right.';
    steps = [
      `Subtract ${coef(small)}: ${coef(big - small)} − ${b} = ${d}`,
      `Add ${b}: ${coef(big - small)} = ${d + b}`,
      `Divide by ${big - small}: x = ${x}`,
    ];
  } else {
    const c = r.int(1, a - 1);
    const b = r.int(1, 6);
    let x = 0;
    let d = 0;
    while (d === 0) {
      x = intNot(r, -6, 9, 0);
      d = (a - c) * x + a * b;
    }
    ans = x;
    const rhs = `${coef(c)} ${d > 0 ? '+' : '−'} ${Math.abs(d)}`;
    e = `${a}(x + ${b}) = ${rhs}`;
    wrong = [-x, d - b, x + b];
    hint = `Expand the bracket first: multiply both x and ${b} by ${a}.`;
    steps = [
      `Expand: ${a}x + ${a * b} = ${rhs}`,
      `Subtract ${coef(c)}: ${coef(a - c)} + ${a * b} = ${fmtInt(d)}`,
      `Subtract ${a * b}: ${coef(a - c)} = ${fmtInt(d - a * b)}`,
      ...(a - c === 1 ? [] : [`Divide by ${a - c}: x = ${fmtInt(x)}`]),
    ];
  }
  return {
    ask: 'Solve for x',
    expr: e,
    answer: fmtInt(ans),
    numeric: ans,
    distractors: strs(L === 3 ? wrong : positive(wrong)),
    hint,
    steps,
  };
};

const TRIPLES: [number, number, number][] = [[3, 4, 5], [5, 12, 13], [8, 15, 17]];
const BIG_TRIPLES: [number, number, number][] = [[7, 24, 25], [20, 21, 29], [9, 40, 41], [12, 35, 37]];

const pythag: Gen = (r, L) => {
  const [p, q, h] = r.pick(L === 3 ? BIG_TRIPLES : TRIPLES);
  const k = L === 3 ? r.int(1, 2) : r.int(1, 3);
  let a = p * k;
  let b = q * k;
  const c = h * k;
  if (r.chance(0.5)) [a, b] = [b, a];
  const findLeg = L === 2 || (L === 3 && r.chance(0.5));
  if (!findLeg) {
    return {
      ask: 'Right triangle with hypotenuse c',
      expr: `a = ${a}, b = ${b}, c = ?`,
      answer: String(c),
      numeric: c,
      distractors: strs([a + b, a * a + b * b, Math.round(Math.sqrt(Math.abs(a * a - b * b)))]),
      hint: 'Square both short sides, add them, then take the square root.',
      steps: [`${a}^2 + ${b}^2 = ${a * a} + ${b * b} = ${a * a + b * b}`, `c = √${c * c} = ${c}`],
    };
  }
  return {
    ask: 'Right triangle with hypotenuse c',
    expr: `a = ?, b = ${b}, c = ${c}`,
    answer: String(a),
    numeric: a,
    distractors: strs([c - b, Math.round(Math.sqrt(c * c + b * b)), c + b]),
    hint: 'The hypotenuse is the longest side. Square it, subtract the other side squared, then take the square root.',
    steps: [`${c}^2 − ${b}^2 = ${c * c} − ${b * b} = ${c * c - b * b}`, `a = √${a * a} = ${a}`],
  };
};

const linear: Gen = (r, L) => {
  if (L === 1) {
    const m = intNot(r, -5, 6, 0);
    let c = intNot(r, -9, 9, 0);
    while (c === m || c === -m) c = intNot(r, -9, 9, 0);
    const mx = m === 1 ? 'x' : m === -1 ? '−x' : `${fmtInt(m)}x`;
    const line = `y = ${mx} ${c > 0 ? '+' : '−'} ${Math.abs(c)}`;
    const slope = r.chance(0.5);
    const ans = slope ? m : c;
    return {
      ask: slope ? 'What is the slope of this line?' : 'Where does this line cross the y-axis?',
      expr: line,
      answer: fmtInt(ans),
      numeric: ans,
      distractors: strs([slope ? c : m, -ans]),
      hint: slope
        ? 'In y = mx + c, the slope is the number multiplied by x.'
        : 'Put x = 0 into the equation and see what y is.',
      steps: slope
        ? ['The line has the form y = mx + c', `The number multiplying x is ${fmtInt(m)}, so the slope is ${fmtInt(m)}`]
        : [`When x = 0, y = ${fmtInt(c)}`, `The line crosses the y-axis at ${fmtInt(c)}`],
    };
  }
  const x1 = r.int(-3, 4);
  const y1 = r.int(-5, 6);
  const point = (x: number, y: number) => `(${fmtInt(x)}, ${fmtInt(y)})`;
  if (L === 2) {
    const m = intNot(r, -4, 5, 0);
    const dx = r.int(1, 4);
    const dy = m * dx;
    return {
      ask: 'Find the slope of the line through',
      expr: `${point(x1, y1)} and ${point(x1 + dx, y1 + dy)}`,
      answer: fmtInt(m),
      numeric: m,
      distractors: [fmtInt(-m), fmtFrac(dx, dy), fmtInt(dy)],
      hint: 'Slope is the change in y divided by the change in x.',
      steps: [
        `Change in y: ${fmtInt(y1 + dy)} − ${paren(y1)} = ${fmtInt(dy)}`,
        `Change in x: ${fmtInt(x1 + dx)} − ${paren(x1)} = ${dx}`,
        `${fmtInt(dy)} ÷ ${dx} = ${fmtInt(m)}`,
      ],
    };
  }
  let dx = 2;
  let dy = 1;
  do {
    dx = r.int(2, 5);
    dy = intNot(r, -7, 7, 0);
  } while (gcd(dx, dy) !== 1);
  const k = r.int(1, 2);
  return {
    ask: 'Find the slope of the line through',
    expr: `${point(x1, y1)} and ${point(x1 + k * dx, y1 + k * dy)}`,
    answer: fmtFrac(dy, dx),
    distractors: [fmtFrac(dx, dy), fmtFrac(-dy, dx), fmtInt(k * dy), fmtFrac(dy, dx + 1)],
    hint: 'Slope is the change in y divided by the change in x. Simplify the fraction.',
    steps: [
      `Change in y: ${fmtInt(y1 + k * dy)} − ${paren(y1)} = ${fmtInt(k * dy)}`,
      `Change in x: ${fmtInt(x1 + k * dx)} − ${paren(x1)} = ${k * dx}`,
      `Slope = ${fmtFrac(dy, dx)}`,
    ],
  };
};

const simul: Gen = (r, L) => {
  const findX = r.chance(0.5);
  let x = r.int(1, 9);
  let y = r.int(1, 9);
  let e: string;
  let hint: string;
  let steps: string[];
  let extra: number;
  if (L === 1) {
    if (x <= y) [x, y] = [y + 1, x];
    e = `x + y = ${x + y}, x − y = ${x - y}`;
    extra = x + y;
    hint = 'Add the two equations together. The y terms cancel out.';
    steps = [`Add them: 2x = ${2 * x}`, `x = ${x}`, `Then y = ${x + y} − ${x} = ${y}`];
  } else if (L === 2) {
    const a = r.int(2, 4);
    e = `${a}x + y = ${a * x + y}, x + y = ${x + y}`;
    extra = x + y;
    hint = 'Subtract the second equation from the first. The y terms cancel out.';
    steps = [
      `Subtract: ${coef(a - 1)} = ${(a - 1) * x}`,
      ...(a === 2 ? [] : [`x = ${x}`]),
      `Then y = ${x + y} − ${x} = ${y}`,
    ];
  } else {
    const a = r.int(1, 4);
    const c = r.int(1, 4);
    const b = r.int(2, 4);
    e = `${coef(a)} + ${b}y = ${a * x + b * y}, ${coef(c)} − ${b}y = ${fmtInt(c * x - b * y)}`;
    extra = a + c;
    hint = 'Add the two equations together. The y terms cancel out.';
    steps = [
      `Add them: ${coef(a + c)} = ${fmtInt((a + c) * x)}`,
      `x = ${x}`,
      `Put x back in: ${a * x} + ${b}y = ${a * x + b * y}, so y = ${y}`,
    ];
  }
  const ans = findX ? x : y;
  return {
    ask: findX ? 'Find x' : 'Find y',
    expr: e,
    answer: String(ans),
    numeric: ans,
    distractors: strs(positive([findX ? y : x, extra, x + y])),
    hint,
    steps,
  };
};

const quad: Gen = (r, L) => {
  if (L === 1) {
    const n = r.int(2, 12);
    const v = r.int(1, 3);
    const k = r.int(2, 4);
    const e = v === 1 ? `x^2 = ${n * n}` : v === 2 ? `x^2 − ${n * n} = 0` : `${k}x^2 = ${k * n * n}`;
    return {
      ask: 'Find the positive solution',
      expr: e,
      answer: String(n),
      numeric: n,
      distractors: strs([Math.round((n * n) / 2), n * n, 2 * n]),
      hint: 'Get x^2 on its own, then ask which number multiplied by itself gives that value.',
      steps: [
        ...(v === 2 ? [`Add ${n * n}: x^2 = ${n * n}`] : v === 3 ? [`Divide by ${k}: x^2 = ${n * n}`] : []),
        `√${n * n} = ${n}`,
        `The positive solution is x = ${n}`,
      ],
    };
  }
  let r1 = intNot(r, -9, 9, 0);
  let r2 = intNot(r, -9, 9, 0);
  while (r2 === r1 || r2 === -r1) r2 = intNot(r, -9, 9, 0);
  if (r1 < r2) [r1, r2] = [r2, r1];
  const factor = (root: number) => (root > 0 ? `(x − ${root})` : `(x + ${-root})`);
  const larger = r.chance(0.5);
  const ans = larger ? r1 : r2;
  const other = larger ? r2 : r1;
  const b = -(r1 + r2);
  const c = r1 * r2;
  const e =
    L === 2
      ? `${factor(r1)}${factor(r2)} = 0`
      : `x^2 ${b > 0 ? '+' : '−'} ${Math.abs(b) === 1 ? '' : Math.abs(b)}x ${c > 0 ? '+' : '−'} ${Math.abs(c)} = 0`;
  const close = `The ${larger ? 'larger' : 'smaller'} one is ${fmtInt(ans)}`;
  return {
    ask: larger ? 'Find the larger solution' : 'Find the smaller solution',
    expr: e,
    answer: fmtInt(ans),
    numeric: ans,
    distractors: strs([other, -ans, -other]),
    hint:
      L === 2
        ? 'A product is zero when one of its brackets is zero. Solve each bracket.'
        : `Look for two numbers that multiply to ${fmtInt(c)} and add to ${fmtInt(b)}, then write it as two brackets.`,
    steps:
      L === 2
        ? [`x = ${fmtInt(r1)} or x = ${fmtInt(r2)}`, close]
        : [`Factorise: ${factor(r1)}${factor(r2)} = 0`, `x = ${fmtInt(r1)} or x = ${fmtInt(r2)}`, close],
  };
};

export const GENERATORS: Record<MathsSkillId, Gen> = {
  mult,
  div,
  'order-ops': orderOps,
  'frac-equiv': fracEquiv,
  'frac-compare': fracCompare,
  'frac-addsub': fracAddSub,
  'frac-mul': fracMul,
  'dec-addsub': decAddSub,
  'dec-mul': decMul,
  fdp,
  'pct-of': pctOf,
  'int-addsub': intAddSub,
  'int-muldiv': intMulDiv,
  exponents,
  ratio,
  expr,
  eq1,
  eq2,
  geometry,
  mean,
  prob,
  eq3,
  pythag,
  linear,
  simul,
  quad,
};
