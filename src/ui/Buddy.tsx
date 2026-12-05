import { useId } from 'react';
import type { CompanionDef } from '../data/companions';
import type { Look } from '../store';

export type Mood = 'idle' | 'happy' | 'think' | 'cheer' | 'soft';

const INK = '#17141d';
const stroke = { stroke: INK, strokeWidth: 3.5, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const };

/** Darken a hex colour for hair shading and brows. */
function shade(hex: string, amount: number): string {
  const n = parseInt(hex.slice(1), 16);
  const ch = (shift: number) => Math.max(0, Math.min(255, Math.round(((n >> shift) & 255) * (1 - amount))));
  return `rgb(${ch(16)}, ${ch(8)}, ${ch(0)})`;
}

function HairBack({ style, fill }: { style: CompanionDef['style']; fill: string }) {
  if (style === 'long') {
    return (
      <path
        d="M38 98 C32 40 68 16 100 16 C132 16 168 40 162 98 L168 178 Q152 190 136 180 L138 120 L62 120 L64 180 Q48 190 32 178 Z"
        fill={fill}
        {...stroke}
      />
    );
  }
  if (style === 'buns') {
    return (
      <g fill={fill} {...stroke}>
        <circle cx="46" cy="40" r="21" />
        <circle cx="154" cy="40" r="21" />
        <path d="M40 100 C36 46 68 22 100 22 C132 22 164 46 160 100 C162 126 152 140 140 142 L60 142 C48 140 38 126 40 100 Z" />
      </g>
    );
  }
  return (
    <path
      d="M40 108 L28 84 L42 84 L30 56 L50 62 L46 30 L68 46 L74 12 L94 38 L108 6 L118 38 L140 14 L140 48 L164 34 L156 66 L174 62 L160 88 L170 96 L158 110 Z"
      fill={fill}
      {...stroke}
    />
  );
}

function HairFront({ style, fill }: { style: CompanionDef['style']; fill: string }) {
  if (style === 'long') {
    return (
      <g fill={fill} {...stroke}>
        <path d="M44 100 C38 50 70 26 100 26 C130 26 162 50 156 100 L150 98 L147 78 L131 84 L127 70 L113 84 L100 70 L87 84 L73 70 L69 84 L53 78 L50 98 Z" />
        <path d="M45 92 L42 136 Q49 143 56 134 L56 96 Z" />
        <path d="M155 92 L158 136 Q151 143 144 134 L144 96 Z" />
      </g>
    );
  }
  if (style === 'buns') {
    return (
      <g fill={fill} {...stroke}>
        <path d="M44 102 C40 54 70 28 100 28 C130 28 160 54 156 102 C150 90 144 76 134 64 C122 80 98 88 76 84 C66 84 54 90 44 102 Z" />
        <path d="M97 30 Q88 10 106 6 Q99 18 105 30 Z" />
      </g>
    );
  }
  return (
    <path
      d="M44 102 L42 70 C46 44 70 28 100 28 C130 28 154 44 158 70 L156 102 L147 80 L138 96 L128 70 L117 92 L105 66 L94 92 L83 68 L73 94 L62 74 L54 92 Z"
      fill={fill}
      {...stroke}
    />
  );
}

