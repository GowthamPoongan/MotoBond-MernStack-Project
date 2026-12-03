// Motobond mark recreated from the approved brand CSS (lime M with green stroke).
export function BrandMark({ className = '' }: { className?: string }) {
  const pt = (s: string) =>
    s.split(' ').map((p) => p.split(',').map(Number)).map(([x, y]) => `${x},${(y * 0.41).toFixed(1)}`).join(' ')
  return (
    <svg className={className} viewBox="0 0 100 41" aria-hidden="true">
      <polygon fill="#6ad01a" points={pt('0,100 23,0 44,0 53,47 64,0 82,0 100,100 78,100 70,54 57,100 41,100 31,49 19,100')} />
      <polygon fill="#007341" points={pt('41,100 64,0 82,0 57,100')} />
    </svg>
  )
}

export function Wordmark({ size = 'md' }: { size?: 'md' | 'xl' }) {
  return (
    <span className={`mb-wordmark mb-wordmark--${size}`}>
      <BrandMark className="mb-wordmark__mark" />
      <span className="mb-wordmark__text">
        MOTOBOND
        <small>INDUSTRIES</small>
      </span>
    </span>
  )
}
