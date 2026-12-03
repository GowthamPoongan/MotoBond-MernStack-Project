import { ExternalLink } from 'lucide-react'
import { CrossSection } from '../art/CrossSection'
import { benefits, manufacturerData } from '../../content/site'
import { useReveal } from '../../lib/hooks'

export function Capabilities({ as: Tag = 'h2' }: { as?: 'h1' | 'h2' }) {
  const ref = useReveal<HTMLElement>()
  return (
    <section ref={ref} className="mb-caps" aria-labelledby="caps-title">
      <div className="mb-wrap">
        <div className="mb-split" data-reveal>
          <div>
            <p className="mb-eyebrow">Why manufacturers use tape</p>
            <Tag id="caps-title" className="mb-display">More ways to hold it together.</Tag>
          </div>
          <p className="mb-lede">Three advantages of a bonded joint, shown in section against a mechanical fixing.</p>
        </div>
        <div className="mb-caps__grid">
          {benefits.map((b, i) => (
            <article key={b.id} className="mb-cap" data-reveal style={{ ['--d' as string]: `${i * 90}ms` }}>
              <CrossSection kind={b.id} />
              <h3>{b.title}</h3>
              <p>{b.body}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}

export function ManufacturerData() {
  const ref = useReveal<HTMLElement>()
  return (
    <section ref={ref} className="mb-data" aria-labelledby="data-title">
      <div className="mb-wrap">
        <div data-reveal>
          <p className="mb-eyebrow">Manufacturer data</p>
          <h2 id="data-title" className="mb-display">Performance in numbers.</h2>
          <p className="mb-lede mb-data__note">Examples from manufacturer data sheets, shown for reference. They are not Motobond product claims. Ratings depend on the specific tape and test conditions.</p>
        </div>
        <div className="mb-data__grid">
          {manufacturerData.map((m) => (
            <article key={m.source} className="mb-metric" data-reveal>
              <h3>{m.source}</h3>
              <strong>{m.value}</strong>
              <p>{m.label}</p>
              <a href={m.href} target="_blank" rel="noreferrer">
                {m.linkText} <ExternalLink size={14} aria-hidden /><span className="mb-sr"> (opens in a new tab)</span>
              </a>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}
