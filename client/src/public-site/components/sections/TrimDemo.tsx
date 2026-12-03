import { useCallback, useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import { TrimScene } from '../art/TrimScene'
import { StepControls } from '../ui/StepControls'
import { clamp, useMedia, useTween } from '../../lib/hooks'
import { usePublicCatalog } from '../../CatalogData'

const stages = [
  {
    label: 'Panel',
    title: 'A trim line with nothing to hide.',
    body: 'An exterior moulding on a painted door skin. What the driver sees is a clean, continuous line, with no screw heads and no clips through the paint.',
  },
  {
    label: 'Exploded',
    title: 'Four layers, one joint.',
    body: 'The painted panel is the substrate, cleaned and prepared along the bond line. Double-sided acrylic foam tape sits between it and the trim. Its release liner protects the adhesive and is peeled off just before the trim goes on.',
  },
  {
    label: 'Bonded',
    title: 'Liner off. Pressed once.',
    body: 'With the liner removed, firm and even pressure lets the foam conform to both surfaces. The bond runs the length of the trim instead of sitting at a few fixing points.',
  },
]

// Scroll progress (0–1) → scene position (0–2), with holds so each stage pauses.
const keyframes: [number, number][] = [[0, 0], [0.18, 0], [0.42, 1], [0.58, 1], [0.82, 2], [1, 2]]
const stageAnchor = [0.08, 0.5, 0.92]
function mapProgress(t: number) {
  for (let i = 1; i < keyframes.length; i++) {
    const [a, va] = keyframes[i - 1]
    const [b, vb] = keyframes[i]
    if (t <= b) return va + (vb - va) * ((t - a) / (b - a || 1))
  }
  return 2
}

export function TrimDemo({ compact = false }: { compact?: boolean }) {
  const { products } = usePublicCatalog()
  const exteriorTrim = products.find(product => product.slug === "double-sided-acrylic-foam-tape")
  const canPin = useMedia('(min-width: 960px) and (min-height: 640px) and (prefers-reduced-motion: no-preference)')
  const pinned = canPin && !compact
  const sectionRef = useRef<HTMLElement>(null)
  const [scrollP, setScrollP] = useState(0)
  const [manual, setManual] = useState(0)
  const tweened = useTween(manual)
  const p = pinned ? scrollP : tweened

  useEffect(() => {
    if (!pinned) return
    let raf = 0
    const on = () => {
      cancelAnimationFrame(raf)
      raf = requestAnimationFrame(() => {
        const el = sectionRef.current
        if (!el) return
        const r = el.getBoundingClientRect()
        setScrollP(mapProgress(clamp(-r.top / (r.height - window.innerHeight))))
      })
    }
    on()
    window.addEventListener('scroll', on, { passive: true })
    window.addEventListener('resize', on)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('scroll', on)
      window.removeEventListener('resize', on)
    }
  }, [pinned])

  const active = pinned ? Math.round(p) : manual

  const goTo = useCallback(
    (i: number) => {
      if (pinned && sectionRef.current) {
        const el = sectionRef.current
        const top = el.getBoundingClientRect().top + window.scrollY
        window.scrollTo({ top: top + stageAnchor[i] * (el.offsetHeight - window.innerHeight), behavior: 'smooth' })
      } else setManual(i)
    },
    [pinned],
  )

  return (
    <section id={compact ? 'where-it-goes' : 'demo'} ref={sectionRef} className={`mb-demo ${pinned ? 'is-pinned' : ''} ${compact ? 'is-compact' : ''}`} aria-labelledby="demo-title">
      <div className="mb-demo__stick">
        <div className="mb-demo__panel">
          <div className="mb-demo__copy">
            <p className="mb-eyebrow">{compact ? 'Where it goes' : 'Where does it go? Exterior trim'}</p>
            <h2 id="demo-title" className="mb-demo__title">Trim, tape and painted panel.</h2>
            <div className="mb-demo__controls">
              <StepControls steps={stages.map((s) => s.label)} active={active} onGo={goTo} label="Demonstration steps" />
            </div>
            <div className="mb-demo__stages" aria-live="polite">
              {stages.map((s, i) => (
                <article key={s.label} className="mb-demo__stage" data-active={i === active} aria-hidden={i !== active}>
                  <h3>{s.title}</h3>
                  <p>{s.body}</p>
                </article>
              ))}
            </div>
            <div className="mb-demo__progress" aria-hidden="true">
              <span style={{ transform: `scaleX(${p / 2})` }} />
            </div>
            {!compact && exteriorTrim && (
              <Link to="/products/double-sided-acrylic-foam-tape" className="mb-arrow-link mb-demo__link">
                {exteriorTrim.name} <ArrowRight size={16} aria-hidden />
              </Link>
            )}
          </div>
          <div className="mb-demo__art">
            <TrimScene p={p} />
            <span className="mb-tag">Illustration</span>
          </div>
        </div>
      </div>
    </section>
  )
}
