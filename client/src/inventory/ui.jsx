import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api.js';

export const format = n => Number(n).toLocaleString(undefined,{maximumFractionDigits:3});
export function useData(path, revision = 0) {
  const [resource,set] = useState({});
  const [retry,setRetry] = useState(0);
  useEffect(() => {
    if (!path) return;
    const controller = new AbortController();
    api(path,{signal:controller.signal}).then(data=>set({path,revision,retry,data})).catch(error=>{
      if (!controller.signal.aborted) set({path,revision,retry,error:error.message,errorStatus:error.status});
    });
    return () => controller.abort();
  },[path,revision,retry]);
  const current = resource.path===path && resource.revision===revision && resource.retry===retry ? resource : {};
  return {...current,reload:()=>setRetry(n=>n+1)};
}
export function State({resource,children}) {
  if (resource.error) return <div className="ops-state" role="alert">{resource.error} <button onClick={resource.reload}>Try again</button></div>;
  if (!resource.data) return <div className="ops-skeleton" role="status">Loading records…</div>;
  return children(resource.data);
}
export function Table({columns,items}) {
  if (!items.length) return <p className="ops-state">No matching records.</p>;
  return <div className="ops-scroll"><table><thead><tr>{columns.map(([label])=><th key={label}>{label}</th>)}</tr></thead>
    <tbody>{items.map(row=><tr key={row._id}>{columns.map(([label,read])=><td key={label}>{typeof read==='function' ? read(row) : row[read] ?? '—'}</td>)}</tr>)}</tbody></table></div>;
}
export function Records({path,columns,filter,revision=0,searchable=true}) {
  const [q,setQ]=useState('');
  const [page,setPage]=useState(1);
  const [choice,setChoice]=useState('');
  const params=new URLSearchParams({page,limit:20,q});
  if (choice && filter) params.set(filter.key,choice);
  const data=useData(path+(path.includes('?')?'&':'?')+params,revision);
  return <section className="ops-panel">
    <div className="ops-tools">{searchable && <label>Search<input type="search" value={q} placeholder="Search records" onChange={e=>{setQ(e.target.value);setPage(1);}}/></label>}
    {filter && <label>{filter.label}<select value={choice} onChange={e=>{setChoice(e.target.value);setPage(1);}}><option value="">All</option>{filter.values.map(v=><option key={v}>{v}</option>)}</select></label>}</div>
    <State resource={data}>{result=><><Table items={result.items} columns={columns}/><div className="ops-pages"><small>{result.total} records · Page {page} of {Math.max(1,result.pages)}</small>
    <button disabled={page<=1} onClick={()=>setPage(page-1)}>Previous</button><button disabled={page>=result.pages} onClick={()=>setPage(page+1)}>Next</button></div></>}</State>
  </section>;
}
export const movementColumns=[['Date',r=>new Date(r.createdAt).toLocaleString()],['Movement','movementType'],['Roll','rollId'],['Change (m)','quantity'],['Before (m)','previousLength'],['After (m)','newLength'],['Reason','reason'],['Reference',r=>r.reference || r.movementNumber]];
export const movementFilter={key:'type',label:'Movement',values:['STOCK_RECEIVED','STOCK_CUT','STOCK_DAMAGED','STOCK_ADJUSTED']};
export function inventoryColumns(base) {
  return [['Product',r=><Link to={base+'/inventory/'+r._id}>{r.name}</Link>],['SKU','sku'],['Category','category'],['Usable rolls','availableRolls'],['Available (m)','availableMetres'],['Damaged (m)','damagedMetres'],['Minimum (m)','minimumStock'],['Value',r=>(r.uncostedRolls?'Incomplete · ':'')+format(r.knownValue)],['Status',r=>r.status==='inactive'?'Inactive':r.lowStock?'Low stock':r.availableRolls?'Available':'Out of stock']];
}
