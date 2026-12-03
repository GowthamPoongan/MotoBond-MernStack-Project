import type { AppStoryId } from '../../content/site'
import { clamp } from '../../lib/hooks'

const WIRES = ['#e5484d', '#f2b100', '#2f6fe0', '#2fa46a', '#1b1f21']

function Harness({ p }: { p: number }) {
  const a = clamp(p)
  const spread = 17 * (1 - a) + 4.5
  const x1 = 60 + 520 * a
  return (
    <g>
      <rect x="0" y="300" width="640" height="100" fill="#c9d3d6" />
      <path d="M0 300 H640" stroke="#9aa7ab" strokeWidth="3" />
      <text x="24" y="338" className="as-sub">Sheet-metal edge</text>
      {WIRES.map((c, i) => {
        const y = 190 + (i - 2) * spread
        const amp = 26 * (1 - a)
        return <path key={c} d={`M20 ${y} C 200 ${y + amp}, 420 ${y - amp}, 620 ${y}`} stroke={c} strokeWidth="9" fill="none" strokeLinecap="round" />
      })}
      <clipPath id="as-wrap"><rect x="40" y="120" width={Math.max(0, x1 - 40)} height="140" /></clipPath>
      <g clipPath="url(#as-wrap)">
        <rect x="40" y="166" width="560" height="48" rx="24" fill="#22282a" />
        {Array.from({ length: 30 }, (_, i) => (
          <line key={i} x1={40 + i * 20} y1="214" x2={58 + i * 20} y2="166" stroke="#4a5458" strokeWidth="3" />
        ))}
        <rect x="40" y="170" width="560" height="6" rx="3" fill="#fff" opacity=".12" />
      </g>
      <g opacity={a < 0.98 ? 1 : 0} transform={`translate(${x1} 148)`}>
        <ellipse cx="0" cy="42" rx="26" ry="44" fill="#2a3033" />
        <ellipse cx="0" cy="42" rx="12" ry="20" fill="#e9dcc4" />
      </g>
      <g opacity={1 - a} stroke="#e5484d" strokeWidth="3" fill="none" strokeLinecap="round">
        <path className="ca-shake" d="M180 270 q 8 -10 16 0 t 16 0" />
        <path className="ca-shake" d="M420 270 q 8 -10 16 0 t 16 0" style={{ animationDelay: '.2s' }} />
      </g>
      <text x="24" y="96" className="as-label">{a > 0.5 ? 'Wrapped loom' : 'Loose cable bundle'}</text>
    </g>
  )
}

function Masking({ p }: { p: number }) {
  const paint = clamp(p)
  const peel = clamp(p - 1)
  return (
    <g>
      <rect x="50" y="70" width="540" height="280" rx="18" fill="#dfe5e8" />
      <text x="70" y="330" className="as-sub">Primer coat</text>
      {/* new coat sprays down from the top and over the tape */}
      <clipPath id="as-paint"><rect x="50" y="70" width="540" height={150 * paint} /></clipPath>
      <g clipPath="url(#as-paint)">
        <rect x="50" y="70" width="540" height="150" rx="18" fill="#164a39" />
        <rect x="50" y="200" width="540" height="20" fill="#164a39" />
        <rect x="70" y="86" width="300" height="10" rx="5" fill="#fff" opacity=".16" />
      </g>
      {/* masking paper and tape */}
      <g opacity={1 - peel} transform={`translate(0 ${peel * 40}) rotate(${peel * 4} 590 210)`}>
        <rect x="50" y="222" width="540" height="128" fill="#efe2bf" opacity=".85" />
        <rect x="50" y="198" width="540" height="28" fill="#e9d9ab" />
        <rect x="50" y="198" width="540" height={22 * paint} fill="#164a39" opacity=".92" />
        <path d="M50 226 H590" stroke="#cdb980" strokeWidth="2" />
      </g>
      <g opacity={peel}>
        <line x1="50" y1="220" x2="590" y2="220" stroke="#c6f36b" strokeWidth="3" />
        <circle cx="560" cy="220" r="5" fill="#c6f36b" stroke="#0f3d34" strokeWidth="1.5" />
      </g>
      <text x="24" y="50" className="as-label">{peel > 0.5 ? 'Clean paint edge' : paint > 0.5 ? 'Painted over the mask' : 'Masked paint line'}</text>
    </g>
  )
}

