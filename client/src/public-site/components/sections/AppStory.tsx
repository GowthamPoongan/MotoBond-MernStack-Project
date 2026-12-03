import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import { AppStoryArt } from '../art/AppStoryArt'
import { StepControls } from '../ui/StepControls'
import type { AppStoryId } from '../../content/site'
import { usePublicCatalog } from '../../CatalogData'
import { useTween } from '../../lib/hooks'

export const appStories: Record<AppStoryId, { title: string; steps: { label: string; body: string }[] }> = {
  harness: {
    title: 'Wrapping a harness',
    steps: [
      { label: 'Loose wires', body: 'Unwrapped wires can rub on sheet-metal edges and knock against trim as the vehicle moves.' },
      { label: 'Wrapped', body: 'A spiral wrap of harness tape bundles the loom and can help reduce abrasion and rattle behind panels.' },
    ],
  },
  masking: {
    title: 'Masking a paint edge',
    steps: [
      { label: 'Masked', body: 'Tape follows the paint line, and masking paper covers the area that must stay as it is.' },
      { label: 'Painted', body: 'The next coat goes on over the tape. The tape has to hold its edge through spraying and any bake.' },
      { label: 'Peeled', body: 'Removed at the right time, the tape leaves a clean edge between the two finishes.' },
    ],
  },
  sealing: {
    title: 'Sealing a seam',
    steps: [
      { label: 'Open seam', body: 'Where two panels overlap, the step between them can let water, dust or air through to the cabin side.' },
      { label: 'Sealed', body: 'Sealing tape laid over the seam closes that path, so moisture stays on the outside.' },
    ],
  },
  protection: {
    title: 'Protecting a finished panel',
    steps: [
      { label: 'Finished', body: 'A freshly painted panel still has assembly, storage and transport ahead of it.' },
      { label: 'Film on', body: 'Protection film covers the finish and takes dust, knocks and handling marks in its place.' },
      { label: 'Removed', body: 'At handover the film is peeled away. Match the film to the paint and to how long it stays on.' },
    ],
  },
}

export function AppStory({ id, headingLevel = 3, showLink = true }: { id: AppStoryId; headingLevel?: 2 | 3; showLink?: boolean }) {
  const story = appStories[id]
  const [active, setActive] = useState(0)
  const p = useTween(active)
  const { products } = usePublicCatalog()
  const product = products.find((x) => x.story === id)
  const H = headingLevel === 2 ? 'h2' : 'h3'
  return (
    <div className="mb-appstory">
      <div className="mb-appstory__art">
        <AppStoryArt id={id} p={p} label={`${story.title}: ${story.steps[active].label}`} />
        <span className="mb-tag">Illustration</span>
      </div>
      <div className="mb-appstory__copy">
        <H className="mb-appstory__title">{story.title}</H>
        <StepControls steps={story.steps.map((s) => s.label)} active={active} onGo={setActive} label={`${story.title} steps`} />
        <p className="mb-appstory__body" aria-live="polite">
          <strong>{active + 1}. {story.steps[active].label}.</strong> {story.steps[active].body}
        </p>
        {showLink && product && (
          <Link to={`/products/${product.slug}`} className="mb-arrow-link">
            {product.name} <ArrowRight size={16} aria-hidden />
          </Link>
        )}
      </div>
    </div>
  )
}
