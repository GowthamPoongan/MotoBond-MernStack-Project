import { useEffect, useRef, useState } from 'react'

export function useMedia(query: string) {
  const [match, setMatch] = useState(() => typeof window !== 'undefined' && window.matchMedia(query).matches)
  useEffect(() => {
    const mq = window.matchMedia(query)
    const on = () => setMatch(mq.matches)
    on()
    mq.addEventListener('change', on)
    return () => mq.removeEventListener('change', on)
  }, [query])
  return match
}

export const useReducedMotion = () => useMedia('(prefers-reduced-motion: reduce)')

export function useScrolled(threshold = 24) {
  const [scrolled, setScrolled] = useState(false)
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > threshold)
    on()
    window.addEventListener('scroll', on, { passive: true })
    return () => window.removeEventListener('scroll', on)
  }, [threshold])
  return scrolled
}

/** Adds `is-in` to elements with `data-reveal` inside the returned ref once visible. */
export function useReveal<T extends HTMLElement>() {
  const ref = useRef<T>(null)
  useEffect(() => {
    const root = ref.current
    if (!root) return
    if (!('IntersectionObserver' in window)) { root.querySelectorAll('[data-reveal]').forEach(el => el.classList.add('is-in')); return }
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && (e.target.classList.add('is-in'), io.unobserve(e.target))),
      { rootMargin: '0px 0px -12% 0px' },
    )
    const observe = () => {
      if (root.matches('[data-reveal]:not(.is-in)')) io.observe(root)
      root.querySelectorAll('[data-reveal]:not(.is-in)').forEach(el => io.observe(el))
    }
    observe()
    const changes = new MutationObserver(observe)
    changes.observe(root, {childList:true, subtree:true})
    return () => { changes.disconnect(); io.disconnect() }
  }, [])
  return ref
}

export const clamp = (v: number, min = 0, max = 1) => Math.min(max, Math.max(min, v))

/** Eases a numeric value toward `target` (instant under reduced motion). */
export function useTween(target: number, duration = 700) {
  const reduced = useReducedMotion()
  const [value, setValue] = useState(target)
  const ref = useRef(target)
  ref.current = value
  useEffect(() => {
    if (reduced) {
      setValue(target)
      return
    }
    const from = ref.current
    const start = performance.now()
    let raf = 0
    const tick = (now: number) => {
      const k = clamp((now - start) / duration)
      setValue(from + (target - from) * (1 - Math.pow(1 - k, 3)))
      if (k < 1) raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [target, reduced, duration])
  return value
}
