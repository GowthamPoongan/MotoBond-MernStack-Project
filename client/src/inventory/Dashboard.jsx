import { useContext, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowDownToLine, ArrowUpRight, Boxes, Cylinder, PackageMinus, Plus, Scissors, SlidersHorizontal, TriangleAlert, Mail } from 'lucide-react';
import { productPhotos } from '../public-site/productPhotos.js';
import { InventoryTable } from './InventoryTable.jsx';
import { AdminDashboardContext, NotificationList, movementDetails, useWorkspaceActivity } from './EmployeeNotifications.jsx';
import { useInspector } from './Inspector.jsx';
import MovementChart from './MovementChart.jsx';
import { WorkspaceLink } from './navigation.jsx';
import { format, State, useData } from './ui.jsx';
import './dashboard.css';

const events = {
  STOCK_RECEIVED: ['Stock received', 'Receipts'],
  STOCK_CUT: ['Tape cut', 'Cuts'],
  STOCK_DAMAGED: ['Damage recorded', 'Damage'],
  STOCK_ADJUSTED: ['Stock adjusted', 'Adjustments']
};

function SummaryStrip({ base, summary }) {
  return <State resource={summary}>{data => <div className="ops-summary-strip" role="group" aria-label="Inventory totals">
    <Summary to={base + '/inventory'} label="Usable rolls" value={data.availableRolls} icon={Cylinder} tone="mint" />
    <Summary to={base + '/inventory'} label="Remaining stock" value={data.availableMetres} icon={Boxes} tone="sage" unit="m" />
    <Summary to={base + '/alerts'} label="Low-stock SKUs" value={data.lowStock} icon={TriangleAlert} tone="amber" />
    <Summary to={base + '/history?type=STOCK_DAMAGED'} label="Damaged tape" value={data.damagedMetres} icon={PackageMinus} tone="rose" unit="m" />
  </div>}</State>;
}

function Summary({ to, label, value, unit, icon: Icon, tone }) {
  return <Link className="ops-summary-item" to={to} data-tone={tone}>
    <Icon className="ops-summary-icon" size={25} aria-hidden="true" />
    <span>{label}</span><strong>{format(value)}{unit && <small> {unit}</small>}</strong><ArrowUpRight size={15} aria-hidden="true" />
  </Link>;
}

