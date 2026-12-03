import { useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import { ChevronDown } from 'lucide-react'

export function Hero() {
  const ref = useRef<HTMLElement>(null)
  useEffect(() => {
    const el = ref.current
    if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    let raf = 0
    const on = () => {
      cancelAnimationFrame(raf)
      raf = requestAnimationFrame(() => el.style.setProperty('--hero-y', `${Math.min(window.scrollY, 900) * 0.18}px`))
    }
    window.addEventListener('scroll', on, { passive: true })
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('scroll', on)
    }
  }, [])

  return (
    <section ref={ref} className="mb-hero" aria-labelledby="hero-title">
      <div className="mb-hero__art" aria-hidden="true" />
      <span className="mb-tag mb-hero__tag">Illustrative artwork</span>
      <div className="mb-hero__copy">
        <p className="mb-eyebrow mb-hero__in" style={{ ['--d' as string]: '0ms' }}>Automotive adhesive tapes</p>
        <h1 id="hero-title" className="mb-hero__title">
          <span className="mb-hero__line"><span className="mb-hero__in" style={{ ['--d' as string]: '80ms' }}>Built to bond.</span></span>
          <span className="mb-hero__line">
            <span className="mb-hero__in" style={{ ['--d' as string]: '180ms' }}>
              Made to <span className="mb-tape-word">move.</span>
            </span>
          </span>
        </h1>
        <p className="mb-hero__lede mb-hero__in" style={{ ['--d' as string]: '300ms' }}>
          Automotive tapes for exterior trim, wiring harnesses, paint masking, sealing and surface protection.
        </p>
        <div className="mb-hero__actions mb-hero__in" style={{ ['--d' as string]: '400ms' }}>
          <a href="#chooser-title" className="mb-btn">Explore products</a>
          <Link to="/contact" className="mb-btn mb-btn--outline">Request a quote</Link>
        </div>
        <a href="#chooser-title" className="mb-peel mb-hero__in" style={{ ['--d' as string]: '520ms' }}>
          Scroll to explore <ChevronDown size={14} aria-hidden />
        </a>
      </div>
    </section>
  )
}
