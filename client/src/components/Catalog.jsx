import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { CarFront, Cable, Droplets, Layers, PaintRoller, X } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { api } from '../api.js';
import { ScrollReveal } from './Motion.jsx';

const families = {
  'double-sided-acrylic-foam-tape': { label: 'Exterior trim', image: 'bond', Icon: CarFront },
  'wire-harness-tape': { label: 'Wire harnesses', image: 'wrap', Icon: Cable },
  'automotive-masking-tape': { label: 'Paint masking', image: 'mask', Icon: PaintRoller },
  'sealing-damping-tapes': { label: 'Sealing', image: 'seal', Icon: Droplets },
  'surface-protection-films': { label: 'Surface protection', image: 'protect', Icon: Layers }
};

export function ApplicationShortcuts({ products }) {
  const available = Object.entries(families).filter(([slug]) => products.some(product => product.slug === slug));
  if (!available.length) return null;

  return <nav className="application-section" id="applications" aria-labelledby="applications-heading">
    <div className="section applications">
      <h2 id="applications-heading">What are you working on?</h2>
      <div className="application-links">
        {available.map(([slug, { label, Icon }]) => <a key={slug} href={'#product-' + slug}>
          <Icon size={23} aria-hidden="true" /><span>{label}</span>
        </a>)}
      </div>
    </div>
  </nav>;
}

function ProductArt({ product, family }) {
  const approvedImage = product.images?.[0];
  const source = approvedImage || (family && `/assets/motobond/${family.image}.webp`);
  if (!source) return null;

  return <div className={'product-art' + (approvedImage ? ' product-art-approved' : '')}>
    <img src={source} alt={approvedImage ? product.name : ''} width="504" height="504" loading="lazy" decoding="async" />
  </div>;
}

function ProductDetails({ product, close }) {
  const dialog = useRef(null);

  useEffect(() => {
    const node = dialog.current;
    node.showModal();
    return () => { if (node.open) node.close(); };
  }, []);

  return <dialog ref={dialog} className="product-dialog" onCancel={event => { event.preventDefault(); close(); }} aria-labelledby="product-detail-title" onClick={event => { if (event.target === dialog.current) close(); }}>
    <motion.div className="dialog-content" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
      <button className="icon-button dialog-close" aria-label="Close product details" onClick={close}><X size={21} /></button>
      <p className="eyebrow">{product.category}</p>
      <h2 id="product-detail-title">{product.name}</h2>
      <p>{product.description}</p>
      {product.applications?.length > 0 && <><h3>Applications</h3><ul>{product.applications.map(item => <li key={item}>{item}</li>)}</ul></>}
      {product.specifications?.length > 0 && <><h3>Specifications</h3><ul>{product.specifications.map(item => <li key={item}>{item}</li>)}</ul></>}
      <p><Link className="link" to={'/products/'+product.slug} onClick={close}>Product page</Link></p>
      <Link className="button" to={{ pathname: '/', search: '?product=' + encodeURIComponent(product.slug), hash: '#contact' }} onClick={close}>Enquire about this tape</Link>
    </motion.div>
  </dialog>;
}

export function ProductCatalog({ products, standalone = false }) {
  const [selected, setSelected] = useState(null);
  const Heading = standalone ? 'h1' : 'h2';
  useEffect(() => {
    // Recalculate trigger positions when a persisted catalog replaces the starter data.
    const timer = requestAnimationFrame(() => ScrollTrigger.refresh());
    return () => cancelAnimationFrame(timer);
  }, [products]);

  return <section className={'section catalog' + (standalone ? ' catalog-page' : '')} id="products">
    <ScrollReveal className="catalog-heading"><div><p className="eyebrow">PRODUCT TYPES</p><Heading>Find your tape.</Heading></div><p className="section-description">Explore tape by application. Product imagery may be illustrative.</p></ScrollReveal>
    {products.length === 0 && <p className="catalog-empty">Product details are available on enquiry.</p>}
    <div className={'product-list' + (products.length === 5 ? ' product-list-featured' : '')}>
      {products.map(product => {
        const family = Object.hasOwn(families, product.slug) ? families[product.slug] : null;
        return <article id={'product-' + product.slug} className="product-card" key={product.slug} style={{ '--tint': product.color || '#edf7f0' }}>
          <ProductArt product={product} family={family} />
          <div className="product-copy"><p className="eyebrow product-code">{product.category}</p><h3>{product.name}</h3>
            <p>{family && <strong>Best for </strong>}{product.description}</p>
            <button className="text-button details-link" type="button" aria-label={`${product.specifications?.length ? 'View specifications' : 'View details'} for ${product.name}`} onClick={() => setSelected(product)}>{product.specifications?.length ? 'View specifications' : 'View details'}</button>
          </div>
        </article>;
      })}
    </div>
    <AnimatePresence>{selected && <ProductDetails product={selected} close={() => setSelected(null)} />}</AnimatePresence>
  </section>;
}

