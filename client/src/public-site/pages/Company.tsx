import type { ReactNode } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { AssemblyIntro, AssemblyStory } from '../components/sections/AssemblyStory'
import { ProductDiscovery } from '../components/sections/ProductDiscovery'
import { Capabilities, ManufacturerData } from '../components/sections/Capabilities'
import { Enquiry } from '../components/sections/Enquiry'
import { usePublicCatalog } from '../CatalogData'

function PageHead({ eyebrow, title, children }: { eyebrow: string; title: string; children?: ReactNode }) {
  return (
    <section className="mb-pagehead">
      <div className="mb-wrap">
        <p className="mb-eyebrow">{eyebrow}</p>
        <h1 className="mb-display mb-display--xl">{title}</h1>
        {children}
      </div>
    </section>
  )
}

export const ProductsPage = () => (
  <div className="mb-page">
    <ProductDiscovery as="h1" />
  </div>
)

export const IndustriesPage = () => (
  <div className="mb-page">
    <PageHead eyebrow="Industries" title="Automotive applications" />
    <AssemblyIntro />
    <AssemblyStory />
  </div>
)

export const CapabilitiesPage = () => (
  <div className="mb-page">
    <Capabilities as="h1" />
    <ManufacturerData />
  </div>
)

export function AboutPage() {
  const { copy } = usePublicCatalog()
  return (
  <div className="mb-page">
    <PageHead eyebrow="About Motobond Industries" title="Automotive adhesive tape supply.">
      <p className="mb-lede">Motobond Industries supplies adhesive tape solutions for Tier 1 and Tier 2 automotive suppliers. {copy.intro}</p>
      <Link to="/products" className="mb-btn">Explore products</Link>
    </PageHead>
  </div>
)

}

export function ContactPage() {
  const [params] = useSearchParams()
  const slug = params.get('product') ?? undefined
  return (
    <div className="mb-page mb-page--flush">
      <Enquiry as="h1" product={slug} />
    </div>
  )
}

export const NotFound = () => (
  <div className="mb-page">
    <PageHead eyebrow="404" title="Page not found">
      <Link to="/" className="mb-btn">Back to Motobond</Link>
    </PageHead>
  </div>
)
