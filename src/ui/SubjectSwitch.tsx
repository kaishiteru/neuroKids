import { SUBJECTS } from '../engine/skills';
import type { Subject } from '../engine/types';

export function SubjectSwitch({ value, onChange }: { value: Subject; onChange: (subject: Subject) => void }) {
  return (
    <div className="segmented subject-switch" role="radiogroup" aria-label="Subject">
      {SUBJECTS.map((s) => (
        <button key={s.id} role="radio" aria-checked={value === s.id} className={value === s.id ? 'on' : ''} onClick={() => onChange(s.id)}>
          {s.name}
        </button>
      ))}
    </div>
  );
}
