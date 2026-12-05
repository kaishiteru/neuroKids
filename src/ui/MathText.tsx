import { Fragment } from 'react';
import type { Figure } from '../engine/types';

/** Render the problem markup: `{a/b}` stacked fractions, `^n` superscripts, `▢` blanks. */
export function MathText({ text }: { text: string }) {
  const parts = text.split(/(\{[^}]+\}|\^\d+|▢)/);
  return (
    <span className="math">
      {parts.map((part, i) => {
        if (!part) return null;
        if (part.startsWith('{')) {
          const [top, bottom] = part.slice(1, -1).split('/');
          return (
            <span className="frac" key={i}>
              <span>{top === '▢' ? <span className="blank" /> : top}</span>
              <span>{bottom === '▢' ? <span className="blank" /> : bottom}</span>
            </span>
          );
        }
        if (part.startsWith('^')) return <sup key={i}>{part.slice(1)}</sup>;
        if (part === '▢') return <span className="blank" key={i} />;
        return <Fragment key={i}>{part}</Fragment>;
      })}
    </span>
  );
}

export function FigureView({ fig }: { fig: Figure }) {
  const label = { fontSize: 15, fontWeight: 800, fill: 'currentColor' };
  if (fig.type === 'rect') {
    return (
      <svg className="figure" viewBox="0 0 220 120" role="img" aria-label={`Rectangle, ${fig.a} wide and ${fig.b} tall`}>
        <rect x="40" y="14" width="140" height="74" fill="var(--accent)" fillOpacity="0.16" stroke="currentColor" strokeWidth="3" />
        <text x="110" y="110" textAnchor="middle" {...label}>
          {fig.a}
        </text>
        <text x="34" y="56" textAnchor="end" {...label}>
          {fig.b}
        </text>
      </svg>
    );
  }
  return (
    <svg className="figure" viewBox="0 0 220 120" role="img" aria-label={`Triangle with base ${fig.a} and height ${fig.b}`}>
      <path d="M40 88 L180 88 L128 14 Z" fill="var(--accent)" fillOpacity="0.16" stroke="currentColor" strokeWidth="3" strokeLinejoin="round" />
      <path d="M128 14 L128 88" stroke="currentColor" strokeWidth="2" strokeDasharray="5 5" />
      <path d="M128 78 L138 78 L138 88" fill="none" stroke="currentColor" strokeWidth="2" />
      <text x="110" y="110" textAnchor="middle" {...label}>
        {fig.a}
      </text>
      <text x="122" y="58" textAnchor="end" {...label}>
        {fig.b}
      </text>
    </svg>
  );
}
