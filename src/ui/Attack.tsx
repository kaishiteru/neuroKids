import type { CompanionDef } from '../data/companions';
import type { Look } from '../store';
import { Buddy } from './Buddy';

const INK = '#17141d';

/** The Static: the number-scrambling glitch from the story, and the target of every attack. */
function Foe() {
  return (
    <svg className="attack-foe" viewBox="0 0 120 120" aria-hidden="true">
      <path
        d="M60 6 L72 26 L94 14 L90 38 L114 42 L96 60 L114 80 L90 82 L94 106 L72 94 L60 114 L48 94 L26 106 L30 82 L6 80 L24 60 L6 42 L30 38 L26 14 L48 26 Z"
        fill="#2b2633"
        stroke={INK}
        strokeWidth="4"
        strokeLinejoin="round"
      />
      <path d="M22 50 H40 M84 72 H100 M30 88 H44" stroke="#8d86a0" strokeWidth="4" strokeLinecap="round" />
      <path d="M40 48 L56 56 L40 62 Z M80 48 L64 56 L80 62 Z" fill="#fff" />
      <path d="M46 78 L54 72 L60 78 L66 72 L74 78" fill="none" stroke="#fff" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function Effect({ id }: { id: CompanionDef['id'] }) {
  const line = { stroke: INK, strokeWidth: 3, strokeLinejoin: 'round' as const };
  if (id === 'ren') {
    // Three flame slashes
    return (
      <svg className="attack-fx" viewBox="0 0 320 200" aria-hidden="true">
        <path d="M70 170 Q170 10 300 40 Q190 60 110 180 Z" fill="#ff7a1a" {...line} />
        <path d="M110 180 Q200 50 310 80 Q210 90 150 190 Z" fill="#ffc62e" {...line} />
        <path d="M40 140 Q130 20 250 14 Q150 50 76 150 Z" fill="#ee4226" {...line} />
      </svg>
    );
  }
  if (id === 'aoi') {
    // Three water arrows
    const arrow = (y: number, x: number) => (
      <path d={`M${x} ${y - 7} H${x + 150} V${y - 20} L${x + 196} ${y} L${x + 150} ${y + 20} V${y + 7} H${x} Q${x + 18} ${y} ${x} ${y - 7} Z`} />
    );
    return (
      <svg className="attack-fx" viewBox="0 0 320 200" aria-hidden="true">
        <g fill="#4aa8ff" {...line}>
          {arrow(50, 60)}
          {arrow(150, 50)}
        </g>
        <g fill="#bfe6ff" {...line}>
          {arrow(100, 100)}
        </g>
      </svg>
    );
  }
  // A lightning bolt from a gadget
  return (
    <svg className="attack-fx" viewBox="0 0 320 200" aria-hidden="true">
      <path d="M90 60 L170 78 L156 100 L236 96 L214 122 L300 110 L196 168 L212 134 L132 146 L150 116 L80 110 Z" fill="#ffe14a" {...line} />
      <path d="M60 40 L74 54 M52 84 H74 M62 130 L76 116" fill="none" stroke="#d62f7c" strokeWidth="6" strokeLinecap="round" />
    </svg>
  );
}

/** Short full-card cut-in played every few answers. */
export function Attack({ def, look }: { def: CompanionDef; look: Look }) {
  return (
    <div className={`attack attack-${def.id}`} role="status" aria-label={`${def.name} uses ${def.move} on the Static`}>
      <div className="attack-lines" aria-hidden="true" />
      <div className="attack-hero">
        <Buddy def={def} look={look} mood="cheer" size={128} />
      </div>
      <Effect id={def.id} />
      <Foe />
      <p className="attack-name">{def.move}!</p>
    </div>
  );
}
