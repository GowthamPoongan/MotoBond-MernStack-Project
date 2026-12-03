import { createContext, useContext } from 'react';
import { Link } from 'react-router-dom';

const DemoAccess = createContext('enabled');
export function DemoAccessProvider({ children }) {
  return <DemoAccess.Provider value="enabled">{children}</DemoAccess.Provider>;
}

export function useDemoAccess() { return useContext(DemoAccess); }

export function DemoWorkspace({ children }) {
  return children;
}

export function StaffHomeLink({ role, children }) {
  return <Link to={role === 'admin' ? '/admin/dashboard' : '/employee'}>{children}</Link>;
}
