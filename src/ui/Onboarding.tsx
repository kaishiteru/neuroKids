import { useState } from 'react';
import { COMPANIONS, type CompanionId } from '../data/companions';
import { Buddy } from './Buddy';

export function Onboarding({ onStart }: { onStart: (companion: CompanionId) => void }) {
  const [who, setWho] = useState<CompanionId>('ren');
  const def = COMPANIONS.find((c) => c.id === who)!;
  return (
    <div className="screen onboarding" style={{ ['--accent-raw' as string]: def.accent }}>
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

      <button className="btn primary big" onClick={() => onStart(who)}>
        Start training with {def.name}
      </button>
    </div>
  );
}
