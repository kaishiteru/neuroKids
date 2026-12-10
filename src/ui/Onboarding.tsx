import { useState } from 'react';
import { COMPANIONS, type CompanionId } from '../data/companions';
import { GRADES, type Grade } from '../engine/types';
import { Buddy } from './Buddy';

export function Onboarding({ onStart }: { onStart: (companion: CompanionId, grade: Grade) => void }) {
  const [who, setWho] = useState<CompanionId>('ren');
  const [grade, setGrade] = useState<Grade>(6);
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

      <h2 className="section-title">What grade are you in?</h2>
      <div className="segmented grades" role="radiogroup" aria-label="Grade">
        {GRADES.map((g) => (
          <button key={g} role="radio" aria-checked={grade === g} className={grade === g ? 'on' : ''} onClick={() => setGrade(g)}>
            {g}
          </button>
        ))}
      </div>
      <p className="muted small">This sets how hard the questions start. You can make them easier or harder any time.</p>

      <button className="btn primary big" onClick={() => onStart(who, grade)}>
        Start training with {def.name}
      </button>
    </div>
  );
}
