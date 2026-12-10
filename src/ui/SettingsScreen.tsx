import { useRef, useState } from 'react';
import { pipsFor, stateOf } from '../engine/progress';
import { SKILLS } from '../engine/skills';
import { exportSave, importSave, streak, type Save, type Settings, type Stored } from '../store';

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

function Backup({ backup, onRestore }: { backup: Stored; onRestore: (restored: Stored) => void }) {
  const [code, setCode] = useState('');
  const [note, setNote] = useState('');
  const [pending, setPending] = useState<Stored | null>(null);
  const copy = () => {
    const text = exportSave(backup);
    setCode(text);
    setPending(null);
    navigator.clipboard
      .writeText(text)
      .then(() => setNote('Copied. Paste it somewhere safe, like a note or an email to yourself.'))
      .catch(() => setNote('Select all of the code in the box and copy it somewhere safe.'));
  };
  const check = () => {
    const restored = importSave(code);
    setPending(restored);
    setNote(restored ? 'This replaces all progress on this device with the progress in the code.' : 'That does not look like a full backup code. Paste the whole code and try again.');
  };
  return (
    <div className="backup">
      <h3 className="card-title">Back up or move progress</h3>
      <p className="muted small">
        Progress lives in this browser on this device. It stays after closing the app, but is lost if the browser's site data is cleared, and it does
        not follow you to another device. A backup code lets you keep a copy or move it.
      </p>
      <textarea
        id="backup-code"
        aria-label="Backup code"
        rows={3}
        value={code}
        placeholder="Paste a backup code here to restore it"
        onChange={(e) => {
          setCode(e.target.value);
          setPending(null);
          setNote('');
        }}
      />
      {note && <p className="small">{note}</p>}
      <div className="stack row">
        {pending ? (
          <button className="btn danger" onClick={() => onRestore(pending)}>
            Yes, replace progress
          </button>
        ) : (
          <button className="btn ghost" disabled={!code.trim()} onClick={check}>
            Restore from code
          </button>
        )}
        <button className="btn ghost" onClick={copy}>
          Copy backup code
        </button>
      </div>
    </div>
  );
}

function GrownUps({
  save,
  all,
  onReset,
  backup,
  onRestore,
}: {
  save: Save;
  all: Stored['subjects'];
  onReset: () => void;
  backup: Stored;
  onRestore: (restored: Stored) => void;
}) {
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
      <Backup backup={backup} onRestore={onRestore} />
      <p className="muted small">Nothing is sent anywhere, and there are no accounts, ads or purchases.</p>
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
  backup,
  onRestore,
}: {
  save: Save;
  update: (fn: (s: Save) => Save) => void;
  onReset: () => void;
  /** False when the browser refused to store progress. */
  stored: boolean;
  all: Stored['subjects'];
  backup: Stored;
  onRestore: (restored: Stored) => void;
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
        <GrownUps save={save} all={all} onReset={onReset} backup={backup} onRestore={onRestore} />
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
