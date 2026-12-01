import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, ArrowRight, Building2, ClipboardList, LogOut, Megaphone, Package, UserRound } from 'lucide-react';
import { enquiryStatuses } from '../../../shared/content.js';
import { api } from '../api.js';
import { Brand } from '../components/Navigation.jsx';

function useResource(path, onUnauthorized) {
  const [resource, setResource] = useState({ data: null, error: '' });
  const [version, setVersion] = useState(0);
  useEffect(() => {
    const controller = new AbortController();
    api(path, { signal: controller.signal })
      .then(data => setResource({ data, error: '' }))
      .catch(error => {
        if (error.name === 'AbortError') return;
        if (error.status === 401 || error.status === 403) onUnauthorized();
        else setResource({ data: null, error: error.message });
      });
    return () => controller.abort();
  }, [path, version, onUnauthorized]);
  return { ...resource, refresh: () => { setResource({ data: null, error: '' }); setVersion(n => n + 1); } };
}

function Pending({ error, retry }) {
  return error
    ? <div className="portal-card"><p role="alert">{error}</p><button className="outline-button" onClick={retry}>Try again</button></div>
    : <p role="status">Loading…</p>;
}

function SignIn({ role, title, onSignIn }) {
  const [error, setError] = useState('');
  const [pending, setPending] = useState(false);

  async function submit(event) {
    event.preventDefault();
    if (pending) return;
    const form = event.currentTarget;
    setError('');
    setPending(true);
    try {
      const data = await api('/auth/login', { method: 'POST', body: { ...Object.fromEntries(new FormData(form)), role } });
      form.reset();
      onSignIn(data.user);
    } catch (failure) {
      setError(failure.message);
    } finally {
      setPending(false);
    }
  }

  return <motion.section className="portal-card sign-in" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
    <p className="eyebrow">MOTOBOND INDUSTRIES</p><h1>{title}</h1><p>Sign in with your Motobond account.</p>
    <form className="portal-form" onSubmit={submit}>
      <label>Email<input name="email" type="email" autoComplete="username" maxLength="254" required /></label>
      <label>Password<input name="password" type="password" autoComplete="current-password" required /></label>
      <button className="button" disabled={pending}>{pending ? 'Signing in…' : 'Sign in'} <ArrowRight size={16} /></button>
      {error && <p className="portal-error" role="alert">{error}</p>}
    </form>
  </motion.section>;
}

function EmployeeDashboard({ onUnauthorized }) {
  const { data, error, refresh } = useResource('/employee/dashboard', onUnauthorized);
  if (!data) return <Pending error={error} retry={refresh} />;
  const { profile, announcement } = data;
  return <div className="employee-grid">
    <section className="portal-card"><UserRound size={23} className="feature-icon" /><h2>Profile</h2>
      <dl><dt>Name</dt><dd>{profile.name}</dd><dt>Work email</dt><dd>{profile.email}</dd>{profile.employeeId && <><dt>Employee ID</dt><dd>{profile.employeeId}</dd></>}</dl>
    </section>
    <section className="portal-card"><Megaphone size={23} className="feature-icon" /><h2>Announcements</h2><p className="preserve-lines">{announcement || 'There are no announcements at the moment.'}</p></section>
  </div>;
}

function Overview({ onUnauthorized }) {
  const { data, error, refresh } = useResource('/admin/dashboard', onUnauthorized);
  if (!data) return <Pending error={error} retry={refresh} />;
  return <section className="admin-metrics" aria-label="Dashboard totals">
    {[['Active products', data.activeProducts], ['Total enquiries', data.enquiries], ['New enquiries', data.newEnquiries]].map(([label, value]) =>
      <article className="portal-card" key={label}><p>{label}</p><strong>{value}</strong></article>
    )}
  </section>;
}

