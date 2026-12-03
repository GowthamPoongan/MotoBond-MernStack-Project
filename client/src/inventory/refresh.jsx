import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';

const Refresh = createContext(null);
const Status = createContext(null);
const intervalMs = 30_000;

export function WorkspaceRefresh({ children }) {
  const [revision, setRevision] = useState(0);
  const [resources, setResources] = useState({});
  const refresh = useCallback(() => setRevision(value => value + 1), []);
  const report = useCallback((id, state) => {
    setResources(current => {
      const { [id]: previous, ...other } = current;
      if (!state) return previous ? other : current;
      if (previous?.updatedAt === state.updatedAt && previous?.pending === state.pending && previous?.error === state.error) return current;
      return { ...other, [id]: state };
    });
  }, []);

  useEffect(() => {
    const onVisible = () => { if (document.visibilityState === 'visible') refresh(); };
    const timer = window.setInterval(onVisible, intervalMs);
    document.addEventListener('visibilitychange', onVisible);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener('visibilitychange', onVisible);
    };
  }, [refresh]);

  const control = useMemo(() => ({ revision, refresh, report }), [revision, refresh, report]);
  const active = Object.values(resources);
  const times = active.filter(item => item.updatedAt).map(item => item.updatedAt);
  const status = { updatedAt: times.length ? Math.min(...times) : null,
    pending: active.some(item => item.pending), error: active.some(item => item.error) };
  return <Refresh.Provider value={control}><Status.Provider value={status}>{children}</Status.Provider></Refresh.Provider>;
}

export const useWorkspaceRefresh = () => useContext(Refresh);
export const useWorkspaceStatus = () => useContext(Status);
