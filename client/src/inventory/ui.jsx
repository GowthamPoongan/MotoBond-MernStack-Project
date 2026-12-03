import { useEffect, useId, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { api } from '../api.js';
import { useInventoryView } from './navigation.jsx';
import { useWorkspaceRefresh } from './refresh.jsx';

export const format = n => Number(n).toLocaleString(undefined,{maximumFractionDigits:3});
export function useData(path, revision = 0, request = api) {
  const workspace = useWorkspaceRefresh();
  const generation = workspace?.revision ?? 0;
  const report = workspace?.report;
  const id = useId();
  const [resource, set] = useState({});
  const [retry, setRetry] = useState(0);
  useEffect(() => {
    if (!path) return;
    const controller = new AbortController();
    request(path, { signal: controller.signal }).then(data => {
      if (!controller.signal.aborted) set({ path, revision, generation, retry, data, updatedAt: Date.now() });
    }).catch(error => {
      if (!controller.signal.aborted) set(previous => ({
        ...(previous.path === path && ![401, 403, 404].includes(error.status) ? { data: previous.data, updatedAt: previous.updatedAt } : {}),
        path, revision, generation, retry, error: error.message, errorStatus: error.status
      }));
    });
    return () => controller.abort();
  }, [path, revision, generation, retry, request]);
  const current = resource.path === path ? resource : {};
  const pending = Boolean(path && (current.revision !== revision || current.generation !== generation || current.retry !== retry));
  const updatedAt = current.updatedAt;
  const error = pending ? undefined : current.error;
  useEffect(() => {
    if (!path || !report) return;
    return () => report(id, null);
  }, [path, report, id]);
  useEffect(() => {
    if (path) report?.(id, { updatedAt, pending, error });
  }, [path, report, id, updatedAt, pending, error]);
  return { ...current, error, pending, reload: () => setRetry(n => n + 1) };
}
export function State({resource,children}) {
  if (resource.error && !resource.data) return <div className="ops-state" role="alert">{resource.error} <button onClick={resource.reload}>Try again</button></div>;
  if (!resource.data) return <div className="ops-skeleton" role="status">Loading records…</div>;
  return <>{resource.error && <p className="ops-stale" role="status">Results may be stale. <button type="button" onClick={resource.reload}>Retry</button></p>}{children(resource.data)}</>;
}
export function Table({columns,items}) {
  if (!Array.isArray(items) || !items.length) return <p className="ops-state">No matching records.</p>;
  return <div className="ops-table-scroll"><table className="ops-record-table" role="table">
    <thead role="rowgroup"><tr role="row">{columns.map(([label])=><th scope="col" role="columnheader" key={label}>{label}</th>)}</tr></thead>
    <tbody role="rowgroup">{items.map(row=><tr role="row" key={row._id}>
      {columns.map(([label,read])=>{
        const value = typeof read==='function' ? read(row) : row[read];
        return <td role="cell" key={label}>
          <span className="ops-mobile-label" aria-hidden="true">{label}</span>
          <span className="ops-cell-value">{value === '' ? '—' : value ?? '—'}</span>
        </td>;
      })}
    </tr>)}</tbody>
  </table></div>;
}
export function Records({path,columns,filter,filterResource,revision=0,searchable=true,limit=12,inheritSearch=true,viewKey}) {
  const list = useRef(null);
  const [search] = useSearchParams();
  const view = useInventoryView(viewKey);
  const [q,setQ]=useState(() => view?.previous?.q ?? (searchable && inheritSearch ? (search.get('q') || '').slice(0, 100) : ''));
  const [page,setPage]=useState(() => view?.previous?.page ?? 1);
  const [choice,setChoice]=useState(() => {
    const value = inheritSearch && filter && search.get(filter.key);
    return view?.previous?.choice ?? (value || '');
  });
  useEffect(() => { view?.remember({ q, page, choice }); }, [view, q, page, choice]);
  const params=new URLSearchParams({page,limit,q});
  if (choice && filter) params.set(filter.key,choice);
  const data=useData(path+(path.includes('?')?'&':'?')+params,revision);
  function changePage(next) {
    setPage(next);
    if (list.current?.closest('.ops-record-scroll')) {
      list.current.querySelector('.ops-table-scroll')?.scrollTo({ top: 0, behavior: 'instant' });
    } else {
      list.current?.scrollIntoView({ block: 'start' });
    }
  }
  return <section className="ops-panel ops-records" ref={list}>
    <div className="ops-tools">{searchable && <label>Search<input type="search" value={q} maxLength={100} placeholder="Search records" onChange={e=>{setQ(e.target.value);setPage(1);}}/></label>}
    {filter && <label>{filter.label}<select value={choice} onChange={e=>{setChoice(e.target.value);setPage(1);}}><option value="">All</option>{filter.values.map(v=><option key={v} value={v}>{filter.labels?.[v] ?? v}</option>)}</select></label>}{filterResource?.error && <small role="status">Could not load categories. <button type="button" onClick={filterResource.reload}>Retry</button></small>}</div>
    <State resource={data}>{result=><><p className="ops-record-count" role="status">{format(result.total)} {result.total === 1 ? 'record' : 'records'}{result.pages > 1 && ' · Page ' + page + ' of ' + result.pages}</p>
    <Table items={result.items} columns={columns}/>
    {result.pages > 1 && <nav className="ops-pages" aria-label="Record pages">
      <button disabled={page<=1} onClick={()=>changePage(page-1)}>Previous</button><button disabled={page>=result.pages} onClick={()=>changePage(page+1)}>Next</button>
    </nav>}</>}</State>
  </section>;
}
const rollLabels={AVAILABLE:'Available',PARTIALLY_USED:'Partially used',DEPLETED:'Depleted',DAMAGED:'Damaged'};
export function RollBalances({roll}) {
  return <dl className="ops-roll-balances">
    <div><dt>Current status</dt><dd>{rollLabels[roll.status] ?? roll.status}</dd></div>
    <div><dt>Remaining</dt><dd>{format(roll.remainingLength)} m</dd></div>
    <div><dt>Original</dt><dd>{format(roll.originalLength)} m</dd></div>
    <div><dt>Damaged</dt><dd>{format(roll.damagedLength)} m</dd></div>
  </dl>;
}
export const movementColumns=[['Date',r=>new Date(r.createdAt).toLocaleString()],['Movement','movementType'],['Roll','rollId'],['Change (m)','quantity'],['Before (m)','previousLength'],['After (m)','newLength'],['Reason','reason'],['Reference',r=>r.reference || r.movementNumber]];
export const movementFilter={key:'type',label:'Movement',values:['STOCK_RECEIVED','STOCK_CUT','STOCK_DAMAGED','STOCK_ADJUSTED']};
export function inventoryColumns(base) {
  return [['Product',r=><Link to={base+'/inventory/'+r._id}>{r.name}</Link>],['SKU','sku'],['Category','category'],['Usable rolls','availableRolls'],['Available (m)','availableMetres'],['Damaged (m)','damagedMetres'],['Minimum (m)','minimumStock'],['Value',r=>(r.uncostedRolls?'Incomplete · ':'')+format(r.knownValue)],['Status',r=>r.status==='inactive'?'Inactive':r.lowStock?'Low stock':r.availableRolls?'Available':'Out of stock']];
}
