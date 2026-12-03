import { lazy, Suspense, useEffect } from 'react';
import { Route, Routes, useLocation } from 'react-router-dom';
import { DemoAccessProvider, DemoWorkspace } from './DemoAccess.jsx';
import { metadata } from '../../shared/metadata.js';
const Portal = lazy(() => import('./pages/Portal.jsx').then(module => ({ default: module.Portal })));
const Workspace = lazy(() => import('./inventory/Workspace.jsx'));
const PublicSite = lazy(() => import('./public-site/PublicSite.jsx'));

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

export default function App() {
  return <DemoAccessProvider>
    <RouteMetadata />
    <Suspense fallback={<p className="route-loading" role="status">Loading…</p>}><Routes>
      {['employee','admin'].map(role=><Route key={role} path={'/'+role+'/account'} element={<Portal key={role} role={role}/>}/>)}
      {['employee','admin'].map(role=><Route key={role} path={'/'+role+'/*'} element={<DemoWorkspace role={role}><Workspace key={role} role={role}/></DemoWorkspace>}/>)}
      <Route path="*" element={<PublicSite />} />
    </Routes></Suspense>
  </DemoAccessProvider>;
}
