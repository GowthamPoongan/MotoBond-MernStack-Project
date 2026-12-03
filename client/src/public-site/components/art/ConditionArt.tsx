import type { ReactNode } from 'react'
import type { Condition } from '../../content/site'

/** Shared vehicle silhouette with per-condition overlays — original Motobond artwork. */
function Car({ glass = '#bfe0f5' }: { glass?: string }) {
  return (
    <g>
      <path d="M-20 340 C 40 306, 92 296, 152 292 L 214 206 C 228 186, 248 178, 278 178 L 468 178 C 498 178, 520 188, 540 210 L 600 284 L 650 296 L 650 480 L -20 480 Z" fill="url(#ca-body)" />
      <path d="M232 286 L 272 212 C 278 202, 286 198, 298 198 L 380 198 L 380 286 Z" fill={glass} />
      <path d="M398 198 L 462 198 C 480 198, 494 206, 508 220 L 556 286 L 398 286 Z" fill={glass} />
      <path d="M244 280 L 280 214" stroke="#fff" strokeOpacity=".5" strokeWidth="6" strokeLinecap="round" />
      <rect x="40" y="344" width="600" height="12" rx="6" fill="#151b1d" />
      <rect x="40" y="345" width="600" height="3" rx="1.5" fill="#fff" opacity=".35" />
      <circle cx="150" cy="480" r="70" fill="#0d1a17" />
      <circle cx="150" cy="480" r="38" fill="#5c6a6e" />
      <circle cx="520" cy="480" r="70" fill="#0d1a17" />
      <circle cx="520" cy="480" r="38" fill="#5c6a6e" />
      <rect x="300" y="310" width="44" height="10" rx="5" fill="#0d2a21" />
    </g>
  )
}

function Tape({ x, y, w, color = '#c6f36b', r = 0 }: { x: number; y: number; w: number; color?: string; r?: number }) {
  return <rect x={x} y={y} width={w} height="22" rx="2" fill={color} transform={`rotate(${r} ${x} ${y})`} opacity=".95" />
}

