import { useRef } from 'react';
import { ArrowDown } from 'lucide-react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { story } from '../../../shared/story.js';
import { ScrollReveal, useMotion } from './Motion.jsx';

function animateHero(el) {
  const copy = el.querySelector('.hero-copy');
  const visual = el.querySelector('.hero-visual');
  gsap.timeline({ defaults: { ease: 'power3.out' }, onComplete: () => ScrollTrigger.refresh() })
    .from(visual, { opacity: 0, scale: 1.055, duration: 1.1, clearProps: 'all' }, 0)
    .from(copy.querySelector('.eyebrow'), { y: 14, opacity: 0, duration: .55 }, .05)
    .from(copy.querySelectorAll('.hero-line-inner'), { yPercent: 108, opacity: 0, duration: .77, stagger: .12 }, .12)
    .fromTo(el.querySelector('.highlight'), { '--highlight-scale': 0 }, { '--highlight-scale': 1, duration: .7 }, .42)
    .from(copy.querySelector('.hero-description'), { y: 16, opacity: 0, duration: .6 }, .52)
    .from(copy.querySelectorAll('.hero-actions a'), { y: 16, opacity: 0, duration: .54, stagger: .11 }, .64)
    .from(copy.querySelector('.peel'), { y: 12, opacity: 0, duration: .51 }, .83);
}

export function Hero() {
  const ref = useRef(null);
  useMotion(ref, animateHero);
  return <section className="hero" aria-labelledby="hero-heading" ref={ref}>
    <div className="hero-visual" aria-hidden="true" />
    <div className="hero-copy">
      <p className="eyebrow">AUTOMOTIVE ADHESIVE TAPES</p>
      <h1 id="hero-heading">
        <span className="hero-line"><span className="hero-line-inner">Built to bond.</span></span>{' '}
        <span className="hero-line"><span className="hero-line-inner">Made to <span className="highlight">move.</span></span></span>
      </h1>
      <p className="hero-description">Adhesive tape for vehicle branding, graphics and trim.<br className="desktop-br" /> For Tier 1 and Tier 2 automotive teams.</p>
      <div className="hero-actions"><a className="button" href="#products">Explore products</a><a className="link" href="#contact">Make an enquiry</a></div>
      <a className="peel" href="#industries">Scroll to explore <ArrowDown size={17} /></a>
    </div>
  </section>;
}

export function Introduction({ description }) {
  return <ScrollReveal as="section" className="section intro" id="industries">
    <div><p className="eyebrow">FROM ROLL TO VEHICLE</p>
    <h2>Six conditions.<br />One assembly line.</h2></div>
    <p>{description}</p>
  </ScrollReveal>;
}

function animateAssembly(el) {
  const visual = el.querySelector('.station-visual');
  const stages = [...el.querySelectorAll('.station')];
  const frames = [...visual.querySelectorAll('.station-frame')];
  let active = 0;

  const display = ({ progress }) => {
    const index = Math.max(0, stages.findLastIndex(stage => stage.getBoundingClientRect().top <= innerHeight * .55));
    if (active !== index) {
      frames[active].classList.remove('is-current');
      frames[index].classList.add('is-current');
      active = index;
    }
    visual.style.setProperty('--story-progress', progress);
  };

  const media = gsap.matchMedia();
  media.add('(min-width: 801px)', () => {
    ScrollTrigger.create({
      trigger: el, start: 'top 55%', end: 'bottom 55%',
      onUpdate: display, onRefresh: display
    });
  }, el);
  return () => media.revert();
}

function StationImage({ index, className }) {
  return <img className={className} src={`/assets/motobond/condition-${index + 1}.webp`} alt="" width="504" height="504" loading="lazy" decoding="async" />;
}

export function AssemblyStory() {
  const ref = useRef(null);
  useMotion(ref, animateAssembly);
  return <section className="assembly" aria-label="Operating conditions" ref={ref}>
    <div className="story-grid">
      <div className="station-visual" aria-hidden="true">
        {story.stages.map((stage, index) => <div key={stage.code} className={'station-frame' + (index === 0 ? ' is-current' : '')}>
          <StationImage index={index} />
          <div className="station-caption"><span>{stage.title}</span><span>{index + 1} / {story.stages.length}</span></div>
        </div>)}
        <div className="station-progress" />
      </div>
      <div className="stations">
        {story.stages.map((stage, index) => <article className="station" key={stage.code} style={{ '--tint': stage.color }}>
          <StationImage index={index} className="station-mobile-image" />
          <div className="station-copy"><p className="eyebrow"><span>{stage.title}</span></p>
          <h3>{stage.line}</h3><p>{stage.detail}</p></div>
        </article>)}
      </div>
    </div>
  </section>;
}

export function Benefits() {
  return <div className="benefits-block"><section className="section" id="capabilities">
    <ScrollReveal className="benefits-photo"><img src="/assets/motobond/trim-bond.webp" width="504" height="504" loading="lazy" decoding="async" alt="Illustration of an adhesive foam strip between a trim piece and a painted vehicle panel" /></ScrollReveal>
    <ScrollReveal className="benefits-copy"><p className="eyebrow">WHY MANUFACTURERS USE TAPE</p><h2>More ways to hold it together.</h2>
      <dl className="benefits">{story.benefits.map(({ title, detail }) => <div key={title}><dt>{title}</dt><dd>{detail}</dd></div>)}</dl>
    </ScrollReveal>
  </section></div>;
}

export function Performance() {
  return <section className="section performance" aria-labelledby="performance-title">
    <ScrollReveal><p className="eyebrow">MANUFACTURER DATA</p><h2 id="performance-title">Performance in numbers.</h2><p className="section-description">Examples from manufacturer data sheets. Ratings depend on the specific tape and test conditions.</p></ScrollReveal>
    <ScrollReveal className="metrics">{story.evidence.map(({ value, label, product, href }) => <article key={href}><h3>{product}</h3><strong>{value}</strong><p>{label}</p><a href={href}>Manufacturer specification<span className="visually-hidden"> for {product}</span></a></article>)}</ScrollReveal>
  </section>;
}