function RecentActivity({ base, employee, admin }) {
  const [type, setType] = useState('');
  const shared = useWorkspaceActivity();
  const filtered = useData(shared && !type ? null : '/dashboard/recent-movements?limit=4' + (type ? '&type=' + type : ''));
  const recent = shared && !type ? shared : filtered;
  const inspect = useInspector();
  return <section className="ops-dash-section" aria-labelledby="activity-heading">
    <div className="ops-section-heading">
      <h2 id="activity-heading">Recent activity</h2>
      <Link to={base + '/history' + (type ? '?type=' + type : '')}>Stock history <ArrowUpRight size={15} /></Link>
    </div>
    <div className="ops-dash-filters" role="group" aria-label="Filter recent activity">
      <button type="button" aria-pressed={!type} onClick={() => setType('')}>All</button>
      {Object.entries(events).map(([key, [, filter]]) =>
        <button key={key} type="button" aria-pressed={type === key} onClick={() => setType(key)}>{filter}</button>
      )}
    </div>
    <State resource={recent}>{({ items }) => items.length
      ? <ul className="ops-feed">
        {(employee ? items.slice(0, 2) : admin ? items.slice(0, 3) : items).map(movement => {
          const detail = movementDetails[movement.movementType];
          const Icon = detail?.Icon;
          return <li key={movement._id} data-tone={detail?.tone}>
          {(employee || admin) && Icon && <span className={'ops-event-icon ' + detail.tone}><Icon size={19} aria-hidden="true" /></span>}
          <div><strong>{events[movement.movementType]?.[0] || movement.movementType}</strong>
            <button type="button" className="ops-text-button" onClick={() => inspect({ kind: 'roll', id: movement.rollId })}>
              Roll {movement.rollId.slice(-8).toUpperCase()}
            </button>
            {movement.reason && <small>{movement.reason}</small>}
          </div>
          <div><strong>{movement.quantity > 0 ? '+' : ''}{format(movement.quantity)} m</strong>
            <time dateTime={movement.createdAt}>{new Date(movement.createdAt).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' })}</time>
          </div>
        </li>})}
      </ul> : <p className="ops-empty">No stock movements match this filter.</p>
    }</State>
  </section>;
}

function LowStock({ resource }) {
  return <section className="ops-dash-section" aria-labelledby="stock-exceptions-heading">
    <div className="ops-section-heading">
      <h2 id="stock-exceptions-heading"><TriangleAlert size={17} /> Low-stock exceptions</h2>
      <Link to="/admin/alerts">All low-stock items <ArrowUpRight size={15} /></Link>
    </div>
    <State resource={resource}>{({ items }) => items.length ? <ul className="ops-feed ops-admin-low-list">
      <li className="ops-admin-low-label" aria-hidden="true"><span>SKU</span><span>Stock / Minimum</span></li>
      {items.map(item => <li key={item._id}>
        <WorkspaceLink to={'/admin/inventory/' + item._id}>{item.sku}</WorkspaceLink>
        <span>{format(item.availableMetres)} m / {format(item.minimumStock)} m min</span>
      </li>)}
    </ul> : <p className="ops-empty">No low-stock items.</p>}</State>
  </section>;
}

function PendingEnquiries({ resource }) {
  return <section className="ops-dash-section" aria-labelledby="pending-enquiries-heading">
    <div className="ops-section-heading"><h2 id="pending-enquiries-heading"><Mail size={17} /> Pending enquiries</h2>
      <State resource={resource}>{({total}) => <Link to="/admin/enquiries?status=pending">View queue ({format(total)}) <ArrowUpRight size={15} /></Link>}</State></div>
    <State resource={resource}>{({ items }) => items.length
      ? <ul className="ops-feed ops-enquiry-feed">{items.map(item => <li key={item._id}>
        <div><strong>{item.company}</strong><small>{item.productInterest.replaceAll('-', ' ')}</small></div>
        <small>{item.status}</small>
      </li>)}</ul>
      : <p className="ops-empty">No enquiries awaiting follow-up.</p>}
    </State>
  </section>;
}

const actions = [
  ['/stock-receipt', 'Receive stock', ArrowDownToLine],
  ['/cutting', 'Record a cut', Scissors],
  ['/cutting?mode=damage', 'Report damage', PackageMinus]
];

function Adjustments({ resource }) {
  return <section className="ops-dash-section ops-admin-adjustments" aria-labelledby="adjustments-heading">
    <div className="ops-section-heading"><h2 id="adjustments-heading"><SlidersHorizontal size={17} /> Stock adjustments</h2></div>
    <State resource={resource}>{({ total }) => <div className="ops-adjustments-body">
      <Link to="/admin/history?type=STOCK_ADJUSTED">{format(total)} recorded <ArrowUpRight size={15} /></Link>
    </div>}</State>
  </section>;
}

function OperationsInbox({ feed }) {
  return <aside className="ops-dash-section ops-admin-inbox" aria-labelledby="ops-inbox-title">
    <header><h2 id="ops-inbox-title">Operations inbox</h2></header>
    <section aria-labelledby="ops-inbox-notifications" className="ops-admin-inbox-notices">
      <div className="ops-section-heading">
        <h3 id="ops-inbox-notifications">Notifications</h3>
        {feed.unread > 0 && <button type="button" className="ops-text-button" onClick={() => feed.mark(feed.items.map(item => item.id))}>Mark all as read</button>}
      </div>
      <NotificationList feed={feed} />
    </section>
    <RecentActivity base="/admin" admin />
  </aside>;
}

function DashboardInventory({ base }) {
  return <section className="ops-dash-section" aria-labelledby="inventory-table-heading">
    <div className="ops-section-heading"><h2 id="inventory-table-heading">Inventory</h2>
      <div className="ops-section-links"><a href="#activity-heading">Recent activity</a><Link to={base + '/inventory'}>Full inventory <ArrowUpRight size={15} /></Link></div>
    </div>
    <InventoryTable base={base} dashboard />
  </section>;
}

const adminTapePhoto = ['double-sided-acrylic-foam-tape', 'wire-harness-tape', 'automotive-masking-tape', 'sealing-damping-tapes', 'surface-protection-films']
  .map(slug => productPhotos({ slug }).roll).find(Boolean);

function AdminDashboard() {
  const { period, setPeriod, alerts, notices } = useContext(AdminDashboardContext);
  const summary = useData('/dashboard/summary');
  const enquiries = useData('/enquiries?status=pending&limit=4');
  const adjustments = useData('/movements?type=STOCK_ADJUSTED&limit=1');
  return <div className="ops-dashboard ops-admin-dashboard">
    <div className="ops-dashboard-heading">
      <div><p>Administrator workspace</p><h1>Inventory dashboard</h1></div>
      <nav className="ops-admin-actions" aria-label="Quick actions">
        <WorkspaceLink className="ops-action" to="/admin/adjustments"><Plus size={21} />Adjust stock</WorkspaceLink>
        <WorkspaceLink to="/admin/products/create"><Boxes size={21} />Add product</WorkspaceLink>
      </nav>
    </div>
    <div className="ops-admin-grid">
      <div className="ops-admin-main">
        <SummaryStrip base="/admin" summary={summary} />
        <div className="ops-admin-chart-row">
          <MovementChart admin period={period} onPeriodChange={setPeriod} />
          <figure className="ops-admin-tape-art"><img src={adminTapePhoto || "/assets/hero-tape-rolls.webp"} alt="" /><figcaption>{adminTapePhoto ? "Motobond tape photo" : "Representative tape illustration"}</figcaption></figure>
        </div>
        <div className="ops-exceptions">
          <LowStock resource={alerts} />
          <div className="ops-admin-queues">
            <PendingEnquiries resource={enquiries} />
            <Adjustments resource={adjustments} />
          </div>
        </div>
      </div>
      <OperationsInbox feed={notices} />
    </div>
    <DashboardInventory base="/admin" />
  </div>;
}

function EmployeeDashboard() {
  const base = '/employee';
  const summary = useData('/dashboard/summary');
  return <div className="ops-dashboard ops-employee-dashboard">
    <div className="ops-dashboard-heading">
      <div><p>Employee workspace</p><h1>Stock overview</h1></div>
      <nav className="ops-daily-actions" aria-label="Quick actions">
        {actions.map(([path, label, Icon]) => <WorkspaceLink className={path === '/stock-receipt' ? 'ops-action' : ''} key={path} to={base + path}>
          <Icon size={17} aria-hidden="true" />{label}
        </WorkspaceLink>)}
      </nav>
    </div>
    <SummaryStrip base={base} summary={summary} />
    <div className="ops-dashboard-columns">
      <MovementChart employee />
      <div className="ops-employee-activity-column">
        <figure className="ops-employee-tape-banner"><img src="/assets/hero-tape-rolls.webp" alt="" /><figcaption>Representative tape artwork</figcaption></figure>
        <RecentActivity base={base} employee />
      </div>
    </div>
    <DashboardInventory base={base} />
  </div>;
}

export default function Dashboard({ role }) {
  return role === 'admin' ? <AdminDashboard /> : <EmployeeDashboard />;
}
