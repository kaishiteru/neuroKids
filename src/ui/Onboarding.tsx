import { useState } from 'react';
import { COMPANIONS, type CompanionId } from '../data/companions';
import type { StartLevel } from '../engine/progress';
import { Buddy } from './Buddy';

const STARTS: { id: StartLevel; name: string; detail: string }[] = [
  { id: 'warmup', name: 'Warm-up', detail: 'Times tables and division first' },
  { id: 'middle', name: 'Steady', detail: 'Fractions, decimals, order of operations' },
  { id: 'push', name: 'Push me', detail: 'Negatives, algebra and area too' },
];

export function Onboarding({ onStart }: { onStart: (companion: CompanionId, start: StartLevel) => void }) {
  const [who, setWho] = useState<CompanionId>('ren');
  const [start, setStart] = useState<StartLevel>('middle');
  const def = COMPANIONS.find((c) => c.id === who)!;
  return (
    <div className="screen onboarding" style={{ ['--accent-raw' as string]: def.accent }}>
      <p className="eyebrow">NeuroKids · Maths</p>
      <h1 className="display">Pick your training partner</h1>
      <div className="pick-row" role="radiogroup" aria-label="Training partner">
        {COMPANIONS.map((c) => (
          <button
            key={c.id}
            role="radio"
            aria-checked={who === c.id}
            className={`pick ${who === c.id ? 'on' : ''}`}
            style={{ ['--accent-raw' as string]: c.accent }}
            onClick={() => setWho(c.id)}
          >
            <Buddy def={c} mood={who === c.id ? 'happy' : 'idle'} size={92} framed />
            <b>{c.name}</b>
            <span>{c.title}</span>
          </button>
        ))}
      </div>
      <p className="vibe">
        <b>{def.name}:</b> {def.vibe}
      </p>

      <h2 className="section-title">Where should we start?</h2>
      <div className="start-list" role="radiogroup" aria-label="Starting level">
        {STARTS.map((s) => (
          <button
            key={s.id}
            role="radio"
            aria-checked={start === s.id}
            className={`start ${start === s.id ? 'on' : ''}`}
            onClick={() => setStart(s.id)}
          >
            <b>{s.name}</b>
            <span>{s.detail}</span>
          </button>
        ))}
      </div>
      <p className="muted small">It adjusts as you go, so there is no wrong choice.</p>

      <button className="btn primary big" onClick={() => onStart(who, start)}>
        Start training with {def.name}
      </button>
    </div>
  );
}
