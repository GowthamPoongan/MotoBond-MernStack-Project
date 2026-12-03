import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import { usePublicCatalog } from '../../CatalogData'
import { AppIcon } from '../ui/AppIcon'
import { useReveal } from '../../lib/hooks'

/** Five application choices surfaced right after the hero. */
export function ApplicationChooser() {
  const { products } = usePublicCatalog()
  const ref = useReveal<HTMLElement>()
  return (
    <section ref={ref} className="mb-chooser" aria-labelledby="chooser-title">
      <div className="mb-wrap">
        <div className="mb-chooser__head" data-reveal>
          <h2 id="chooser-title" className="mb-h2">What tape do I need?</h2>
          <p className="mb-lede">Start with the job. Each choice opens the tape family, where it goes and what to check before you order.</p>
        </div>
        <ul className="mb-chooser__list">
          {products.map((p, i) => (
            <li key={p.slug} data-reveal style={{ ['--d' as string]: `${i * 60}ms` }}>
              <Link to={`/products/${p.slug}`} className="mb-choice">
                <span className="mb-choice__icon"><AppIcon slug={p.slug} size={22} /></span>
                <span className="mb-choice__text">
                  <strong>{p.objective}</strong>
                  <small>{p.name}</small>
                </span>
                <ArrowRight className="mb-choice__arrow" size={18} aria-hidden />
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
