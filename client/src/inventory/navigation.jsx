import { createContext, useContext, useEffect, useMemo, useRef } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';

const WorkspaceNavigation = createContext(null);

export function WorkspaceNavigationProvider({ children }) {
  const views = useRef(new Map());
  return <WorkspaceNavigation.Provider value={views.current}>{children}</WorkspaceNavigation.Provider>;
}

export function useInventoryView(name) {
  const views = useContext(WorkspaceNavigation);
  const { pathname, search } = useLocation();
  const key = pathname + search + ':' + name;
  return useMemo(() => name && views ? { previous: views.get(key), remember: (value) => views.set(key, value) } : null, [name, views, key]);
}

export function WorkspaceLink({ state, onClick, ...props }) {
  const { pathname, search, hash } = useLocation();
  const back = useRef({ to: pathname + search + hash, scroll: window.scrollY });
  back.current.to = pathname + search + hash;
  return <Link {...props} state={{ ...state, workspaceBack: back.current }} onClick={event => {
    back.current.listScroll = event.currentTarget.closest('.ops-table-scroll')?.scrollTop;
    back.current.scroll = document.querySelector('.ops-record-scroll')?.scrollTop ?? window.scrollY;
    onClick?.(event);
  }} />;
}

export function WorkspaceBack({ base, operation }) {
  const { state } = useLocation();
  const from = state?.workspaceBack;
  const overview = base === '/admin' ? '/admin/dashboard' : base;
  const direct = operation ? overview : base + '/inventory';
  const previousPath = typeof from?.to === 'string' ? from.to.split(/[?#]/)[0].replace(/\/$/, '') : '';
  const safe = previousPath === base || previousPath === base + '/dashboard'
    || previousPath === base + '/inventory' || previousPath === base + '/alerts'
    || (previousPath.startsWith(base + '/inventory/') && /^[a-f0-9]{24}$/i.test(previousPath.split('/').at(-1)));
  const target = safe ? from.to : direct;
  const overviewTarget = target.split(/[?#]/)[0].replace(/\/$/, '') === overview || target === base;
  return <Link className="ops-context-back" to={target} replace state={safe ? { workspaceRestore: from.scroll, listRestore: from.listScroll } : undefined}>
    <ArrowLeft size={16} aria-hidden="true" /> {overviewTarget ? 'Back to overview' : 'Back to inventory'}
  </Link>;
}

export function WorkspaceScrollRestore() {
  const { key, state } = useLocation();
  const listTop = state?.listRestore;
  useEffect(() => {
    if (!listTop) return;
    const main = document.getElementById('ops-main');
    if (!main) return;
    function restore() {
      const list = main.querySelector('.ops-inventory-list .ops-table-scroll');
      if (!list || list.scrollHeight - list.clientHeight < listTop - 2) return;
      list.scrollTop = listTop;
      observer.disconnect();
    }
    const observer = new MutationObserver(restore);
    observer.observe(main, { childList:true, subtree:true });
    restore();
    return () => observer.disconnect();
  }, [key, listTop]);
  const top = state?.workspaceRestore;
  useEffect(() => {
    const main = document.getElementById('ops-main');
    if (!main) return;
    const scroller = main.matches('.ops-record-scroll') ? main : null;
    if (!Number.isFinite(top) || top <= 0) {
      if (scroller) scroller.scrollTop = 0;
      return;
    }
    const restoreTop = () => (scroller ?? window).scrollTo({ top, behavior: 'instant' });
    let frame = 0;
    function restore() {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const max = scroller ? scroller.scrollHeight - scroller.clientHeight : document.documentElement.scrollHeight - window.innerHeight;
        if (max + 2 >= top) {
          restoreTop();
          cleanup();
        }
      });
    }
    const observer = new ResizeObserver(restore);
    const timer = window.setTimeout(() => {
      restoreTop();
      cleanup();
    }, 2000);
    function cleanup() {
      cancelAnimationFrame(frame);
      clearTimeout(timer);
      observer.disconnect();
      window.removeEventListener('wheel', cleanup);
      window.removeEventListener('touchstart', cleanup);
      window.removeEventListener('keydown', cleanup);
    }
    window.addEventListener('wheel', cleanup, { once: true, passive: true });
    window.addEventListener('touchstart', cleanup, { once: true, passive: true });
    window.addEventListener('keydown', cleanup, { once: true });
    observer.observe(main.firstElementChild ?? main);
    restore();
    return cleanup;
  }, [key, top]);
  return null;
}