const overlays: Record<Condition, ReactNode> = {
  heat: (
    <g>
      {[120, 230, 340, 450].map((x, i) => (
        <path key={x} className="ca-float" style={{ animationDelay: `${i * 0.4}s` }} d={`M${x} 150 c 18 -20, -18 -40, 0 -60 s -18 -40, 0 -60`} stroke="#f07c1e" strokeWidth="5" strokeLinecap="round" fill="none" opacity=".8" />
      ))}
      <g transform="translate(500 40)">
        <rect x="0" y="0" width="26" height="110" rx="13" fill="#fff" stroke="#0f3d34" strokeWidth="3" />
        <rect x="8" y="30" width="10" height="72" rx="5" fill="#f07c1e" />
        <circle cx="13" cy="118" r="20" fill="#f07c1e" stroke="#0f3d34" strokeWidth="3" />
      </g>
    </g>
  ),
  cold: (
    <g fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round">
      {[[110, 90, 1], [470, 70, 1.3], [300, 120, 0.8], [560, 150, 0.9], [200, 40, 0.7]].map(([x, y, s], i) => (
        <g key={i} className="ca-float" style={{ animationDelay: `${i * 0.5}s` }} transform={`translate(${x} ${y}) scale(${s})`}>
          {[0, 60, 120].map((a) => (
            <g key={a} transform={`rotate(${a})`}>
              <line x1="0" y1="-26" x2="0" y2="26" />
              <path d="M-7 -18 L0 -11 L7 -18 M-7 18 L0 11 L7 18" />
            </g>
          ))}
        </g>
      ))}
      <path d="M232 286 L 272 212 C 278 202, 286 198, 298 198 L 380 198" stroke="#fff" strokeOpacity=".9" strokeWidth="5" strokeDasharray="2 8" />
    </g>
  ),
  vibration: (
    <g>
      <path d="M60 420 C 160 380, 260 440, 360 400 S 540 380, 620 420" stroke="#111" strokeWidth="22" fill="none" strokeLinecap="round" />
      {Array.from({ length: 18 }, (_, i) => (
        <line key={i} x1={70 + i * 31} y1={392 + Math.sin(i / 2) * 14} x2={84 + i * 31} y2={430 + Math.sin(i / 2) * 14} stroke="#3a4245" strokeWidth="3" />
      ))}
      {[40, 520].flatMap((x) =>
        [0, 1, 2].map((i) => (
          <path key={`${x}-${i}`} className="ca-shake" style={{ animationDelay: `${i * 0.15}s` }} d={`M${x} ${100 + i * 24} q 10 -10 20 0 t 20 0 t 20 0`} stroke="#006d42" strokeWidth="4" fill="none" strokeLinecap="round" />
        )),
      )}
    </g>
  ),
  moisture: (
    <g>
      {Array.from({ length: 22 }, (_, i) => {
        const x = 30 + ((i * 97) % 600)
        const y = 30 + ((i * 53) % 150)
        return <path key={i} className="ca-drop" style={{ animationDelay: `${(i % 6) * 0.3}s` }} d={`M${x} ${y} q 6 12 0 16 q -6 -4 0 -16`} fill="#4aa3d8" opacity=".75" />
      })}
      <Tape x={388} y={190} w={22} color="#5d6a73" />
      <rect x="388" y="190" width="10" height="100" fill="#5d6a73" />
      {[[300, 260], [470, 250], [180, 330], [560, 330]].map(([x, y], i) => (
        <ellipse key={i} cx={x} cy={y} rx="7" ry="9" fill="#fff" opacity=".7" />
      ))}
    </g>
  ),
  chemicals: (
    <g>
      <g className="ca-float" transform="translate(360 220) rotate(-12)">
        <path d="M0 0 h150 c 10 0 16 30 4 46 l -150 10 c -16 -8 -14 -50 -4 -56 z" fill="#2f6fe0" />
        <path d="M10 14 h120" stroke="#fff" strokeOpacity=".35" strokeWidth="4" />
      </g>
      <path d="M90 60 h56 v40 l 30 70 a 18 18 0 0 1 -16 26 h-84 a 18 18 0 0 1 -16 -26 l 30 -70 z" fill="#fff" stroke="#0f3d34" strokeWidth="3" />
      <path d="M76 150 h84 l 14 30 a 10 10 0 0 1 -9 14 h-94 a 10 10 0 0 1 -9 -14 z" fill="#9b7bf0" />
      <rect x="84" y="46" width="68" height="16" rx="4" fill="#0f3d34" />
      {[[230, 120], [260, 160], [215, 180]].map(([x, y], i) => (
        <circle key={i} className="ca-drop" style={{ animationDelay: `${i * 0.4}s` }} cx={x} cy={y} r="7" fill="#9b7bf0" />
      ))}
      <Tape x={60} y={300} w={190} color="#efe2bf" />
    </g>
  ),
  uv: (
    <g>
      <g className="ca-spin" style={{ transformOrigin: '520px 90px' }}>
        {Array.from({ length: 12 }, (_, i) => (
          <line key={i} x1="520" y1="20" x2="520" y2="0" stroke="#f2b100" strokeWidth="6" strokeLinecap="round" transform={`rotate(${i * 30} 520 90)`} />
        ))}
      </g>
      <circle cx="520" cy="90" r="48" fill="#f7c600" />
      {[0, 1, 2, 3].map((i) => (
        <line key={i} x1={470 - i * 40} y1={130 + i * 14} x2={330 - i * 50} y2={300} stroke="#f2b100" strokeWidth="3" strokeDasharray="4 10" opacity=".7" />
      ))}
      <rect x="130" y="300" width="110" height="18" rx="9" fill="#151b1d" />
    </g>
  ),
}

export function ConditionArt({ id, tint, label }: { id: Condition; tint: string; label: string }) {
  const glass = id === 'cold' ? '#e8f4ff' : id === 'heat' ? '#f6cfa8' : id === 'chemicals' ? '#d8cdf5' : '#bfe0f5'
  return (
    <svg viewBox="0 0 640 480" preserveAspectRatio="xMidYMid slice" className="mb-condart" role="img" aria-label={`${label}: illustration of a vehicle body and tape under ${label.toLowerCase()}`}>
      <defs>
        <linearGradient id={`ca-bg-${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={tint} />
          <stop offset="1" stopColor="#fff" />
        </linearGradient>
        <linearGradient id="ca-body" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#2c7356" />
          <stop offset=".5" stopColor="#164a39" />
          <stop offset="1" stopColor="#0b2e24" />
        </linearGradient>
      </defs>
      <rect width="640" height="480" fill={`url(#ca-bg-${id})`} />
      <Car glass={glass} />
      {overlays[id]}
    </svg>
  )
}
