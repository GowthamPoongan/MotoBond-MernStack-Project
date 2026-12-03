import { createContext, useContext, useEffect, useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { api } from './api.js';

const DemoAccess = createContext(null);
export function DemoAccessProvider({ children }) {
  const [status, setStatus] = useState('loading');
  useEffect(() => {
    const controller = new AbortController();
    api('/demo-access', { signal: controller.signal })
      .then(result => setStatus(result.enabled === true ? 'enabled' : 'disabled'))
      .catch(() => { if (!controller.signal.aborted) setStatus('disabled'); });
    return () => controller.abort();
  }, []);
  return <DemoAccess.Provider value={status}>{children}</DemoAccess.Provider>;
}

export function useDemoAccess() { return useContext(DemoAccess); }

export function DemoWorkspace({ role, children }) {
  const status = useDemoAccess();
  if (status === 'loading') return <p className="route-loading" role="status">Checking workspace access?</p>;
  if (status !== 'enabled') return <Navigate to={'/' + role + '/account'} replace />;
  return children;
}

export function StaffHomeLink({ role, children }) {
  const demo = useDemoAccess() === 'enabled';
  return <Link to={demo ? (role === 'admin' ? '/admin/dashboard' : '/employee') : '/' + role + '/account'}>{children}</Link>;
}
