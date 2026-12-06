import { newProgress, type Progress, type StartLevel } from '../engine/progress';

const STARTS: { id: StartLevel; name: string; detail: string }[] = [
  { id: 'warmup', name: 'Warm-up', detail: 'Times tables and division first' },
  { id: 'middle', name: 'Steady', detail: 'Fractions, decimals, order of operations' },
  { id: 'push', name: 'Push me', detail: 'Negatives, algebra and area too' },
];

/** Which head start an untouched maths path was set up with. */
function currentStart(progress: Progress): StartLevel | undefined {
  const key = (p: Progress) => [...p.unlocked].sort().join();
  return STARTS.find((s) => key(newProgress('maths', s.id)) === key(progress))?.id;
}

/** Shown on Home before the first maths card, so the head start only applies to maths. */
export function StartLevelPicker({ progress, onChange }: { progress: Progress; onChange: (start: StartLevel) => void }) {
  const current = currentStart(progress);
  return (
    <div className="start-picker">
      <h3 className="card-title">Where should we start?</h3>
      <div className="start-list" role="radiogroup" aria-label="Starting level">
        {STARTS.map((s) => (
          <button key={s.id} role="radio" aria-checked={current === s.id} className={`start ${current === s.id ? 'on' : ''}`} onClick={() => onChange(s.id)}>
            <b>{s.name}</b>
            <span>{s.detail}</span>
          </button>
        ))}
      </div>
      <p className="muted small">It adjusts as you go, so there is no wrong choice.</p>
    </div>
  );
}
