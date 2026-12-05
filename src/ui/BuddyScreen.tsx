import { COMPANIONS, HAIR_COLOURS, SKIN_TONES, type CompanionDef } from '../data/companions';
import { ITEMS, nextItem, rankFor } from '../data/rewards';
import { streak, type Save } from '../store';
import { Buddy } from './Buddy';

export function BuddyScreen({
  save,
  def,
  update,
}: {
  save: Save;
  def: CompanionDef;
  update: (fn: (s: Save) => Save) => void;
}) {
  const { look } = save;
  const rank = rankFor(save.xp);
  const upcoming = nextItem(save.episodes);
  const setLook = (patch: Partial<Save['look']>) => update((s) => ({ ...s, look: { ...s.look, ...patch } }));
  const run = streak(save.days);
  return (
    <div className="screen buddy-screen">
      <div className="hero">
        <Buddy def={def} look={look} mood="happy" size={190} framed />
        <div>
          <p className="eyebrow">{def.title}</p>
          <h1 className="display">{def.name}</h1>
          <p className="muted">{def.vibe}</p>
        </div>
      </div>

      <div className="stat-row">
        <div className="stat">
          <b>{rank.letter}</b>
          <span>rank</span>
        </div>
        <div className="stat">
          <b>{save.episodes}</b>
          <span>episodes</span>
        </div>
        <div className="stat">
          <b>{run}</b>
          <span>day streak</span>
        </div>
        <div className="stat">
          <b>×{save.bestCombo}</b>
          <span>best combo</span>
        </div>
      </div>

      <h2 className="section-title">Gear and backdrops</h2>
      {upcoming && (
        <p className="muted small">
          Next: {upcoming.name}, in {upcoming.at - save.episodes} more episode{upcoming.at - save.episodes === 1 ? '' : 's'}.
        </p>
      )}
      <div className="items">
        <button className={`item ${!look.gear ? 'on' : ''}`} onClick={() => setLook({ gear: undefined })}>
          <b>No gear</b>
        </button>
        <button className={`item ${!look.backdrop ? 'on' : ''}`} onClick={() => setLook({ backdrop: undefined })}>
          <b>Speed lines</b>
          <span>backdrop</span>
        </button>
        {ITEMS.map((item) => {
          const earned = item.at <= save.episodes;
          const on = item.kind === 'gear' ? look.gear === item.id : look.backdrop === item.id;
          return (
            <button
              key={item.id}
              className={`item ${on ? 'on' : ''} ${earned ? '' : 'locked'}`}
              disabled={!earned}
              onClick={() => setLook(item.kind === 'gear' ? { gear: item.id } : { backdrop: item.id })}
            >
              <b>{item.name}</b>
              <span>{earned ? item.kind : `Episode ${item.at}`}</span>
            </button>
          );
        })}
      </div>

      <h2 className="section-title">Hair</h2>
      <div className="swatches">
        {HAIR_COLOURS.map((c) => (
          <button
            key={c}
            className={(look.hair ?? def.hair) === c ? 'on' : ''}
            style={{ background: c }}
            onClick={() => setLook({ hair: c })}
            aria-label={`Hair colour ${c}`}
          />
        ))}
      </div>
      <h2 className="section-title">Skin</h2>
      <div className="swatches">
        {SKIN_TONES.map((c) => (
          <button
            key={c}
            className={(look.skin ?? def.skin) === c ? 'on' : ''}
            style={{ background: c }}
            onClick={() => setLook({ skin: c })}
            aria-label={`Skin tone ${c}`}
          />
        ))}
      </div>

      <h2 className="section-title">Switch partner</h2>
      <p className="muted small">Your rank, sparks and gear stay with you.</p>
      <div className="pick-row compact">
        {COMPANIONS.map((c) => (
          <button
            key={c.id}
            className={`pick ${c.id === def.id ? 'on' : ''}`}
            style={{ ['--accent-raw' as string]: c.accent }}
            onClick={() => update((s) => ({ ...s, companion: c.id, look: { gear: s.look.gear, backdrop: s.look.backdrop } }))}
          >
            <Buddy def={c} size={64} framed />
            <b>{c.name}</b>
          </button>
        ))}
      </div>
    </div>
  );
}
