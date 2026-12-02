import { Link, NavLink, Route, Routes, useLocation, useNavigate, useParams } from 'react-router-dom';
import { Activity, Archive, Boxes, ClipboardList, LayoutDashboard, PackagePlus, Scissors, ShieldCheck, TriangleAlert, Truck } from 'lucide-react';
import { Brand } from '../components/Navigation.jsx';
import { Receipt, CutForm, MasterForm } from './forms.jsx';
import { format, inventoryColumns, movementColumns, movementFilter, Records, State, Table, useData } from './ui.jsx';
import './workspace.css';

const employeeNav=[['','Overview',LayoutDashboard],['inventory','Inventory',Boxes],['stock-receipt','Receive stock',PackagePlus],['cutting','Cutting & damage',Scissors],['history','Stock history',Activity]];
const adminNav=[['dashboard','Dashboard',LayoutDashboard],['products','Products',Archive],['vendors','Vendors',Truck],['inventory','Inventory',Boxes],['adjustments','Stock adjustments',ClipboardList],['alerts','Low-stock alerts',TriangleAlert],['history','Stock history',Activity],['enquiries','Enquiries',ClipboardList]];
function Overview({base}) {
  const data=useData('/dashboard/summary');
  const recent=useData('/dashboard/recent-movements?limit=6');
  return <><State resource={data}>{s=><div className="ops-kpis">{[['Available metres',s.availableMetres,'m'],['Usable rolls',s.availableRolls,'rolls'],['Damaged length',s.damagedMetres,'m'],['Low-stock products',s.lowStock,'products'],['Usable stock value',s.knownValue,s.valueComplete?'purchase cost':'partial cost']].map(([label,n,unit])=><article key={label}><span>{label}</span><strong>{format(n)}</strong><small>{unit}</small></article>)}</div>}</State>
    <section className="ops-panel"><div className="ops-row"><h2>Recent stock movements</h2><Link to={base+'/history'}>View history</Link></div>
    <State resource={recent}>{s=><Table columns={movementColumns.slice(0,6)} items={s.items}/>}</State></section></>;
}
function Inventory({base,alerts=false}) {
  const categories=useData('/inventory-categories');
  return <Records path={alerts?'/alerts/low-stock':'/inventory'} columns={inventoryColumns(base)}
    filter={{key:'category',label:'Category',values:categories.data?.items||[]}}/>;
}
function RollDetail({base}) {
  const {productId}=useParams();
  const data=useData('/products/'+productId);
  return <><State resource={data}>{p=><h2>{p.name} <small>{p.sku}</small></h2>}</State>
    <Records path={'/inventory/'+productId+'/rolls'} filter={{key:'status',label:'Roll condition',values:['AVAILABLE','PARTIALLY_USED','DEPLETED','DAMAGED','WITH_DAMAGE']}}
      columns={ [['Roll ID',r=><Link to={base+'/rolls/'+r.rollId}>{r.rollId}</Link>],['Original (m)','originalLength'],['Remaining (m)','remainingLength'],['Damaged (m)','damagedLength'],['Status','status'],['Received',r=>new Date(r.receivedAt).toLocaleDateString()]] }/></>;
}
function PhysicalRoll() {
  const {rollId}=useParams();
  const data=useData('/rolls/'+encodeURIComponent(rollId));
  return <><State resource={data}>{r=><section className="ops-panel"><h2>{r.rollId}</h2><p>{r.status} · {r.remainingLength} m available of {r.originalLength} m received · {r.damagedLength} m damaged.</p></section>}</State>
    <h2>Roll movements</h2><Records path={'/movements?rollId='+encodeURIComponent(rollId)} columns={movementColumns} searchable={false}/></>;
}
function MasterList({kind}) {
  const base='/admin/'+kind;
  const link=(row,label)=><Link to={base+'/'+row._id+'/edit'}>{label}</Link>;
  const products=kind==='products';
  const columns=products?[['SKU','sku'],['Product',r=>link(r,r.name)],['Category','category'],['Threshold (m)','minimumStock'],['Status','status']]:
    [['Vendor code','vendorCode'],['Vendor',r=>link(r,r.vendorName)],['Contact','contactPerson'],['Status',r=>r.isActive?'Active':'Inactive'],['Purchases',r=><Link to={base+'/'+r._id+'/purchases'}>Purchase history</Link>]];
  return <><Link className="ops-action" to={base+'/create'}>Create {products?'product':'vendor'}</Link><Records path={'/'+kind} columns={columns}/></>;
}
function Editor({kind}) {
  const {id}=useParams();
  const navigate=useNavigate();
  const data=useData(id?'/'+kind+'/'+id:null);
  const saved=()=>navigate('/admin/'+kind,{state:{notice:'Changes saved.'}});
  return id?<State resource={data}>{record=><MasterForm key={record._id} kind={kind} record={record} onSave={saved}/>}</State>:<MasterForm kind={kind} onSave={saved}/>;
}
function VendorPurchases() {
  const {id}=useParams();
  return <Records path={'/vendors/'+id+'/purchases'} columns={ [['Purchase',r=><Link to={'/admin/purchases/'+r._id}>{r.purchaseNumber}</Link>],['Date',r=>new Date(r.purchaseDate).toLocaleDateString()],['Invoice','invoiceNumber'],['Rolls','totalRolls'],['Metres','totalLength'],['Amount','totalAmount']] }/>;
}
function PurchaseDetail() {
  const {id}=useParams();
  const data=useData('/purchases/'+id);
  return <State resource={data}>{p=><section className="ops-panel"><h2>{p.purchaseNumber}</h2><p>{p.invoiceNumber} · {p.totalRolls} rolls · {p.totalLength} m received</p>
    <Table items={p.items.map((line,i)=>({...line,_id:i}))} columns={ [['Product',r=><Link to={'/admin/inventory/'+r.productId}>View product rolls</Link>],['Rolls','rollCount'],['Metres per roll','rollLength'],['Cost per roll','purchasePrice']] }/></section>}</State>;
}
export default function Workspace({role}) {
  const admin=role==='admin';
  const base='/'+role;
  const {pathname,state}=useLocation();
  const nav=admin?adminNav:employeeNav;
  const parts=pathname.slice(base.length).split('/').filter(Boolean);
  let title=nav.find(([path])=>path===(parts[0]||''))?.[1]||'Dashboard';
  const action=parts.at(-1);
  if (action==='edit' || action==='create') title=(action==='edit'?'Edit ':'Create ')+(parts[0]==='products'?'product':'vendor');
  if (action==='purchases') title='Vendor purchases';
  if (parts[0]==='purchases') title='Purchase details';
  if (parts[0]==='rolls') title='Physical roll';
  if (parts[0]==='inventory' && parts[1]) title='Physical rolls';
  return <div className="ops"><aside><Brand/><p>{admin?'Administration':'Employee operations'}</p>
    <nav aria-label={role+' navigation'}>{nav.map(([path,label,Icon])=><NavLink key={path} end={!path} to={base+(path?'/'+path:'')}><Icon size={18}/>{label}</NavLink>)}</nav>
    <Link className="ops-account" to={base+'/account'}><ShieldCheck size={17}/>Account tools</Link></aside>
    <main><header><Link to="/">Company website</Link><span>Motobond Industries</span></header><div className="ops-body">
    <h1>{title}</h1>{state?.notice && <p role="status" className="ops-success">{state.notice}</p>}
    <Routes><Route index element={<Overview base={base}/>}/><Route path="dashboard" element={<Overview base={base}/>}/>
    <Route path="inventory" element={<Inventory base={base}/>}/><Route path="inventory/:productId" element={<RollDetail base={base}/>}/><Route path="rolls/:rollId" element={<PhysicalRoll/>}/>
    <Route path="history" element={<Records path="/movements" columns={movementColumns} filter={movementFilter}/>}/>
    {admin?<>{['products','vendors'].map(kind=><Route key={kind} path={kind}><Route index element={<MasterList kind={kind}/>}/><Route path="create" element={<Editor kind={kind}/>}/><Route path=":id/edit" element={<Editor kind={kind}/>}/></Route>)}
    <Route path="vendors/:id/purchases" element={<VendorPurchases/>}/><Route path="purchases/:id" element={<PurchaseDetail/>}/><Route path="alerts" element={<Inventory base={base} alerts/>}/>
    <Route path="adjustments" element={<CutForm adjust/>}/><Route path="enquiries" element={<Records path="/enquiries" searchable={false} columns={ [['Company','company'],['Contact','name'],['Email','email'],['Product','productInterest'],['Application','applicationDetails'],['Status','status']] }/>}/></>:
    <><Route path="stock-receipt" element={<Receipt/>}/><Route path="cutting" element={<CutForm/>}/></>}
    <Route path="*" element={<p>Page unavailable. <Link to={base}>Return to overview</Link></p>}/></Routes></div></main></div>;
}