function Eye({ x, mood, colour, flip }: { x: number; mood: Mood; colour: string; flip: boolean }) {
  if (mood === 'happy') {
    return <path d={`M${x - 13} 102 Q${x} 86 ${x + 13} 102`} fill="none" {...stroke} strokeWidth={4.5} />;
  }
  const lookX = mood === 'think' ? -3 : 0;
  const lookY = mood === 'think' ? -4 : 0;
  const outer = flip ? x + 14 : x - 14;
  const tick = flip ? x + 19 : x - 19;
  return (
    <g>
      <ellipse cx={x} cy="100" rx="13" ry="16" fill="#fff" />
      <ellipse cx={x + lookX} cy={102 + lookY} rx="10" ry="13" fill={colour} />
      <ellipse cx={x + lookX} cy={103 + lookY} rx="5" ry="7.5" fill={INK} />
      <circle cx={x + lookX - 4} cy={95 + lookY} r={mood === 'cheer' ? 5 : 3.6} fill="#fff" />
      <circle cx={x + lookX + 4.5} cy={107 + lookY} r={mood === 'cheer' ? 2.8 : 1.8} fill="#fff" />
      <path d={`M${x - 14} 91 Q${x} 78 ${x + 14} 91`} fill="none" {...stroke} strokeWidth={4.5} />
      <path d={`M${outer} 91 L${tick} 87`} fill="none" {...stroke} strokeWidth={3} />
    </g>
  );
}

function Mouth({ mood }: { mood: Mood }) {
  if (mood === 'happy') return <path d="M88 119 Q100 138 112 119 Z" fill="#b3364a" {...stroke} strokeWidth={3} />;
  if (mood === 'cheer') return <path d="M85 117 Q100 144 115 117 Z" fill="#b3364a" {...stroke} strokeWidth={3} />;
  if (mood === 'think') return <ellipse cx="103" cy="124" rx="4" ry="3.5" fill="#b3364a" {...stroke} strokeWidth={2.5} />;
  if (mood === 'soft') return <path d="M91 124 Q96 120 100 124 Q104 128 109 123" fill="none" {...stroke} strokeWidth={3} />;
  return <path d="M91 121 Q100 129 109 121" fill="none" {...stroke} strokeWidth={3} />;
}

function Brows({ mood, colour }: { mood: Mood; colour: string }) {
  const b = { stroke: colour, strokeWidth: 3.5, strokeLinecap: 'round' as const, fill: 'none' };
  if (mood === 'think') {
    return (
      <g {...b}>
        <path d="M63 74 Q76 66 88 72" />
        <path d="M112 77 Q124 74 137 78" />
      </g>
    );
  }
  if (mood === 'soft') {
    return (
      <g {...b}>
        <path d="M63 78 Q75 72 88 73" />
        <path d="M112 73 Q125 72 137 78" />
      </g>
    );
  }
  const lift = mood === 'cheer' || mood === 'happy' ? -3 : 0;
  return (
    <g {...b}>
      <path d={`M63 ${77 + lift} Q76 ${71 + lift} 88 ${75 + lift}`} />
      <path d={`M112 ${75 + lift} Q124 ${71 + lift} 137 ${77 + lift}`} />
    </g>
  );
}

function Gear({ id, hair, accent }: { id?: string; hair: string; accent: string }) {
  switch (id) {
    case 'headband':
      return (
        <g {...stroke}>
          <path d="M152 70 L176 60 L170 76 L180 86 L154 80 Z" fill="#fff" />
          <path d="M45 76 Q100 52 155 76 L154 88 Q100 64 46 88 Z" fill="#fff" />
          <path d="M92 60 L108 60 L108 72 L92 72 Z" fill={accent} strokeWidth={2.5} />
        </g>
      );
    case 'glasses':
      return (
        <g {...stroke} fill="rgba(255,255,255,0.18)">
          <rect x="57" y="84" width="38" height="33" rx="12" />
          <rect x="105" y="84" width="38" height="33" rx="12" />
          <path d="M95 98 Q100 94 105 98" fill="none" />
        </g>
      );
    case 'catears':
      return (
        <g {...stroke}>
          <path d="M52 52 L44 10 L86 32 Z" fill={hair} />
          <path d="M148 52 L156 10 L114 32 Z" fill={hair} />
          <path d="M57 42 L52 22 L72 33 Z" fill="#ffb3c7" strokeWidth={2} />
          <path d="M143 42 L148 22 L128 33 Z" fill="#ffb3c7" strokeWidth={2} />
        </g>
      );
    case 'headphones':
      return (
        <g {...stroke}>
          <path d="M40 96 C32 24 168 24 160 96" fill="none" stroke={INK} strokeWidth={11} />
          <path d="M40 96 C32 24 168 24 160 96" fill="none" stroke="#fff" strokeWidth={5} />
          <rect x="28" y="84" width="22" height="38" rx="9" fill={accent} />
          <rect x="150" y="84" width="22" height="38" rx="9" fill={accent} />
        </g>
      );
    case 'star':
      return (
        <path
          d="M142 40 L147 52 L160 53 L150 61 L153 74 L142 67 L131 74 L134 61 L124 53 L137 52 Z"
          fill="#ffc62e"
          {...stroke}
          strokeWidth={3}
        />
      );
    case 'scarf':
      return (
        <g {...stroke} fill="#ffc62e">
          <path d="M120 164 L132 198 L112 198 L106 168 Z" />
          <path d="M64 148 Q100 166 136 148 L140 164 Q100 184 60 164 Z" />
        </g>
      );
    case 'crown':
      return (
        <g {...stroke}>
          <path d="M70 34 L66 6 L84 20 L100 0 L116 20 L134 6 L130 34 Z" fill="#ffc62e" />
          <circle cx="100" cy="22" r="4" fill={accent} strokeWidth={2} />
        </g>
      );
    default:
      return null;
  }
}

