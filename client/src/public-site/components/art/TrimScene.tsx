import { clamp } from '../../lib/hooks'

type Slab = { x: number; y: number; w: number; dx: number; dy: number; h: number }

function slab({ x, y, w, dx, dy, h }: Slab) {
  return {
    top: `${x},${y} ${x + w},${y} ${x + w + dx},${y - dy} ${x + dx},${y - dy}`,
    front: `${x},${y} ${x + w},${y} ${x + w},${y + h} ${x},${y + h}`,
    side: `${x + w},${y} ${x + w + dx},${y - dy} ${x + w + dx},${y - dy + h} ${x + w},${y + h}`,
  }
}

const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2)

/**
 * Exploded technical illustration of an exterior trim joint.
 * `p` runs 0 → 2: 0 intact panel, 1 exploded view, 2 finished bond.
 */
export function TrimScene({ p }: { p: number }) {
  const e = ease(p <= 1 ? clamp(p) : clamp(2 - p))
  const bonded = ease(clamp(p - 1.4, 0, 0.6) / 0.6)
  const intact = ease(clamp(0.5 - p, 0, 0.5) / 0.5)

  // Panel: large forest-green body panel slab.
  const panel: Slab = { x: 30, y: 400, w: 540, dx: 120, dy: 126, h: 30 }
  const f0 = 0.38
  const fd = 0.26
  const sx = panel.x + panel.dx * f0 + 50
  const sy = panel.y - panel.dy * f0
  const w = 420
  const dx = panel.dx * fd
  const dy = panel.dy * fd
  const tapeH = 12 - bonded * 2
  const trimH = 26
  // Liner sits under the tape while exploded, then peels away and leaves before bonding.
  const away = clamp(p - 1)
  const linerO = p <= 1 ? e : clamp(1 - away * 1.8)
  const liner: Slab = { x: sx + 40 * e + away * 160, y: sy - 4 - (p <= 1 ? e : 1) * 70 + away * 30, w, dx, dy, h: 3 }
  const tape: Slab = { x: sx, y: sy - tapeH - e * 150, w, dx, dy, h: tapeH }
  const trim: Slab = { x: sx, y: sy - tapeH - trimH - e * 250, w, dx, dy, h: trimH }
  const P = slab(panel)
  const L = slab(liner)
  const T = slab(tape)
  const R = slab(trim)

  const label = (x: number, y: number, tx: number, text: string, sub: string, o: number) => (
    <g opacity={o} style={{ transition: 'opacity .3s' }}>
      <line x1={x} y1={y} x2={tx - 8} y2={y} stroke="#0f3d34" strokeWidth="1.2" strokeDasharray="3 4" />
      <circle cx={x} cy={y} r="4.5" fill="#c6f36b" stroke="#0f3d34" strokeWidth="1.5" />
      <text x={tx} y={y - 3} className="ts-label">{text}</text>
      <text x={tx} y={y + 15} className="ts-sub">{sub}</text>
    </g>
  )

  return (
    <svg viewBox="0 0 950 560" className="mb-trimscene" role="img" aria-label="Exterior trim joint: body panel, acrylic foam tape and trim moulding">
      <defs>
        <linearGradient id="ts-panel" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#2b6b52" />
          <stop offset=".45" stopColor="#174a39" />
          <stop offset="1" stopColor="#0c3227" />
        </linearGradient>
        <linearGradient id="ts-sheen" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#fff" stopOpacity="0" />
          <stop offset=".5" stopColor="#fff" stopOpacity=".22" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
        <linearGradient id="ts-trim" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#4a5257" />
          <stop offset="1" stopColor="#111619" />
        </linearGradient>
        <linearGradient id="ts-foam" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#3b4347" />
          <stop offset="1" stopColor="#272d30" />
        </linearGradient>
        <filter id="ts-shadow" x="-20%" y="-20%" width="140%" height="160%">
          <feGaussianBlur stdDeviation="10" />
        </filter>
      </defs>

      {/* ground shadow */}
      <ellipse cx="420" cy="470" rx="380" ry="34" fill="#0f3d34" opacity=".14" filter="url(#ts-shadow)" />

      {/* panel */}
      <polygon points={P.front} fill="#0a2a20" />
      <polygon points={P.side} fill="#08231b" />
      <polygon points={P.top} fill="url(#ts-panel)" />
      <polygon points={P.top} fill="url(#ts-sheen)" transform="translate(0 0)" opacity=".8" />
      <line x1={panel.x + 40} y1={panel.y - 18} x2={panel.x + panel.w - 40} y2={panel.y - 18} stroke="#fff" strokeOpacity=".08" strokeWidth="2" />

      {/* prepared bond line on the panel */}
      <polygon
        points={slab({ x: sx - 8, y: sy + 3, w: w + 16, dx: dx + 2, dy: dy + 6, h: 0 }).top}
        fill="#c6f36b"
        fillOpacity={0.18 * e}
        stroke="#c6f36b"
        strokeOpacity={e}
        strokeDasharray="6 6"
        strokeWidth="1.6"
      />

      {/* shadow of floating parts */}
      <polygon points={slab({ x: sx, y: sy, w, dx, dy, h: 0 }).top} fill="#000" opacity={0.25 - e * 0.12} />

      {/* liner, peeled away in exploded view */}
      <g opacity={linerO}>
        <polygon points={L.front} fill="#8cc63f" />
        <polygon points={L.side} fill="#6fa52c" />
        <polygon points={L.top} fill="#c6f36b" />
        {/* curled, peeling corner */}
        <path d={`M${liner.x} ${liner.y} C ${liner.x - 26} ${liner.y - 6}, ${liner.x - 34} ${liner.y - 34}, ${liner.x - 12} ${liner.y - 44} L ${liner.x + dx - 12} ${liner.y - dy - 44} C ${liner.x + dx - 34} ${liner.y - dy - 34}, ${liner.x + dx - 26} ${liner.y - dy - 6}, ${liner.x + dx} ${liner.y - dy} Z`} fill="#b5e25a" />
      </g>

      {/* acrylic foam tape */}
      <polygon points={T.front} fill="#1d2326" />
      <polygon points={T.side} fill="#15191b" />
      <polygon points={T.top} fill="url(#ts-foam)" />
      {/* foam cell texture */}
      <g opacity={0.5 * e}>
        {Array.from({ length: 24 }, (_, i) => (
          <circle key={i} cx={tape.x + 10 + i * 17.3} cy={tape.y + tapeH / 2} r="1.6" fill="#7d878c" />
        ))}
      </g>

      {/* trim moulding */}
      <polygon points={R.front} fill="url(#ts-trim)" />
      <polygon points={R.side} fill="#0c1012" />
      <polygon points={R.top} fill="#2a3236" />
      <polygon points={slab({ ...trim, x: trim.x + 6, w: trim.w - 12, dx: trim.dx * 0.4, dy: trim.dy * 0.4 }).top} fill="#fff" opacity=".18" transform={`translate(${trim.dx * 0.3} ${-trim.dy * 0.3})`} />
      <line x1={trim.x + 4} y1={trim.y + 3} x2={trim.x + trim.w - 4} y2={trim.y + 3} stroke="#fff" strokeOpacity=".45" strokeWidth="1.5" />

      {/* pressure arrows for finished bond */}
      <g opacity={bonded} stroke="#006d42" strokeWidth="3" strokeLinecap="round" fill="none">
        {[0.15, 0.4, 0.65, 0.9].map((f) => {
          const ax = trim.x + trim.w * f + dx / 2
          const ay = trim.y - dy / 2 - 16
          return (
            <g key={f} transform={`translate(0 ${(1 - bonded) * -14})`}>
              <line x1={ax} y1={ay - 46} x2={ax} y2={ay} />
              <path d={`M${ax - 8} ${ay - 9} L${ax} ${ay} L${ax + 8} ${ay - 9}`} />
            </g>
          )
        })}
      </g>
      {/* bond line glow */}
      <line x1={sx} y1={sy} x2={sx + w} y2={sy} stroke="#c6f36b" strokeWidth="4" opacity={bonded} />

      {label(trim.x + trim.w + dx + 6, trim.y - dy / 2 + 8, 720, 'Exterior trim', 'Moulding, emblem or spoiler', e)}
      {label(tape.x + tape.w + dx + 6, tape.y - dy / 2 + 4, 720, 'Acrylic foam tape', 'Adhesive on both faces', e)}
      {label(Math.min(liner.x + liner.w + dx + 2, 712), liner.y - dy / 2 + 10, 720, 'Release liner', 'Peeled off before bonding', linerO)}
      {label(panel.x + panel.w + panel.dx * 0.5, panel.y - panel.dy * 0.5 + 6, 720, 'Painted body panel', 'Substrate: clean, prepared bond line', e)}

      {label(trim.x + trim.w + dx + 6, trim.y - dy / 2 + 8, 720, 'No visible fixings', 'Clean exterior surface', bonded)}
      {label(sx + w + dx / 2, sy - 2, 720, 'Continuous bond line', 'Load spread along the trim', bonded)}

      <g opacity={intact}>
        <text x="40" y="510" className="ts-sub">Door skin with side moulding, as fitted</text>
      </g>
    </svg>
  )
}
