import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, ArrowUpRight, Check, ExternalLink, FileText, MessageSquareText } from 'lucide-react'
import { productPhotos } from '../productPhotos.js'
import { usePublicCatalog, usePublicProduct } from '../CatalogData'
import type { Product } from '../content/site'
import { TapeRoll } from '../components/art/TapeRoll'
import { LinerCloseup } from '../components/art/LinerCloseup'
import { AppStoryArt } from '../components/art/AppStoryArt'
import { TrimDemo } from '../components/sections/TrimDemo'
import { AppStory, appStories } from '../components/sections/AppStory'
import { BuyerChecklist } from '../components/sections/ProductGuidance'
import { Enquiry } from '../components/sections/Enquiry'
import { AppIcon } from '../components/ui/AppIcon'
import { useReveal } from '../lib/hooks'
import { NotFound } from './Company'

function Media({ product }: { product: Product & { images?: string[] } }) {
  const photos = productPhotos(product)
  const last = product.story ? appStories[product.story].steps.length - 1 : 0
  return (
    <div className="mb-media">
      <figure className="mb-media__main">
        {photos.application ? <img className="mb-approved-image" src={photos.application} alt={product.name + ' in application'} /> : product.story ? (
          <AppStoryArt id={product.story} p={last} label={`${product.name} in application`} />
        ) : (
          <img src="/assets/motobond/trim-bond.webp" alt="Black exterior trim moulding on a forest green door panel" width="1536" height="1024" />
        )}
        <figcaption><span className="mb-tag">{photos.application ? photos.applicationLabel : 'Representative illustration'}</span> In application</figcaption>
      </figure>
      <figure className="mb-media__thumb" style={{ background: product.tint }}>
        {photos.roll || product.images?.[0] ? <img className="mb-approved-image" src={photos.roll || product.images[0]} alt={product.name + " roll"} loading="lazy" /> : <TapeRoll roll={product.roll} tail={false} />}
        <figcaption><span className="mb-tag">{photos.roll ? "Product photo" : product.images?.[0] ? "Catalogue image" : "Representative illustration"}</span> Roll</figcaption>
      </figure>
      <figure className="mb-media__thumb">
        {photos.material ? <img className="mb-approved-image" src={photos.material} alt={product.name + " material and liner close-up"} loading="lazy" /> : <LinerCloseup adhesive={product.adhesive} backing={product.roll.outer} />}
        <figcaption><span className="mb-tag">{photos.material ? photos.materialLabel : "Representative illustration"}</span> Adhesive and liner</figcaption>
      </figure>
    </div>
  )
}

export function ProductDetail() {
  const { slug } = useParams()
  const { products } = usePublicCatalog()
  const { product, pending, error, retry } = usePublicProduct(slug)
  if (pending) return <p className="mb-wrap mb-page" role="status">Loading tape details?</p>
  if (error && !product) return <section className="mb-wrap mb-page" role="alert"><p>{error}</p><button className="mb-btn" onClick={retry}>Retry</button></section>
  if (!product) return <NotFound />
  return <Detail key={product.slug} product={product} products={products} />
}