export function Contact({ products, description, product, heading: Heading = 'h2', redesigned = false }) {
  const { search, key: locationKey } = useLocation();
  const requestedProduct = product || new URLSearchParams(search).get('product') || '';
  const key = useRef(null);
  const submitting = useRef(false);
  const [state, setState] = useState({ status: 'idle', message: '' });
  const [interest, setInterest] = useState({ locationKey, value: requestedProduct });
  const interestValue = interest.locationKey === locationKey ? interest.value : requestedProduct || interest.value;
  const selectedInterest = interestValue === 'general' || products.some(product => product.slug === interestValue) ? interestValue : '';

  useEffect(() => {
    if (requestedProduct) setInterest({ locationKey, value: requestedProduct });
    if (!submitting.current) key.current = null;
  }, [locationKey, requestedProduct]);

  async function submit(event) {
    event.preventDefault();
    if (submitting.current) return;
    submitting.current = true;
    const form = event.currentTarget;
    const data = Object.fromEntries(new FormData(form));
    key.current ||= crypto.randomUUID();
    setState({ status: 'loading', message: '' });

    try {
      await api('/enquiries', { method: 'POST', headers: { 'Idempotency-Key': key.current }, body: data });
      form.reset();
      setInterest({ locationKey, value: '' });
      key.current = null;
      setState({ status: 'success', message: 'Thank you. Your enquiry has been received.' });
    } catch (error) {
      if (error.status === 409) key.current = null;
      setState({ status: 'error', message: error.message });
    } finally {
      submitting.current = false;
    }
  }

  return <div className={redesigned ? "mb-enquiry" : "contact-block"}><section className={redesigned ? "mb-wrap mb-enquiry__grid" : "section contact-section"} id="contact" aria-labelledby="enquiry-title">
    <div className={redesigned ? "mb-enquiry__copy" : "contact-copy"}><p className={redesigned ? "mb-eyebrow mb-eyebrow--lime" : "eyebrow"}>Contact</p><Heading id="enquiry-title" className={redesigned ? "mb-display" : undefined}>Tell us what you?re bonding.</Heading><p className={redesigned ? "mb-lede" : undefined}>{description}</p></div>
    <form className={redesigned ? "mb-form" : "enquiry"} onSubmit={submit} onChange={() => { if (!submitting.current) key.current = null; }}>
      <fieldset disabled={state.status === 'loading'} className="enquiry-fields">
        <label>Name<input name="name" autoComplete="name" maxLength="100" required /></label>
        <label>Work email<input name="email" type="email" autoComplete="email" maxLength="254" required /></label>
        <label>Company<input name="company" autoComplete="organization" maxLength="120" required /></label>
        <label><span>Phone number <small>(optional)</small></span><input name="phone" type="tel" autoComplete="tel" maxLength="30" /></label>
        <label>Product interest<select name="productInterest" value={selectedInterest} onChange={event => setInterest({ locationKey, value: event.target.value })} required><option value="" disabled>Select a product</option>{products.map(p => <option key={p.slug} value={p.slug}>{p.name}</option>)}<option value="general">General enquiry</option></select></label>
        <label><span>Expected quantity <small>(optional)</small></span><input name="expectedQuantity" maxLength="100" placeholder="e.g. 10 rolls" /></label>
        <label className={redesigned ? "mb-form__full" : "field-full"}>Application details<textarea name="applicationDetails" rows="4" minLength="10" maxLength="2500" required aria-describedby="application-hint" /><small id="application-hint">Include the part, surface material and operating temperature if known.</small></label>
        <button className={redesigned ? "mb-btn mb-form__full" : "button field-full"} type="submit">{state.status === 'loading' ? 'Sending enquiry…' : 'Send enquiry'}</button>
      </fieldset>
      <p className={redesigned && state.status === 'error' ? 'mb-form__error' : 'form-status ' + state.status} role={state.status === 'error' ? 'alert' : 'status'}>{state.message}</p>
    </form>
  </section></div>;
}
