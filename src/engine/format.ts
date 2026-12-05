/** Display helpers. All arithmetic stays in integers so decimals never pick up float error. */

export const MINUS = '−';

export function gcd(a: number, b: number): number {
  a = Math.abs(a);
  b = Math.abs(b);
  while (b) [a, b] = [b, a % b];
  return a;
}

export const lcm = (a: number, b: number) => (a / gcd(a, b)) * b;

export const fmtInt = (n: number) => (n < 0 ? MINUS + Math.abs(n) : String(n));

/** A negative number wrapped in brackets, for use after an operator: `5 − (−3)`. */
export const paren = (n: number) => (n < 0 ? `(${fmtInt(n)})` : String(n));

/** Format the decimal `v / 10^places`, trimming trailing zeros. */
export function fmtDec(v: number, places: number): string {
  if (places <= 0) return fmtInt(v * 10 ** -places);
  const neg = v < 0;
  const digits = String(Math.abs(v)).padStart(places + 1, '0');
  const whole = digits.slice(0, digits.length - places);
  const frac = digits.slice(digits.length - places).replace(/0+$/, '');
  return (neg ? MINUS : '') + whole + (frac ? '.' + frac : '');
}

/** Fraction exactly as given, no simplifying. */
export const rawFrac = (n: number | string, d: number | string) => `{${n}/${d}}`;

/** Fraction in lowest terms; whole values print as integers. */
export function fmtFrac(n: number, d: number): string {
  if (d < 0) {
    n = -n;
    d = -d;
  }
  const g = gcd(n, d) || 1;
  n /= g;
  d /= g;
  if (d === 1) return fmtInt(n);
  return (n < 0 ? MINUS : '') + rawFrac(Math.abs(n), d);
}

/** Turn problem markup into words for read-aloud. */
export function toSpeech(text: string): string {
  return text
    .replace(/\{([^/}]+)\/([^}]+)\}/g, ' $1 over $2 ')
    .replace(/\^2/g, ' squared ')
    .replace(/\^3/g, ' cubed ')
    .replace(/\^(\d+)/g, ' to the power of $1 ')
    .replace(/√/g, ' the square root of ')
    .replace(/×/g, ' times ')
    .replace(/÷/g, ' divided by ')
    .replace(/\((−)(\d)/g, '(negative $2')
    .replace(/(^|[=,:]\s*)−(\d)/g, '$1negative $2')
    .replace(/−/g, ' minus ')
    .replace(/\+/g, ' plus ')
    .replace(/=/g, ' equals ')
    .replace(/▢/g, ' blank ')
    .replace(/cm²/g, 'square centimetres')
    .replace(/cm³/g, 'cubic centimetres')
    .replace(/[()]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}
