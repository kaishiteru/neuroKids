import { useRef, useState } from 'react';
import { pipsFor, stateOf } from '../engine/progress';
import { SKILLS } from '../engine/skills';
import { streak, type Save, type Settings, type Stored } from '../store';

function Toggle({ label, detail, on, onChange }: { label: string; detail: string; on: boolean; onChange: (v: boolean) => void }) {
  return (
    <button className="toggle" role="switch" aria-checked={on} onClick={() => onChange(!on)}>
      <span>
        <b>{label}</b>
        <small>{detail}</small>
      </span>
      <i className={on ? 'on' : ''} aria-hidden="true" />
    </button>
  );
}

function GrownUps({ save, all, onReset }: { save: Save; all: Stored['subjects']; onReset: () => void }) {
  const st8 = (s: (typeof SKILLS)[number]) => stateOf(all[s.subject].progress, s.id);
  const [confirming, setConfirming] = useState(false);
  const accuracy = save.answered ? Math.round((save.firstTry / save.answered) * 100) : 0;
  const rows = SKILLS.filter((s) => st8(s).seen > 0);
  return (
    <section className="grownups">
      <div className="stat-row">
        <div className="stat">
          <b>{save.answered}</b>
          <span>cards</span>
        </div>
        <div className="stat">
          <b>{accuracy}%</b>
          <span>first try</span>
        </div>
        <div className="stat">
          <b>{save.days.length}</b>
          <span>days trained</span>
        </div>
        <div className="stat">
          <b>{streak(save.days)}</b>
          <span>day streak</span>
        </div>
      </div>
      {rows.length === 0 ? (
        <p className="muted">No cards answered yet. Skill-by-skill results appear here after the first episode.</p>
      ) : (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Skill</th>
                <th>Cards</th>
                <th>First try</th>
                <th>Level</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((s) => {
                const st = st8(s);
                return (
                  <tr key={s.id}>
                    <td>{s.name}</td>
                    <td>{st.seen}</td>
                    <td>{Math.round((st.correct / st.seen) * 100)}%</td>
                    <td>{pipsFor(st.points)}/4</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
      <p className="muted small">
        Progress is stored only in this browser on this device. Nothing is sent anywhere, and there are no accounts, ads or purchases.
      </p>
      {confirming ? (
        <div className="confirm">
          <p>Erase all progress, rank and gear on this device?</p>
          <div className="stack row">
            <button className="btn danger" onClick={onReset}>
              Yes, erase
            </button>
            <button className="btn ghost" onClick={() => setConfirming(false)}>
              Keep it
            </button>
          </div>
        </div>
      ) : (
        <button className="btn ghost" onClick={() => setConfirming(true)}>
          Reset all progress
        </button>
      )}
    </section>
  );
}

export function SettingsScreen({
  save,
  update,
  onReset,
  stored,
  all,
}: {
  save: Save;
  update: (fn: (s: Save) => Save) => void;
  onReset: () => void;
  /** False when the browser refused to store progress. */
  stored: boolean;
  all: Stored['subjects'];
}) {
  const { settings } = save;
  const set = (patch: Partial<Settings>) => update((s) => ({ ...s, settings: { ...s.settings, ...patch } }));
  const [open, setOpen] = useState(false);
  const [holding, setHolding] = useState(false);
  const hold = useRef<number>();
  const startHold = () => {
    setHolding(true);
    hold.current = window.setTimeout(() => {
      setOpen(true);
      setHolding(false);
    }, 2000);
  };
  const endHold = () => {
    window.clearTimeout(hold.current);
    setHolding(false);
  };
  return (
    <div className="screen settings">
      <h1 className="display">Settings</h1>
      {!stored && (
        <p className="notice">This browser is not saving progress, so it will reset when the page closes. Try turning off private browsing.</p>
      )}

      <h2 className="section-title">Comfort</h2>
      <Toggle label="Sound effects" detail="Short, quiet tones for answers" on={settings.sound} onChange={(v) => set({ sound: v })} />
      <Toggle label="Less motion" detail="No sliding, bursts or bounces" on={settings.still} onChange={(v) => set({ still: v })} />
      <Toggle label="Calm colours" detail="Softer colours and no patterns" on={settings.calm} onChange={(v) => set({ calm: v })} />
      <Toggle label="Night ink" detail="Dark pages with light lines" on={settings.night} onChange={(v) => set({ night: v })} />
      <Toggle label="Read cards aloud" detail="Speaks each question when it appears" on={settings.autoRead} onChange={(v) => set({ autoRead: v })} />

      <h2 className="section-title">Episode length</h2>
      <div className="segmented" role="radiogroup" aria-label="Cards per episode">
        {([5, 8, 12] as const).map((n) => (
          <button key={n} role="radio" aria-checked={settings.episodeLen === n} className={settings.episodeLen === n ? 'on' : ''} onClick={() => set({ episodeLen: n })}>
            {n} cards
          </button>
        ))}
      </div>

      <h2 className="section-title">Break reminder</h2>
      <div className="segmented" role="radiogroup" aria-label="Break reminder">
        {[10, 15, 25, 0].map((n) => (
          <button key={n} role="radio" aria-checked={settings.breakAfter === n} className={settings.breakAfter === n ? 'on' : ''} onClick={() => set({ breakAfter: n })}>
            {n ? `${n} min` : 'Off'}
          </button>
        ))}
      </div>

      <h2 className="section-title">Grown-ups</h2>
      {open ? (
        <GrownUps save={save} all={all} onReset={onReset} />
      ) : (
        <button
          className={`btn ghost hold ${holding ? 'holding' : ''}`}
          onPointerDown={startHold}
          onPointerUp={endHold}
          onPointerLeave={endHold}
          onPointerCancel={endHold}
          onKeyDown={(e) => e.key === 'Enter' && setOpen(true)}
          onContextMenu={(e) => e.preventDefault()}
        >
          <span>Press and hold for 2 seconds</span>
        </button>
      )}
    </div>
  );
}
