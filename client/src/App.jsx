import { lazy, Suspense, useEffect, useState } from 'react';
import { Link, Route, Routes, useLocation } from 'react-router-dom';
import { api } from './api.js';
import { story } from '../../shared/story.js';
import { catalogSeed, defaultContent } from '../../shared/content.js';
import { Hero, Introduction, AssemblyStory, Benefits, Performance } from './components/Landing.jsx';
import { ApplicationShortcuts, Contact, ProductCatalog } from './components/Catalog.jsx';
import { Navbar, Footer } from './components/Navigation.jsx';
const Portal = lazy(() => import('./pages/Portal.jsx').then(module => ({ default: module.Portal })));

const title = 'Motobond Industries | Automotive adhesive tapes';
const previewCatalog = catalogSeed(story);

function RouteMetadata() {
  const { pathname, hash, key } = useLocation();
  useEffect(() => {
    const portal = pathname.startsWith('/admin') || pathname.startsWith('/employee');
    document.title = pathname === '/products' ? 'Products | Motobond Industries'
      : portal ? (pathname.startsWith('/admin') ? 'Admin Portal' : 'Employee Portal') + ' | Motobond Industries'
      : title;
    const canonical = document.querySelector('link[rel="canonical"]');
    if (canonical) canonical.href = new URL(pathname, canonical.href).href;
    if (hash) {
      const id = hash.slice(1);
      const next = requestAnimationFrame(() => document.getElementById(id)?.scrollIntoView());
      return () => cancelAnimationFrame(next);
    }
    window.scrollTo(0, 0);
  }, [pathname, hash, key]);
  return null;
}

function PublicPage({ standalone = false }) {
  const [products, setProducts] = useState(previewCatalog);
  const [copy, setCopy] = useState(defaultContent);
  useEffect(() => {
    const controller = new AbortController();
    api('/products', { signal: controller.signal }).then(data => setProducts(data.items)).catch(() => {});
    if (!standalone) api('/content', { signal: controller.signal }).then(setCopy).catch(() => {});
    return () => controller.abort();
  }, [standalone]);

  return <>
    <Navbar />
    <main id="top">
      {!standalone && <><Hero /><ApplicationShortcuts products={products} /><Introduction description={copy.intro} /><AssemblyStory /></>}
      <ProductCatalog products={products} standalone={standalone} />
      {!standalone && <><Benefits /><Performance /><Contact products={products} description={copy.contact} /></>}
    </main>
    <Footer />
  </>;
}

export default function App() {
  return <>
    <RouteMetadata />
    <Suspense fallback={<p className="route-loading" role="status">Loading…</p>}><Routes>
      <Route path="/" element={<PublicPage />} />
      <Route path="/products" element={<PublicPage standalone />} />
      <Route path="/employee" element={<Portal key="employee" role="employee" />} />
      <Route path="/admin" element={<Portal key="admin" role="admin" />} />
      <Route path="*" element={<main className="section"><h1>Page not found</h1><Link to="/">Back to Motobond</Link></main>} />
    </Routes></Suspense>
  </>;
}
