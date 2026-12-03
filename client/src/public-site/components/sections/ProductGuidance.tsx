import { useRef, useState, type KeyboardEvent } from 'react'
import { Link } from 'react-router-dom'
import { CircleCheck, MessageSquareText } from 'lucide-react'
import { AppStory, appStories } from './AppStory'
import { checklist, type AppStoryId } from '../../content/site'
import { useReveal } from '../../lib/hooks'

const ids = Object.keys(appStories) as AppStoryId[]
const tabLabels: Record<AppStoryId, string> = { harness: 'Wire harnesses', masking: 'Paint masking', sealing: 'Sealing', protection: 'Surface protection' }

export function BuyerChecklist({ checks, compact = false }: { checks?: Record<string, string>; compact?: boolean }) {
  return (
    <ol className={`mb-checklist ${compact ? 'is-compact' : ''}`}>
      {checklist.map((c) => (
        <li key={c.id}>
          <CircleCheck size={22} aria-hidden />
          <div>
            <h3>{c.title}</h3>
            <p>{checks?.[c.id] ?? c.body}</p>
          </div>
        </li>
      ))}
    </ol>
  )
}

export function ProductGuidance() {
  const [tab, setTab] = useState<AppStoryId>('harness')
  const tabsRef = useRef<(HTMLButtonElement | null)[]>([])
  const ref = useReveal<HTMLElement>()

  const onKey = (e: KeyboardEvent) => {
    const i = ids.indexOf(tab)
    let next = i
    if (e.key === 'ArrowRight') next = (i + 1) % ids.length
    else if (e.key === 'ArrowLeft') next = (i - 1 + ids.length) % ids.length
    else if (e.key === 'Home') next = 0
    else if (e.key === 'End') next = ids.length - 1
    else return
    e.preventDefault()
    setTab(ids[next])
    tabsRef.current[next]?.focus()
  }

  return (
    <section ref={ref} className="mb-guidance" aria-labelledby="guidance-title">
      <div className="mb-wrap">
        <div className="mb-split" data-reveal>
          <div>
            <p className="mb-eyebrow">Product guidance</p>
            <h2 id="guidance-title" className="mb-display">Where each tape goes.</h2>
          </div>
          <p className="mb-lede">Step through how each application works on the vehicle. Use the buttons or the arrow keys.</p>
        </div>
        <div className="mb-tabs" role="tablist" aria-label="Applications" onKeyDown={onKey} data-reveal>
          {ids.map((id, i) => (
            <button
              key={id}
              ref={(el) => { tabsRef.current[i] = el }}
              role="tab"
              id={`tab-${id}`}
              aria-selected={tab === id}
              aria-controls={`panel-${id}`}
              tabIndex={tab === id ? 0 : -1}
              className="mb-tab"
              onClick={() => setTab(id)}
            >
              {tabLabels[id]}
            </button>
          ))}
        </div>
        <div role="tabpanel" id={`panel-${tab}`} aria-labelledby={`tab-${tab}`} className="mb-tabpanel" data-reveal>
          <AppStory key={tab} id={tab} />
        </div>

        <div className="mb-specify" data-reveal>
          <div>
            <h2 className="mb-h2">What do I need to specify?</h2>
            <p className="mb-lede">Four details let us recommend a grade and send the right data sheet with your quote.</p>
            <Link to="/contact" className="mb-btn"><MessageSquareText size={18} aria-hidden /> Request a quote</Link>
          </div>
          <BuyerChecklist />
        </div>
      </div>
    </section>
  )
}