function Detail({product, products}) {
  const ref = useReveal<HTMLDivElement>()
  const related = products.filter((p) => p.slug !== product.slug).slice(0, 4)

  return (
    <div ref={ref} key={product.slug}>
      <section className="mb-pd-hero" style={{ ['--tint' as string]: product.tint }}>
        <div className="mb-wrap mb-pd-hero__grid">
          <div className="mb-pd-hero__copy" data-reveal>
            <Link to="/products" className="mb-back"><ArrowLeft size={16} aria-hidden /> All tape families</Link>
            <p className="mb-eyebrow mb-eyebrow--icon"><AppIcon slug={product.slug} size={18} /> {product.application}</p>
            <h1 className="mb-display mb-display--xl">{product.name}</h1>
            <h2 className="mb-pd-where-h">Where it goes</h2>
            <p className="mb-lede">{product.where}</p>
            <div className="mb-hero__actions mb-hero__actions--left">
              <a href="#contact" className="mb-btn"><MessageSquareText size={18} aria-hidden /> Request a quote for this tape</a>
              <a href="#specs" className="mb-btn mb-btn--text">Specs and data sheets</a>
            </div>
          </div>
          <div data-reveal><Media product={product} /></div>
        </div>
      </section>

      {product.story ? (
        <section id="where-it-goes" className="mb-pd-story" aria-label="How it is applied">
          <div className="mb-wrap"><AppStory id={product.story} headingLevel={2} showLink={false} /></div>
        </section>
      ) : (
        <TrimDemo compact />
      )}

      <section className="mb-pd-uses" aria-labelledby="uses-title">
        <div className="mb-wrap mb-split mb-split--top" data-reveal>
          <h2 id="uses-title" className="mb-display">Suitable uses</h2>
          <ul className="mb-checks">
            {(product.applications?.length ? product.applications : product.uses).map((u) => (
              <li key={u}><Check size={18} aria-hidden /> {u}</li>
            ))}
          </ul>
        </div>
      </section>

      <section className="mb-pd-check" aria-labelledby="check-title">
        <div className="mb-wrap mb-split mb-split--top" data-reveal>
          <div>
            <h2 id="check-title" className="mb-display">What to check before ordering</h2>
            <p className="mb-lede">Have these four details ready. They decide which grade we quote.</p>
          </div>
          <BuyerChecklist checks={product.checks} compact />
        </div>
      </section>

      <section id="specs" className="mb-specs" aria-labelledby="specs-title">
        <div className="mb-wrap">
          <h2 id="specs-title" className="mb-display" data-reveal>Specs and data sheets</h2>
          <div className="mb-specs__grid">
            <article className="mb-specs__card" data-reveal>
              <FileText size={24} aria-hidden />
              <h3>Motobond data sheet</h3>
              {product.specifications?.length ? <ul>{product.specifications.map(spec => <li key={spec}>{spec}</li>)}</ul> : <p>Ask for the data sheet for the exact grade to confirm construction, width, thickness and temperature limits.</p>}
              <a href="#enquiry" className="mb-arrow-link">Ask for the data sheet <ArrowUpRight size={16} aria-hidden /></a>
            </article>
            {product.reference ? (
              <article className="mb-specs__card mb-specs__card--ref" data-reveal>
                <p className="mb-tag mb-tag--outline">Manufacturer example</p>
                <h3>{product.reference.source}</h3>
                <strong>{product.reference.value}</strong>
                <p>{product.reference.label}. A published figure for a named manufacturer product, shown for reference. It is not a Motobond product claim.</p>
                <a href={product.reference.href} target="_blank" rel="noreferrer" className="mb-arrow-link">
                  {product.reference.linkText} <ExternalLink size={15} aria-hidden /><span className="mb-sr"> (opens in a new tab)</span>
                </a>
              </article>
            ) : (
              <article className="mb-specs__card mb-specs__card--muted" data-reveal>
                <h3>No published figures here yet</h3>
                <p>We only list specs that are backed by product documentation. Figures for this family will appear once the supporting data sheets are approved.</p>
              </article>
            )}
          </div>
        </div>
      </section>

      <Enquiry product={product.slug} />

      <section className="mb-related" aria-labelledby="related-title">
        <div className="mb-wrap">
          <h2 id="related-title" className="mb-h3">Other tape families</h2>
          <ul className="mb-related__list">
            {related.map((p) => (
              <li key={p.slug}>
                <Link to={`/products/${p.slug}`}>
                  <AppIcon slug={p.slug} size={20} className="mb-mega__icon" />
                  <span>{p.objective}</span>
                  <small>{p.name}</small>
                  <ArrowUpRight size={18} aria-hidden className="mb-related__arrow" />
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </div>
  )
}
