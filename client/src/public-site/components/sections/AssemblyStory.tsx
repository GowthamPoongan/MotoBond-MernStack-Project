import { useEffect, useRef, useState } from 'react'
import { ConditionArt } from '../art/ConditionArt'
import { story } from '../../content/site'
import { usePublicCatalog } from '../../CatalogData'
import { useReveal } from '../../lib/hooks'

export function AssemblyIntro({ as: Tag = 'h2' }: { as?: 'h1' | 'h2' }) {
  const { copy } = usePublicCatalog()
  const ref = useReveal<HTMLDivElement>()
  return (
    <div ref={ref} className="mb-wrap mb-split" data-reveal>
      <div>
        <p className="mb-eyebrow">Six operating conditions</p>
        <Tag className="mb-display">Six conditions. One assembly line.</Tag>
      </div>
      <p className="mb-lede">{copy.intro}</p>
    </div>
  )
}

export function AssemblyStory() {
  const [{ active, prev }, setSlide] = useState({ active: 0, prev: -1 })
  const refs = useRef<(HTMLElement | null)[]>([])
  const revealRef = useReveal<HTMLDivElement>()

  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (!e.isIntersecting) return
          const next = Number((e.target as HTMLElement).dataset.index)
          setSlide((state) => (state.active === next ? state : { active: next, prev: state.active }))
        })
      },
      { rootMargin: '-38% 0px -38% 0px' },
    )
    refs.current.forEach((el) => el && io.observe(el))
    return () => io.disconnect()
  }, [])

  useEffect(() => {
    if (prev < 0) return
    const timer = window.setTimeout(() => setSlide((state) => ({ ...state, prev: -1 })), 780)
    return () => window.clearTimeout(timer)
  }, [active, prev])

  return (
    <section className="mb-story" aria-label="Assembly conditions">
      <div ref={revealRef} className="mb-wrap mb-story__grid">
        <div className="mb-story__visual" aria-hidden="true">
          {story.map((s, i) => (
            <div key={s.id} className="mb-story__frame" data-current={i === active} data-prev={i === prev && i !== active}>
              <ConditionArt id={s.id} tint={s.tint} label={s.label} />
            </div>
          ))}
          <div key={active} className="mb-story__caption">
            <span>{story[active].label}</span>
            <span>{active + 1} / {story.length}</span>
          </div>
          <div className="mb-story__bar"><span style={{ transform: `scaleX(${(active + 1) / story.length})` }} /></div>
        </div>
        <ol className="mb-story__list">
          {story.map((s, i) => (
            <li key={s.id} ref={(el) => { refs.current[i] = el }} data-index={i} className="mb-story__item" data-active={i === active}>
              <div className="mb-story__mobile-art">
                <ConditionArt id={s.id} tint={s.tint} label={s.label} />
              </div>
              <div data-reveal>
                <p className="mb-chip" style={{ background: s.tint }}>{s.label}</p>
                <h3>{s.title}</h3>
                <p>{s.body}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
