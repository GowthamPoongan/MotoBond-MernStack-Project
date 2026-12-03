import { Link } from 'react-router-dom'
import { ArrowUpRight } from 'lucide-react'
import { TapeRoll } from '../art/TapeRoll'
import { AppIcon } from '../ui/AppIcon'
import { productPhotos } from '../../productPhotos.js'
import { usePublicCatalog } from '../../CatalogData'
import { useReveal } from '../../lib/hooks'

export function ProductDiscovery({ as: Tag = 'h2' }: { as?: 'h1' | 'h2' }) {
  const { products } = usePublicCatalog()
  const ref = useReveal<HTMLElement>()
  return (
    <section ref={ref} id="products" className="mb-discovery" aria-labelledby="discovery-title">
      <div className="mb-wrap">
        <div className="mb-split" data-reveal>
          <div>
            <p className="mb-eyebrow">Tape families</p>
            <Tag id="discovery-title" className="mb-display">Find your tape.</Tag>
          </div>
          <p className="mb-lede">Start with the job. Each tape family links to application visuals, use cases and technical information.</p>
        </div>
        <ul className="mb-cards">
          {products.map((p, i) => {
            const image = productPhotos(p).card
            return (
            <li key={p.slug} data-reveal style={{ ['--d' as string]: `${i * 70}ms` }} className={i === 0 ? 'mb-card--lead' : ''}>
              <Link to={`/products/${p.slug}`} className="mb-card" style={{ ['--tint' as string]: p.tint }}>
                <div className="mb-card__art">{image ? <><img className="mb-approved-image" src={image.src} alt={image.label + " of " + p.name} loading="lazy" /><span className="mb-tag">{image.label}</span></> : <><TapeRoll roll={p.roll} /><span className="mb-tag">Representative illustration</span></>}</div>
                <div className="mb-card__copy">
                  <p className="mb-card__family"><AppIcon slug={p.slug} size={16} /> {p.application}</p>
                  <h3>{p.objective}</h3>
                  <p className="mb-card__name">{p.name}</p>
                  <p>{p.summary}</p>
                  <span className="mb-card__cta">View details <ArrowUpRight size={16} aria-hidden /></span>
                </div>
              </Link>
            </li>
          )})}
        </ul>
      </div>
    </section>
  )
}
