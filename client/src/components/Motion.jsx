import { useLayoutEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export function useMotion(ref, setup) {
  useLayoutEffect(() => {
    const conditions = gsap.matchMedia();
    conditions.add('(prefers-reduced-motion: no-preference)', () => setup(ref.current), ref);
    return () => conditions.revert();
  }, [ref, setup]);
}

function reveal(el) {
  return gsap.from(el.children, {
    y: 30, opacity: 0, duration: .78, stagger: .1, ease: 'power3.out',
    scrollTrigger: { trigger: el, start: 'top 87%', once: true }
  });
}

export function ScrollReveal({ as: Component = 'div', children, ...props }) {
  const ref = useRef(null);
  useMotion(ref, reveal);
  return <Component ref={ref} {...props}>{children}</Component>;
}