function Enquiries({ onUnauthorized }) {
  const [filter, setFilter] = useState('');
  const [page, setPage] = useState(1);
  const [notice, setNotice] = useState('');
  const [pending, setPending] = useState('');
  const params = new URLSearchParams({ page: String(page) });
  if (filter) params.set('status', filter);
  const { data, error, refresh } = useResource('/admin/enquiries?' + params, onUnauthorized);

  async function update(event, item) {
    event.preventDefault();
    const status = new FormData(event.currentTarget).get('status');
    setNotice('');
    setPending(item._id);
    try {
      await api('/admin/enquiries/' + item._id, { method: 'PATCH', body: { status } });
      setNotice('Enquiry status updated.');
      refresh();
    } catch (failure) {
      if (failure.status === 401 || failure.status === 403) onUnauthorized();
      else setNotice(failure.message);
    } finally {
      setPending('');
    }
  }

  return <section className="workspace-panel" aria-label="Enquiry management">
    <div className="portal-toolbar"><h2>Enquiries</h2><label>Status <select value={filter} onChange={event => { setFilter(event.target.value); setPage(1); }}><option value="">All statuses</option>{enquiryStatuses.map(status => <option key={status}>{status}</option>)}</select></label></div>
    {notice && <p role="status">{notice}</p>}
    {data && data.items.length === 0 && <p>No enquiries match this view.</p>}
    {!data && <Pending error={error} retry={refresh} />}
    <div className="admin-list">{data?.items.map(item => <article key={item._id} className="portal-card enquiry-record">
      <div><h3>{item.company}</h3><p>{item.name} · <a href={'mailto:' + item.email}>{item.email}</a> · {item.phone}</p><p><strong>Product:</strong> {item.productInterest}</p><p className="preserve-lines">{item.applicationDetails}</p>{item.expectedQuantity && <p><strong>Quantity:</strong> {item.expectedQuantity}</p>}</div>
      <form className="portal-form status-form" onSubmit={event => update(event, item)}><label>Status<select name="status" key={item.status} defaultValue={item.status}>{enquiryStatuses.map(status => <option key={status}>{status}</option>)}</select></label><button className="outline-button" disabled={Boolean(pending)}>{pending === item._id ? 'Saving…' : 'Save status'}</button></form>
    </article>)}</div>
    {data?.pages > 1 && <div className="pagination"><button className="outline-button" disabled={page === 1} onClick={() => setPage(page - 1)}>Previous</button><span>Page {page} of {data.pages}</span><button className="outline-button" disabled={page >= data.pages} onClick={() => setPage(page + 1)}>Next</button></div>}
  </section>;
}

function ProductEditor({ product, onClose, onSave, onUnauthorized }) {
  const [pending, setPending] = useState(false);
  const [error, setError] = useState('');
  const isEdit = Boolean(product._id);

  async function submit(event) {
    event.preventDefault();
    if (pending) return;
    setPending(true);
    setError('');
    const fields = Object.fromEntries(new FormData(event.currentTarget));
    for (const key of ['applications', 'specifications', 'images']) {
      fields[key] = fields[key].split('\n').map(value => value.trim()).filter(Boolean);
    }
    try {
      await api('/admin/products' + (isEdit ? '/' + product._id : ''), { method: isEdit ? 'PATCH' : 'POST', body: fields });
      onSave();
    } catch (failure) {
      if (failure.status === 401 || failure.status === 403) onUnauthorized();
      else setError(failure.message);
    } finally {
      setPending(false);
    }
  }

  return <form className="portal-card portal-form product-editor" onSubmit={submit}>
    <h3>{isEdit ? 'Edit product' : 'New product'}</h3>
    <div className="form-grid">
      <label>Name<input required name="name" defaultValue={product.name} maxLength="140" /></label>
      <label>Slug<input required name="slug" defaultValue={product.slug} pattern="[a-z0-9]+(?:-[a-z0-9]+)*" maxLength="150" /></label>
      <label>Category<input required name="category" defaultValue={product.category} maxLength="60" /></label>
      <label>Status<select name="status" defaultValue={product.status || 'active'}><option value="active">Active</option><option value="inactive">Inactive</option></select></label>
      <label>Display order<input required name="order" type="number" min="0" max="9999" defaultValue={product.order ?? 100} /></label>
      <label>Card tint<input required type="color" name="color" defaultValue={product.color || '#edf7f0'} /></label>
      <label className="field-full">Description<textarea required rows="3" name="description" maxLength="2500" defaultValue={product.description} /></label>
      {['applications', 'specifications', 'images'].map(key => <label className="field-full" key={key}>{key === 'images' ? 'Approved /assets/ image paths' : key[0].toUpperCase() + key.slice(1)} (one per line)<textarea name={key} rows="2" defaultValue={product[key]?.join('\n')} /></label>)}
    </div>
    {error && <p role="alert" className="portal-error">{error}</p>}
    <div className="inline-actions"><button className="button" disabled={pending}>{pending ? 'Saving…' : 'Save product'}</button><button type="button" className="outline-button" disabled={pending} onClick={onClose}>Cancel</button></div>
  </form>;
}

