import type { KeyboardEvent } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'

/** Previous / named steps / next. Arrow keys move between steps. */
export function StepControls({ steps, active, onGo, label }: { steps: string[]; active: number; onGo: (i: number) => void; label: string }) {
  const last = steps.length - 1
  const go = (i: number) => onGo(Math.max(0, Math.min(last, i)))
  const onKey = (e: KeyboardEvent) => {
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') (e.preventDefault(), go(active + 1))
    if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') (e.preventDefault(), go(active - 1))
    if (e.key === 'Home') (e.preventDefault(), go(0))
    if (e.key === 'End') (e.preventDefault(), go(last))
  }
  return (
    <div className="mb-steps-ctl" role="group" aria-label={label} onKeyDown={onKey}>
      <button type="button" className="mb-icon-btn" onClick={() => go(active - 1)} disabled={active === 0} aria-label="Previous step">
        <ChevronLeft size={18} aria-hidden />
      </button>
      {steps.map((s, i) => (
        <button key={s} type="button" className="mb-step" aria-pressed={i === active} onClick={() => go(i)}>
          <span className="mb-step__n" aria-hidden>{i + 1}</span>
          {s}
        </button>
      ))}
      <button type="button" className="mb-icon-btn" onClick={() => go(active + 1)} disabled={active === last} aria-label="Next step">
        <ChevronRight size={18} aria-hidden />
      </button>
    </div>
  )
}
