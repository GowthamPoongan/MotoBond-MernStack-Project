import { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronDown, Menu } from 'lucide-react';

const links = [['Products', 'products'], ['Industries', 'industries'], ['Capabilities', 'capabilities'], ['Contact', 'contact']];
const contactEmail = import.meta.env.VITE_CONTACT_EMAIL?.trim();

export function Brand({ src = '/assets/motobond-logo.svg' } = {}) {
  return <Link className="brand" to="/#top"><img src={src} width="273" height="47" alt="Motobond Industries" /></Link>;
}

export function Navbar() {
  const [scrolled, setScrolled] = useState(() => window.scrollY > 44);
  const [panel, setPanel] = useState('');
  const ref = useRef(null);
  const location = useLocation();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 44);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setPanel('');
  }, [location]);

  useEffect(() => {
    if (!panel) return;
    const dismiss = event => {
      if (!ref.current?.contains(event.target)) setPanel('');
    };
    const escape = event => {
      if (event.key !== 'Escape') return;
      ref.current?.querySelector('[aria-expanded="true"]')?.focus();
      setPanel('');
    };
    document.addEventListener('pointerdown', dismiss);
    document.addEventListener('keydown', escape);
    return () => {
      document.removeEventListener('pointerdown', dismiss);
      document.removeEventListener('keydown', escape);
    };
  }, [panel]);

  const navigation = links.map(([label, id]) => <Link key={id} to={'/#' + id}>{label}</Link>);
  return (
    <header ref={ref} className={'nav' + (scrolled ? ' scrolled' : '')}>
      <Brand />
      <nav className="desktop-nav" aria-label="Main navigation">{navigation}</nav>
      <div className="nav-actions">
        <button className="mobile-menu" type="button" aria-label="Site navigation" aria-expanded={panel === 'navigation'} aria-controls="mobile-navigation" onClick={() => setPanel(panel === 'navigation' ? '' : 'navigation')}><Menu size={19} /></button>
        <button className="button portal-toggle" type="button" aria-expanded={panel === 'portals'} aria-controls="portal-navigation" onClick={() => setPanel(panel === 'portals' ? '' : 'portals')}>Portals <ChevronDown size={15} /></button>
      </div>
      <AnimatePresence>
        {panel === 'navigation' && <motion.nav className="portal-menu mobile-navigation" id="mobile-navigation" aria-label="Mobile navigation" initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>{navigation}</motion.nav>}
        {panel === 'portals' && <motion.nav className="portal-menu portal-navigation" id="portal-navigation" aria-label="Portals" initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}><Link to="/employee">Employee Portal</Link><Link to="/admin">Admin Portal</Link></motion.nav>}
      </AnimatePresence>
    </header>
  );
}

export function Footer() {
  return <footer><Brand /><nav aria-label="Footer"><Link to="/about">About</Link>{links.map(([label, id]) => <Link key={id} to={'/' + id}>{label}</Link>)}</nav>
    <div className="footer-contact">{contactEmail && <a href={'mailto:' + contactEmail}>{contactEmail}</a>}<small>© Motobond Industries</small></div>
  </footer>;
}