function ProductsAdmin({ onUnauthorized }) {
  const { data, error, refresh } = useResource('/admin/products', onUnauthorized);
  const [editing, setEditing] = useState(null);
  const [notice, setNotice] = useState('');
  const saved = () => { setEditing(null); setNotice('Product saved.'); refresh(); };
  return <section className="workspace-panel" aria-label="Product management">
    <div className="portal-toolbar"><h2>Products</h2><button className="button" onClick={() => { setNotice(''); setEditing({}); }}>New product</button></div>
    {notice && <p role="status">{notice}</p>}
    {editing && <ProductEditor product={editing} key={editing._id || 'new'} onClose={() => setEditing(null)} onSave={saved} onUnauthorized={onUnauthorized} />}
    {!data && <Pending error={error} retry={refresh} />}
    <div className="admin-list">{data?.items.map(item => <article className="portal-card product-record" key={item._id}><div><h3>{item.name}</h3><p>{item.category} · {item.status}</p></div><button className="outline-button" onClick={() => { setNotice(''); setEditing(item); }}>Edit product</button></article>)}</div>
  </section>;
}

function ContentAdmin({ onUnauthorized }) {
  const { data, error, refresh } = useResource('/admin/content', onUnauthorized);
  const [notice, setNotice] = useState('');
  const [pending, setPending] = useState(false);
  async function submit(event) {
    event.preventDefault();
    setNotice('');
    setPending(true);
    try {
      await api('/admin/content', { method: 'PUT', body: Object.fromEntries(new FormData(event.currentTarget)) });
      setNotice('Company content saved.');
    } catch (failure) {
      if (failure.status === 401 || failure.status === 403) onUnauthorized();
      else setNotice(failure.message);
    } finally {
      setPending(false);
    }
  }
  if (!data) return <Pending error={error} retry={refresh} />;
  return <form className="portal-card portal-form" onSubmit={submit}><h2>Company content</h2>
    <label>Landing-page introduction<textarea required name="intro" rows="4" maxLength="700" defaultValue={data.intro} /></label>
    <label>Contact description<textarea required name="contact" rows="2" maxLength="350" defaultValue={data.contact} /></label>
    <label>Employee announcement<textarea name="announcement" rows="4" maxLength="2500" defaultValue={data.announcement} /></label>
    <button className="button" disabled={pending}>{pending ? 'Saving…' : 'Save content'}</button>{notice && <p role="status">{notice}</p>}
  </form>;
}

const adminTabs = [
  ['Overview', Building2, Overview], ['Enquiries', ClipboardList, Enquiries],
  ['Products', Package, ProductsAdmin], ['Company content', Megaphone, ContentAdmin]
];

function AdminDashboard({ onUnauthorized }) {
  const [tab, setTab] = useState(0);
  const Dashboard = adminTabs[tab][2];
  return <><nav className="admin-tabs" aria-label="Admin sections">{adminTabs.map(([label, Icon], index) => <button key={label} className="outline-button" aria-pressed={index === tab} onClick={() => setTab(index)}><Icon size={16} />{label}</button>)}</nav><Dashboard onUnauthorized={onUnauthorized} /></>;
}

export function Portal({ role }) {
  const title = role === 'admin' ? 'Admin Portal' : 'Employee Portal';
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [signingOut, setSigningOut] = useState(false);
  const onUnauthorized = useCallback(() => { setUser(null); setError('Your session ended. Sign in to continue.'); }, []);
  useEffect(() => {
    const controller = new AbortController();
    api('/auth/me', { signal: controller.signal })
      .then(data => { if (data.user.role === role) setUser(data.user); })
      .catch(error => {
        if (error.name !== 'AbortError' && error.status !== 401) setError(error.message);
      })
      .finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, [role]);

  async function signOut() {
    setSigningOut(true);
    setError('');
    try {
      await api('/auth/logout', { method: 'POST' });
      setUser(null);
    } catch (failure) {
      setError(failure.message);
    } finally {
      setSigningOut(false);
    }
  }

  return <div className="portal-layout">
    <header className="portal-header"><Brand /><Link to="/" className="text-button"><ArrowLeft size={16} /> Company website</Link></header>
    <main className={user ? 'portal-workspace' : 'portal-login'}>
      {error && <p className="portal-error" role="alert">{error}</p>}
      {loading && <p role="status">Checking your session…</p>}
      {!loading && !user && <SignIn role={role} title={title} onSignIn={newUser => { setError(''); setUser(newUser); }} />}
      {user && <>
        <div className="portal-toolbar portal-title"><div><p className="eyebrow">{title.toUpperCase()}</p><h1>Welcome, {user.name}.</h1></div><button className="outline-button" onClick={signOut} disabled={signingOut}><LogOut size={16} />{signingOut ? 'Signing out…' : 'Sign out'}</button></div>
        {role === 'admin' ? <AdminDashboard onUnauthorized={onUnauthorized} /> : <EmployeeDashboard onUnauthorized={onUnauthorized} />}
      </>}
    </main>
  </div>;
}
