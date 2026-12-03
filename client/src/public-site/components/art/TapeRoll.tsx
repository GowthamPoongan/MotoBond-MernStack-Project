import { useId } from 'react'
import type { Product } from '../../content/site'

/** Original tape-roll illustration, colour-driven by product family. */
export function TapeRoll({ roll, className = '', tail = true }: { roll: Product['roll']; className?: string; tail?: boolean }) {
  const id = useId()
  return (
    <svg className={className} viewBox="0 0 320 240" aria-hidden="true">
      <defs>
        <linearGradient id={`rf-${id}`} x1="0" x2="1" y1="0" y2="1">
          <stop offset="0" stopColor={roll.edge} />
          <stop offset=".55" stopColor={roll.outer} />
          <stop offset="1" stopColor={roll.inner} />
        </linearGradient>
        <radialGradient id={`rs-${id}`} cx=".5" cy=".5" r=".5">
          <stop offset="0" stopColor="#000" stopOpacity=".22" />
          <stop offset="1" stopColor="#000" stopOpacity="0" />
        </radialGradient>
      </defs>
      <ellipse cx="150" cy="214" rx="120" ry="14" fill={`url(#rs-${id})`} />
      {tail && (
        <path d="M196 196 C 240 204, 272 214, 312 206 L 312 222 C 270 230, 236 222, 190 212 Z" fill={roll.outer} opacity=".92" />
      )}
      {/* side band */}
      <path d="M80 40 h120 a70 86 0 0 1 0 172 h-120 z" fill={roll.inner} />
      <ellipse cx="200" cy="126" rx="70" ry="86" fill={`url(#rf-${id})`} />
      <ellipse cx="80" cy="126" rx="70" ry="86" fill={`url(#rf-${id})`} />
      <ellipse cx="80" cy="126" rx="70" ry="86" fill="none" stroke="#fff" strokeOpacity=".18" strokeWidth="2" />
      {/* layered rings */}
      {[60, 50, 42].map((r, i) => (
        <ellipse key={r} cx="80" cy="126" rx={r * 0.81} ry={r} fill="none" stroke="#fff" strokeOpacity={0.06 + i * 0.03} />
      ))}
      <ellipse cx="80" cy="126" rx="31" ry="39" fill={roll.core ?? '#e9dcc4'} />
      <ellipse cx="80" cy="126" rx="25" ry="32" fill="#f7f3ea" />
      <path d="M58 104 a25 32 0 0 1 32 -9" stroke="#c9b897" strokeWidth="3" fill="none" />
      <path d="M30 70 C 50 50, 80 44, 104 52" stroke="#fff" strokeOpacity=".35" strokeWidth="6" strokeLinecap="round" fill="none" />
    </svg>
  )
}
