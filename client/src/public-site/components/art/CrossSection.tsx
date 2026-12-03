/** Before/after cross-sections for tape advantages. */
export function CrossSection({ kind }: { kind: 'hardware' | 'finish' | 'stress' }) {
  const label = { hardware: 'Screw fixing compared with a tape bond', finish: 'Visible fastener head compared with a concealed bond', stress: 'Point loads compared with a continuous bond' }[kind]
  return (
    <svg viewBox="0 0 360 170" className="mb-xsec" role="img" aria-label={label}>
      {/* left: mechanical */}
      <g>
        <rect x="14" y="98" width="150" height="20" rx="3" fill="#174a39" />
        <rect x="14" y="70" width="150" height="22" rx="3" fill="#2a3236" />
        {kind === 'hardware' && (
          <g fill="#9aa5aa">
            <rect x="82" y="56" width="16" height="10" rx="2" />
            <rect x="86" y="64" width="8" height="66" />
            {[0, 1, 2, 3, 4].map((i) => <rect key={i} x="84" y={74 + i * 11} width="12" height="3" />)}
          </g>
        )}
        {kind === 'finish' && (
          <g>
            <path d="M74 70 q 16 -16 32 0 z" fill="#b7c1c6" />
            <rect x="86" y="70" width="8" height="54" fill="#9aa5aa" />
            <circle cx="90" cy="62" r="20" fill="none" stroke="#e5484d" strokeWidth="2" strokeDasharray="4 4" />
          </g>
        )}
        {kind === 'stress' && (
          <g>
            {[44, 134].map((x) => (
              <g key={x}>
                <rect x={x - 4} y="66" width="8" height="58" fill="#9aa5aa" />
                <path d={`M${x} 120 l -22 22 M${x} 120 l 22 22 M${x} 120 v 30`} stroke="#e5484d" strokeWidth="2.5" />
              </g>
            ))}
          </g>
        )}
        <text x="14" y="30" className="xs-cap">Mechanical</text>
      </g>
      {/* right: bonded */}
      <g>
        <rect x="196" y="98" width="150" height="20" rx="3" fill="#174a39" />
        <rect x="196" y="90" width="150" height="8" fill="#3b4347" />
        <rect x="196" y="64" width="150" height="26" rx="3" fill="#2a3236" />
        <rect x="196" y="95" width="150" height="3" fill="#c6f36b" />
        {kind === 'stress' &&
          Array.from({ length: 9 }, (_, i) => (
            <line key={i} x1={204 + i * 17} y1="122" x2={204 + i * 17} y2="142" stroke="#006d42" strokeWidth="2.5" strokeLinecap="round" />
          ))}
        {kind === 'finish' && <path d="M200 60 h142" stroke="#c6f36b" strokeWidth="2" strokeDasharray="4 4" />}
        <text x="196" y="30" className="xs-cap xs-cap--on">Bonded</text>
      </g>
    </svg>
  )
}