function Backdrop({ id, accent, clip }: { id?: string; accent: string; clip: string }) {
  if (id === 'dots') {
    const dots = [];
    for (let row = 0; row < 12; row++) {
      for (let col = 0; col < 12; col++) {
        const r = 1 + (row / 11) * 6.5;
        dots.push(<circle key={`${row}-${col}`} cx={col * 18 + (row % 2 ? 9 : 0)} cy={row * 17 + 4} r={r} />);
      }
    }
    return (
      <g clipPath={clip}>
        <rect width="200" height="200" fill="#fff" />
        <g fill={accent}>{dots}</g>
      </g>
    );
  }
  if (id === 'stars') {
    const pts = [[30, 40, 5], [62, 22, 3], [150, 30, 6], [176, 70, 3], [22, 96, 3], [168, 120, 4], [40, 150, 4], [120, 18, 2.5], [14, 62, 2.5], [184, 160, 3]];
    return (
      <g clipPath={clip}>
        <rect width="200" height="200" fill="#1c1740" />
        <circle cx="150" cy="150" r="90" fill={accent} opacity="0.35" />
        {pts.map(([x, y, r], i) => (
          <path
            key={i}
            d={`M${x} ${y - r} L${x + r * 0.3} ${y - r * 0.3} L${x + r} ${y} L${x + r * 0.3} ${y + r * 0.3} L${x} ${y + r} L${x - r * 0.3} ${y + r * 0.3} L${x - r} ${y} L${x - r * 0.3} ${y - r * 0.3} Z`}
            fill="#fff6c9"
          />
        ))}
      </g>
    );
  }
  if (id === 'sunset') {
    return (
      <g clipPath={clip}>
        <rect width="200" height="200" fill="#ffd39a" />
        <rect y="0" width="200" height="70" fill="#ff9d6c" />
        <rect y="0" width="200" height="36" fill="#e9627a" />
        <circle cx="100" cy="112" r="56" fill="#fff1b8" />
        <rect y="150" width="200" height="50" fill={accent} opacity="0.55" />
      </g>
    );
  }
  // Default: manga speed lines radiating from behind the head.
  const rays = [];
  for (let i = 0; i < 24; i++) {
    const a0 = (i / 24) * Math.PI * 2;
    const a1 = a0 + (Math.PI * 2) / 24 / 2.4;
    const p = (a: number, rad: number) => `${100 + Math.cos(a) * rad} ${96 + Math.sin(a) * rad}`;
    rays.push(<path key={i} d={`M${p((a0 + a1) / 2, 38)} L${p(a0, 160)} L${p(a1, 160)} Z`} />);
  }
  return (
    <g clipPath={clip}>
      <rect width="200" height="200" fill="#fff" />
      <g fill={accent} opacity="0.85">
        {rays}
      </g>
    </g>
  );
}