function Sealing({ p }: { p: number }) {
  const s = clamp(p)
  return (
    <g>
      <rect x="0" y="262" width="640" height="138" fill="#f3f6f8" />
      <text x="24" y="380" className="as-sub">Cabin side</text>
      <text x="24" y="96" className="as-sub">Outside</text>
      {/* overlapping panels in section */}
      <rect x="20" y="238" width="360" height="18" rx="3" fill="#5d6a73" />
      <path d="M300 214 H620 V232 H300 Z" fill="#7c8a93" />
      <rect x="300" y="232" width="80" height="6" fill="#f3f6f8" />
      {/* moisture path */}
      <g opacity={1 - s}>
        {[0, 1, 2].map((i) => (
          <path key={i} className="as-fall" style={{ animationDelay: `${i * 0.6}s` }} d="M296 120 q 7 14 0 18 q -7 -4 0 -18" fill="#4aa3d8" />
        ))}
        <path d="M296 140 V 210 Q 296 236 320 236 H 372 Q 384 236 384 250 V 340" stroke="#4aa3d8" strokeWidth="2.5" strokeDasharray="5 6" fill="none" />
        <text x="400" y="320" className="as-label as-label--warn">Moisture path</text>
      </g>
      {/* sealing tape draped over the step */}
      <g opacity={s} transform={`translate(0 ${(1 - s) * -30})`}>
        <path d="M230 238 H292 Q300 238 300 230 V214 Q300 206 308 206 H380 V214 H308 V230 Q308 246 292 246 H230 Z" fill="#3d474e" />
        <path d="M230 236 H292 Q298 236 298 230 V214 Q298 208 306 208 H380" stroke="#fff" strokeOpacity=".25" strokeWidth="2" fill="none" />
        {[[250, 226], [330, 196], [272, 224]].map(([x, y], i) => (
          <ellipse key={i} cx={x} cy={y} rx="7" ry="6" fill="#4aa3d8" opacity=".8" />
        ))}
        <text x="400" y="180" className="as-label">Sealed seam</text>
      </g>
    </g>
  )
}

function Protection({ p }: { p: number }) {
  const on = clamp(p)
  const off = clamp(p - 1)
  const hits = on * (1 - off)
  const filmW = 520 * on * (1 - off)
  return (
    <g>
      <defs>
        <linearGradient id="as-gloss" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#2c7356" />
          <stop offset=".55" stopColor="#164a39" />
          <stop offset="1" stopColor="#0b2e24" />
        </linearGradient>
      </defs>
      <rect x="60" y="90" width="520" height="240" rx="26" fill="url(#as-gloss)" />
      <path d="M90 130 C 220 104, 420 104, 560 140" stroke="#fff" strokeOpacity=".22" strokeWidth="10" fill="none" strokeLinecap="round" />
      <g>
        <rect x="60" y="90" width={filmW} height="240" rx="26" fill="#9cc3ff" opacity=".42" />
        {filmW > 6 && <rect x={60 + filmW - 10} y="90" width="14" height="240" rx="7" fill="#dbe9ff" opacity=".9" />}
      </g>
      <g opacity={hits}>
        {[[150, 60], [260, 40], [380, 66], [500, 46]].map(([x, y], i) => (
          <g key={i} className="ca-float" style={{ animationDelay: `${i * 0.3}s` }}>
            <circle cx={x} cy={y} r="6" fill="#8a9599" />
            <path d={`M${x} ${y + 10} L ${x + 6} ${y + 34}`} stroke="#8a9599" strokeWidth="2" strokeDasharray="3 4" />
          </g>
        ))}
      </g>
      <g opacity={off}>
        {[[150, 170], [430, 230], [520, 150]].map(([x, y], i) => (
          <path key={i} d={`M${x} ${y - 12} L${x + 3} ${y - 3} L${x + 12} ${y} L${x + 3} ${y + 3} L${x} ${y + 12} L${x - 3} ${y + 3} L${x - 12} ${y} L${x - 3} ${y - 3} Z`} fill="#c6f36b" />
        ))}
      </g>
      <text x="24" y="372" className="as-label">{off > 0.5 ? 'Finish as it left the paint shop' : on > 0.5 ? 'Film takes handling and dust' : 'Freshly painted panel'}</text>
    </g>
  )
}

const tints: Record<AppStoryId, string> = { harness: '#e9eef0', masking: '#f6f1e2', sealing: '#e3f0fa', protection: '#e6f0fd' }

export function AppStoryArt({ id, p, label }: { id: AppStoryId; p: number; label: string }) {
  return (
    <svg viewBox="0 0 640 400" className="mb-appart" role="img" aria-label={label}>
      <rect width="640" height="400" fill={tints[id]} />
      {id === 'harness' && <Harness p={p} />}
      {id === 'masking' && <Masking p={p} />}
      {id === 'sealing' && <Sealing p={p} />}
      {id === 'protection' && <Protection p={p} />}
    </svg>
  )
}
