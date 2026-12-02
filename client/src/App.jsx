import { lazy, Suspense, useEffect, useState } from 'react';
import { Link, Route, Routes, useLocation } from 'react-router-dom';
import { api } from './api.js';
import { metadata } from '../../shared/metadata.js';
import { story } from '../../shared/story.js';
import { catalogSeed, defaultContent } from '../../shared/content.js';
import { Hero, Introduction, AssemblyStory, Benefits, Performance } from './components/Landing.jsx';
import { ApplicationShortcuts, Contact, ProductCatalog } from './components/Catalog.jsx';
import { Navbar, Footer } from './components/Navigation.jsx';
const Portal = lazy(() => import('./pages/Portal.jsx').then(module => ({ default: module.Portal })));
const Workspace = lazy(() => import('./inventory/Workspace.jsx'));
const Company = lazy(() => import('./pages/Company.jsx').then(module => ({default:module.Company})));

const previewCatalog = catalogSeed(story);

function RouteMetadata() {
  const { pathname, hash, key } = useLocation();
  useEffect(() => {
    const { title,description,portal } = metadata(pathname);
    document.title = title;
    document.querySelector('meta[name="description"]')?.setAttribute('content',description);
    document.querySelector('meta[property="og:title"]')?.setAttribute('content',title);
    document.querySelector('meta[property="og:description"]')?.setAttribute('content',description);
    const robots = document.querySelector('meta[name="robots"]') || document.createElement('meta');
    robots.name='robots'; robots.content=portal?'noindex, nofollow':'index, follow';
    if (!robots.isConnected) document.head.append(robots);
    const canonical = document.querySelector('link[rel="canonical"]');
    if (canonical) canonical.href = new URL(pathname, canonical.href).href;
    if (canonical) document.querySelector('meta[property="og:url"]')?.setAttribute('content',canonical.href);
    if (hash) {
      const id = hash.slice(1);
      const next = requestAnimationFrame(() => document.getElementById(id)?.scrollIntoView());
      return () => cancelAnimationFrame(next);
    }
    window.scrollTo(0, 0);
  }, [pathname, hash, key]);
  useEffect(()=>{
    const id=import.meta.env.VITE_GA_MEASUREMENT_ID;
    if (!/^G-[A-Z0-9]+$/.test(id || '') || metadata(pathname).portal) return;
    if (!window.gtag) {
      window.dataLayer ||= [];
      window.gtag=function(){window.dataLayer.push(arguments);};
      window.gtag('js',new Date());
      window.gtag('config',id,{send_page_view:false});
      const script=document.createElement('script');
      script.async=true;script.src='https://www.googletagmanager.com/gtag/js?id='+encodeURIComponent(id);
      document.head.append(script);
    }
    window.gtag('event','page_view',{page_location:location.origin+pathname,page_title:document.title});
  },[pathname]);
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
      {['about','industries','capabilities','contact'].map(page=><Route key={page} path={'/'+page} element={<Company page={page}/>}/>)}
      <Route path="/products/:slug" element={<Company page="detail"/>}/>
      {['employee','admin'].map(role=><Route key={role} path={'/'+role+'/account'} element={<Portal key={role} role={role}/>}/>)}
      {['employee','admin'].map(role=><Route key={role} path={'/'+role+'/*'} element={<Workspace key={role} role={role}/>}/>)}
      <Route path="*" element={<main className="section"><h1>Page not found</h1><Link to="/">Back to Motobond</Link></main>} />
    </Routes></Suspense>
  </>;
}
