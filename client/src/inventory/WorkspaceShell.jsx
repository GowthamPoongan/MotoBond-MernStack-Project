import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Activity, ArrowDownToLine, Archive, Boxes, CalendarDays, ClipboardList, ExternalLink, LayoutDashboard, Mail, Menu,
  ArrowLeft, LogOut, PackageMinus, PanelLeftClose, PanelLeftOpen, RefreshCw, Scissors, Search, ShieldCheck, TriangleAlert, Truck, UserRound, X } from 'lucide-react';
import { WorkspaceLink } from './navigation.jsx';
import { Brand } from '../components/Navigation.jsx';
import { useInspector } from './Inspector.jsx';
import { AdminDashboardContext, EmployeeNotifications, NotificationBell, WorkspaceActivity, useNotificationFeed } from './EmployeeNotifications.jsx';
import { useData } from './ui.jsx';
import { useWorkspaceRefresh, useWorkspaceStatus } from './refresh.jsx';

const shared = [
  ['inventory', 'Inventory', Boxes], ['alerts', 'Low-stock alerts', TriangleAlert], ['history', 'Stock history', Activity]
];
export const employeeSections = [
  ['Workspace', [['', 'Overview', LayoutDashboard], ...shared]],
  ['Stock operations', [['stock-receipt', 'Receive stock', ArrowDownToLine], ['cutting', 'Record a cut', Scissors], ['cutting?mode=damage', 'Report damage', PackageMinus]]]
];
export const adminSections = [
  ['Workspace', [['dashboard', 'Overview', LayoutDashboard], ...shared]],
  ['Management', [['products', 'Products', Archive], ['vendors', 'Vendors', Truck], ['adjustments', 'Stock adjustments', ClipboardList], ['enquiries', 'Enquiries', Mail]]]
];