export function Buddy({
  def,
  look = {},
  mood = 'idle',
  size = 96,
  framed = false,
}: {
  def: CompanionDef;
  look?: Look;
  mood?: Mood;
  size?: number;
  /** Draw the circular backdrop behind the character. */
  framed?: boolean;
}) {
  // Each avatar needs its own clip id: a shared one breaks when the first copy is in a hidden tab.
  const clipId = `buddy-clip-${useId().replace(/:/g, '')}`;
  const clip = `url(#${clipId})`;
  const hair = look.hair ?? def.hair;
  const skin = look.skin ?? def.skin;
  const hairDark = shade(hair, 0.35);
  const skinDark = shade(skin, 0.18);
  const blush = mood === 'happy' || mood === 'cheer' ? 0.55 : 0.28;
  return (
    <svg
      className="buddy"
      data-mood={mood}
      viewBox="0 0 200 200"
      width={size}
      height={size}
      role="img"
      aria-label={`${def.name}, looking ${mood === 'idle' ? 'relaxed' : mood === 'think' ? 'thoughtful' : mood === 'soft' ? 'kind' : 'happy'}`}
    >
      <defs>
        <clipPath id={clipId}>
          <circle cx="100" cy="100" r="97" />
        </clipPath>
      </defs>
      {framed && <Backdrop id={look.backdrop} accent={def.accent} clip={clip} />}
      <g clipPath={framed ? clip : undefined}>
        <g className="buddy-body">
          <HairBack style={def.style} fill={hairDark} />
          {/* shoulders, collar and neck */}
          <path d="M34 204 Q36 162 76 154 L124 154 Q164 162 166 204 Z" fill={def.accent} {...stroke} />
          <path d="M82 154 L100 176 L118 154 Z" fill="#fff" {...stroke} strokeWidth={3} />
          <path d="M88 136 L88 156 Q100 166 112 156 L112 136 Z" fill={skinDark} {...stroke} strokeWidth={3} />
          {/* ears and head */}
          <ellipse cx="47" cy="102" rx="7" ry="10" fill={skin} {...stroke} strokeWidth={3} />
          <ellipse cx="153" cy="102" rx="7" ry="10" fill={skin} {...stroke} strokeWidth={3} />
          <path
            d="M46 94 C46 52 72 32 100 32 C128 32 154 52 154 94 C154 124 132 148 100 148 C68 148 46 124 46 94 Z"
            fill={skin}
            {...stroke}
          />
          <ellipse cx="63" cy="117" rx="9" ry="5.5" fill="#ff6f7d" opacity={blush} />
          <ellipse cx="137" cy="117" rx="9" ry="5.5" fill="#ff6f7d" opacity={blush} />
          <Eye x={76} mood={mood} colour={def.eyes} flip={false} />
          <Eye x={124} mood={mood} colour={def.eyes} flip />
          <Mouth mood={mood} />
          {look.gear === 'scarf' && <Gear id="scarf" hair={hair} accent={def.accent} />}
          <HairFront style={def.style} fill={hair} />
          <path d="M70 48 Q100 34 128 46" fill="none" stroke="#fff" strokeOpacity="0.4" strokeWidth="5" strokeLinecap="round" />
          <Brows mood={mood} colour={hairDark} />
          {mood === 'soft' && (
            <path d="M150 62 Q157 74 150 80 Q143 74 150 62 Z" fill="#8fd3ff" {...stroke} strokeWidth={2.5} />
          )}
          {look.gear !== 'scarf' && <Gear id={look.gear} hair={hair} accent={def.accent} />}
        </g>
      </g>
      {framed && <circle cx="100" cy="100" r="97" fill="none" {...stroke} strokeWidth={5} />}
    </svg>
  );
}
