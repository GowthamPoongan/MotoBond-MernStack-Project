import { ProductDiscovery } from '../components/sections/ProductDiscovery'
import { Hero } from '../components/sections/Hero'
import { ApplicationChooser } from '../components/sections/ApplicationChooser'
import { TrimDemo } from '../components/sections/TrimDemo'
import { AssemblyIntro, AssemblyStory } from '../components/sections/AssemblyStory'
import { ProductGuidance } from '../components/sections/ProductGuidance'
import { ManufacturerData } from '../components/sections/Capabilities'
import { Enquiry } from '../components/sections/Enquiry'

// Order: hero → choose by application → flagship trim → six conditions → guidance → data → enquiry.
export function Home() {
  return (
    <>
      <Hero />
      <ApplicationChooser />
      <TrimDemo />
      <section className="mb-section-intro" aria-label="Operating conditions">
        <AssemblyIntro />
      </section>
      <AssemblyStory />
      <ProductDiscovery />
      <ProductGuidance />
      <ManufacturerData />
      <Enquiry />
    </>
  )
}
