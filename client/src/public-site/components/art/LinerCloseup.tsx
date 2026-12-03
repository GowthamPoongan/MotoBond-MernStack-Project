import type { Product } from '../../content/site'

/** Close-up of adhesive face with the release liner peeling back. */
export function LinerCloseup({ adhesive, backing }: { adhesive: Product['adhesive']; backing: string }) {
  return (
    <svg viewBox="0 0 320 240" role="img" aria-label="Close-up of the adhesive face with the release liner peeling back" className="mb-liner">
      <rect width="320" height="240" fill="#f3f6f4" />
      <path d="M20 170 L 230 120 L 300 150 L 90 200 Z" fill={backing} />
      <path d="M20 170 L 90 200 V 212 L 20 182 Z" fill="#000" opacity=".25" />
      <path d="M20 160 L 230 110 L 300 140 L 90 190 Z" fill={adhesive.face} />
      {Array.from({ length: 40 }, (_, i) => (
        <circle key={i} cx={40 + ((i * 37) % 230)} cy={150 + ((i * 13) % 34) - ((i * 37) % 230) * 0.22} r="1.4" fill="#fff" opacity=".35" />
      ))}
      <path d="M140 136 L 230 110 L 300 140 L 210 166 Z" fill={adhesive.liner} />
      <path d="M140 136 C 150 80, 200 52, 250 50 L 300 74 C 252 78, 220 108, 210 166 Z" fill={adhesive.liner} />
      <path d="M140 136 C 150 80, 200 52, 250 50" stroke="#000" strokeOpacity=".15" strokeWidth="2" fill="none" />
      <text x="20" y="34" className="as-sub">Adhesive face</text>
      <text x="212" y="34" className="as-sub">Release liner</text>
    </svg>
  )
}
