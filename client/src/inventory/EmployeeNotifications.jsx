import { createContext, useContext, useEffect, useId, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Bell, PackageMinus, PackagePlus, Scissors, SlidersHorizontal, TriangleAlert } from 'lucide-react';
import { useInspector } from './Inspector.jsx';
import { WorkspaceLink } from './navigation.jsx';
import { format, useData } from './ui.jsx';

export const WorkspaceActivity = createContext(null);
export const useWorkspaceActivity = () => useContext(WorkspaceActivity);
export const AdminDashboardContext = createContext(null);

export const movementDetails = {
  STOCK_RECEIVED: { name: 'Stock received', Icon: PackagePlus, tone: 'mint' },
  STOCK_CUT: { name: 'Tape cut', Icon: Scissors, tone: 'blue' },
  STOCK_DAMAGED: { name: 'Damage recorded', Icon: PackageMinus, tone: 'rose' },
  STOCK_ADJUSTED: { name: 'Stock adjusted', Icon: SlidersHorizontal, tone: 'mint' }
};

function initialRead(key) {
  try {
    const values = JSON.parse(localStorage.getItem(key) || '[]');
    return Array.isArray(values) ? values.slice(0, 100) : [];
  } catch {
    return [];
  }
}

export function useNotificationFeed(role, alerts, recent) {
  const key = 'motobond.' + role + '.read-notifications';
  const [read, setRead] = useState(() => initialRead(key));
  const base = '/' + role;
  const items = [
    ...(alerts?.data?.items || []).slice(0, 1).map(row => ({
      id: 'alert:' + row._id + ':' + row.availableMetres + ':' + row.minimumStock,
      label: 'Low stock / ' + row.sku,
      summary: format(row.availableMetres) + ' m available / ' + format(row.minimumStock) + ' m minimum',
      to: base + '/inventory/' + row._id, Icon: TriangleAlert, tone: 'amber'
    })),
    ...(recent?.data?.items || []).slice(0, 2).map(row => ({
      id: row._id, label: (movementDetails[row.movementType]?.name || 'Stock movement') + ' / '
        + (row.quantity > 0 ? '+' : '') + format(row.quantity) + ' m',
      summary: new Date(row.createdAt).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' }),
      roll: row.rollId, ...(movementDetails[row.movementType] || { Icon: PackagePlus, tone: 'mint' })
    }))
  ];
  const unread = items.filter(item => !read.includes(item.id)).length;
  const error = alerts?.error || recent?.error;
  const loading = !error && (!alerts?.data || !recent?.data);

  useEffect(() => {
    function sync(event) { if (event.key === key) setRead(initialRead(key)); }
    window.addEventListener('storage', sync);
    return () => window.removeEventListener('storage', sync);
  }, [key]);

  function mark(ids) {
    const next = [...new Set([...ids, ...read])].slice(0, 100);
    setRead(next);
    try { localStorage.setItem(key, JSON.stringify(next)); } catch {}
  }
  return { items, unread, read, error, loading, mark, base };
}

export function NotificationList({ feed, onOpen }) {
  const inspect = useInspector();
  function open(item) {
    feed.mark([item.id]);
    onOpen?.();
    if (item.roll) inspect({ kind: 'roll', id: item.roll });
  }

  return <>
    {feed.error && <p className="ops-empty" role="status">{feed.items.length ? 'Some notifications may be stale.' : 'Notifications are unavailable.'}</p>}
    {feed.loading && <p className="ops-empty" role="status">Loading notifications...</p>}
    {!feed.loading && !feed.error && !feed.items.length && <p className="ops-empty">No recent notifications.</p>}
    <ul className="ops-notification-list">{feed.items.map(({ Icon, ...item }) => {
      const body = <><span className={'ops-event-icon ' + item.tone}><Icon size={18} aria-hidden="true" /></span>
        <span><strong>{item.label}</strong><small>{item.summary}</small></span>
        {!feed.read.includes(item.id) && <i className="ops-unread-dot" aria-label="Unread" />}</>;
      return <li key={item.id}>{item.to
        ? <WorkspaceLink to={item.to} onClick={() => open(item)}>{body}</WorkspaceLink>
        : <button type="button" onClick={() => open(item)}>{body}</button>}</li>;
    })}</ul>
  </>;
}

export function NotificationBell({ feed }) {
  const region = useRef(null);
  const trigger = useRef(null);
  const id = useId();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    function outside(event) { if (!region.current?.contains(event.target)) setOpen(false); }
    function escape(event) {
      if (event.key !== 'Escape') return;
      setOpen(false);
      trigger.current?.focus();
    }
    document.addEventListener('pointerdown', outside);
    document.addEventListener('keydown', escape);
    return () => {
      document.removeEventListener('pointerdown', outside);
      document.removeEventListener('keydown', escape);
    };
  }, [open]);

  return <div className="ops-notifications" ref={region} onBlur={event => {
    if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) setOpen(false);
  }}>
    <button type="button" className="ops-bell" ref={trigger} aria-label={feed.unread ? 'Notifications, ' + feed.unread + ' unread' : 'Notifications'}
      aria-expanded={open} aria-controls={id} onClick={() => setOpen(value => !value)}>
      <Bell size={20} aria-hidden="true" />{feed.unread > 0 && <span className="ops-bell-count" aria-hidden="true">{feed.unread}</span>}
    </button>
    <section id={id} className="ops-notification-panel" aria-labelledby={id + '-title'} hidden={!open}>
      <div className="ops-notification-heading"><h2 id={id + '-title'}>Notifications</h2>
        <button type="button" disabled={!feed.unread} className="ops-text-button" onClick={() => {
          feed.mark(feed.items.map(item => item.id));
          trigger.current?.focus();
        }}>Mark all as read</button>
      </div>
      <NotificationList feed={feed} onOpen={() => { trigger.current?.focus({ preventScroll: true }); setOpen(false); }} />
      <Link className="ops-notification-history" to={feed.base + '/history'} onClick={() => setOpen(false)}>View stock history <ArrowRight size={17} /></Link>
    </section>
  </div>;
}

export function EmployeeNotifications({ recent }) {
  const alerts = useData('/alerts/low-stock?limit=1');
  return <NotificationBell feed={useNotificationFeed('employee', alerts, recent)} />;
}