export function WorkspaceShell({ role, title, active, overview, children }) {
  const base = '/' + role;
  const admin = role === 'admin';
  const sections = admin ? adminSections : employeeSections;
  const navigate = useNavigate();
  const { key, pathname } = useLocation();
  const employeeInventory = !admin && pathname.replace(/\/$/, '') === '/employee/inventory';
  const inspect = useInspector();
  const { refresh } = useWorkspaceRefresh();
  const { updatedAt, pending, error } = useWorkspaceStatus();
  const [collapsed, setCollapsed] = useState(false);
  const [period, setPeriod] = useState(7);
  const recent = useData('/dashboard/recent-movements?limit=4');
  const alerts = useData(admin ? '/alerts/low-stock?limit=3' : null);
  const notices = useNotificationFeed(role, alerts, recent);
  const [compact, setCompact] = useState(false);
  const [drawerKey, setDrawerKey] = useState(null);
  const drawerOpen = drawerKey === key;
  const menu = useRef(null);
  const drawer = useRef(null);
  const shell = useRef(null);
  const toolbar = useRef(null);

  useEffect(() => {
    const observe = new ResizeObserver(([entry]) => shell.current?.style.setProperty('--ops-toolbar-height', toolbar.current.offsetHeight + 'px'));
    observe.observe(toolbar.current);
    return () => observe.disconnect();
  }, []);

  useEffect(() => {
    const onScroll = () => setCompact((window.scrollY > 32 || (document.querySelector('.ops-inventory-list .ops-table-scroll')?.scrollTop ?? 0) > 32));
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true, capture: true });
    return () => window.removeEventListener('scroll', onScroll, true);
  }, []);
  useEffect(() => {
    if (!drawerOpen) return;
    const dialog = drawer.current;
    dialog.showModal();
    document.documentElement.classList.add('ops-inspecting');
    const desktop = window.matchMedia('(min-width: 861px)');
    const closeOnDesktop = event => { if (event.matches) setDrawerKey(null); };
    desktop.addEventListener('change', closeOnDesktop);
    return () => {
      desktop.removeEventListener('change', closeOnDesktop);
      dialog.close();
      document.documentElement.classList.remove('ops-inspecting');
      menu.current?.focus({ preventScroll: true });
    };
  }, [drawerOpen]);

  function find(event) {
    event.preventDefault();
    const term = String(new FormData(event.currentTarget).get('q') ?? '').trim();
    if (/^MT-ROLL-/i.test(term)) {
      inspect({ kind: 'roll', id: term.replace(/^mt-roll-/i, 'MT-ROLL-') });
      return;
    }
    navigate(base + '/inventory' + (term ? '?' + new URLSearchParams({ q: term }) : ''));
  }

  function navigation(mobile = false) {
    return <nav id={mobile ? 'ops-drawer-nav' : 'ops-portal-nav'} aria-label={role + ' navigation'}>
      {sections.map(([group, links]) => <div className="ops-nav-group" key={group}>
        <p>{group}</p>
        {links.map(([route, label, Icon]) => <WorkspaceLink key={route} to={base + (route ? '/' + route : '')}
          aria-current={route === active ? 'page' : undefined} title={label} onClick={() => setDrawerKey(null)}>
          <Icon size={18} aria-hidden="true" /><span>{label}</span>
        </WorkspaceLink>)}
      </div>)}
      {admin && <div className="ops-admin-profile"><span><UserRound size={24} aria-hidden="true" /></span><div><strong>Administrator</strong><small>Local demo</small></div></div>}
      <Link className="ops-account" to={base + '/account'} title="Account tools"><ShieldCheck size={18} aria-hidden="true"/><span>Account tools</span></Link>
      {admin && <Link className="ops-admin-exit" to="/"><LogOut size={18} aria-hidden="true"/><span>Exit demo</span></Link>}
      {!admin && <div className="ops-employee-profile"><span className="ops-employee-profile-icon"><UserRound size={26} aria-hidden="true" /></span><strong>Employee workspace</strong><small>Local demo</small><Link to="/"><LogOut size={16} aria-hidden="true" />Exit demo</Link></div>}
    </nav>;
  }

  return <WorkspaceActivity.Provider value={recent}><AdminDashboardContext.Provider value={admin ? { period, setPeriod, alerts, notices } : null}><div ref={shell} className={'ops ops-workspace' + (admin ? ' ops--admin' : ' ops--employee') + (employeeInventory ? ' ops-employee-inventory' : '') + (collapsed ? ' is-collapsed' : '') + (compact ? ' is-compact' : '')}>
    <a href="#ops-main" className="ops-skip">Skip to workspace</a>
    <header ref={toolbar} className="ops-bar">
      <div className="ops-bar-inner">
        <button className="ops-collapse" type="button" aria-controls="ops-portal-nav" aria-expanded={!collapsed}
          aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'} onClick={() => setCollapsed(value => !value)}>
          {collapsed ? <PanelLeftOpen size={19} /> : <PanelLeftClose size={19} />}
        </button>
        <button ref={menu} className="ops-menu-toggle" type="button" aria-expanded={drawerOpen} aria-haspopup="dialog"
          aria-controls="ops-mobile-drawer" onClick={() => setDrawerKey(key)}><Menu size={18} /> Menu</button>
        {admin ? <Link className="ops-admin-brand ops-admin-brand--mobile" to="/"><img src="/assets/motobond-logo-workspace.svg" alt="Motobond Industries" width="205" height="35" /></Link> : <Brand src="/assets/motobond-logo-workspace.svg" />}
        <span className="ops-toolbar-context"><strong>{admin ? 'Administrator' : 'Employee'}</strong><span>{title}</span></span>
        <form className="ops-toolbar-search" role="search" onSubmit={find}>
          <input type="search" name="q" maxLength={100} placeholder="Find a SKU or exact roll ID" aria-label="Find inventory by product, SKU or roll ID" />
          <button type="submit" aria-label="Search"><Search size={17} /></button>
        </form>
        {admin && overview && <label className="ops-admin-range"><CalendarDays size={17} aria-hidden="true" /><select aria-label="Stock movement date range" value={period} onChange={event => setPeriod(Number(event.target.value))}><option value="7">Last 7 days</option><option value="30">Last 30 days</option></select></label>}
        {(!overview || (compact && !admin)) && <WorkspaceLink className="ops-toolbar-primary" aria-label={admin ? 'Adjust stock' : 'Receive stock'} to={base + (admin ? '/adjustments' : '/stock-receipt')}>
          {admin ? <ClipboardList size={16} /> : <ArrowDownToLine size={16} />}<span>{admin ? 'Adjust stock' : 'Receive stock'}</span>
        </WorkspaceLink>}
        <button type="button" className="ops-dash-refresh" aria-label="Refresh dashboard" title="Refresh data"
          onClick={refresh}><RefreshCw size={18} />{admin && <span>Refresh</span>}</button>
        {admin ? <NotificationBell feed={notices} /> : <EmployeeNotifications recent={recent} />}
        {admin && <Link className="ops-admin-back-site" to="/"><ExternalLink size={17} aria-hidden="true" />Back to website</Link>}
        {!admin && <Link className="ops-employee-back-site" to="/"><ArrowLeft size={17} aria-hidden="true" />Back to website</Link>}
      </div>
      <div className="ops-toolbar-meta">
      <div className="ops-toolbar-status" role="status">
        {updatedAt && <span>Last successful update <time dateTime={new Date(updatedAt).toISOString()}>{new Date(updatedAt).toLocaleTimeString()}</time></span>}
        {pending && <span>Refreshing&#8230;</span>}
        {error && <span className="ops-status-warning">{updatedAt ? 'Some data may be stale' : 'Some data could not be loaded'}</span>}
      </div>
      </div>
    </header>
    <div className="ops-shell">
      <aside className="ops-sidebar">{admin && <Link className="ops-admin-brand" to="/"><img src="/assets/motobond-logo-workspace.svg" width="213" height="37" alt="Motobond Industries"/></Link>}{navigation()}</aside>
      <main id="ops-main" className={admin ? 'ops-admin-scroll ops-record-scroll' : employeeInventory ? 'ops-record-scroll' : undefined} tabIndex={-1}><div className="ops-body">{children}</div></main>
    </div>
    <dialog ref={drawer} id="ops-mobile-drawer" className="ops-mobile-drawer" aria-labelledby="ops-drawer-title"
      onCancel={event => { event.preventDefault(); setDrawerKey(null); }}
      onClick={event => { if (event.target === event.currentTarget) setDrawerKey(null); }}>
      <div className="ops-mobile-drawer-content">
        <div className="ops-inspector-head"><h2 id="ops-drawer-title">Workspace menu</h2>
          <button type="button" aria-label="Close menu" onClick={() => setDrawerKey(null)}><X size={20} /></button>
        </div>
        {navigation(true)}
      </div>
    </dialog>
  </div></AdminDashboardContext.Provider></WorkspaceActivity.Provider>;
}
