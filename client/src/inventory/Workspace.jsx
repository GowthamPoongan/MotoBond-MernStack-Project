import { Link, Route, Routes, useLocation, useNavigate, useParams } from 'react-router-dom';
import { Receipt, CutForm, MasterForm } from './forms.jsx';
import { movementColumns, movementFilter, Records, RollBalances, State, Table, useData } from './ui.jsx';
import './workspace.css';
import Dashboard from './Dashboard.jsx';
import { InventoryTable } from './InventoryTable.jsx';
import { InspectorProvider, useInspector } from './Inspector.jsx';
import { WorkspaceRefresh } from './refresh.jsx';
import { WorkspaceBack, WorkspaceNavigationProvider, WorkspaceScrollRestore } from './navigation.jsx';
import { WorkspaceShell, adminSections, employeeSections } from './WorkspaceShell.jsx';
import './operational.css';
import './employee.css';
import './admin.css';

function RollDetail({base}) {
  const {productId}=useParams();
  const inspect=useInspector();
  const data=useData('/products/'+productId);
  return <><State resource={data}>{p=><h2>{p.name} <small>{p.sku}</small></h2>}</State>
    <Records viewKey="rolls" path={'/inventory/'+productId+'/rolls'} filter={{key:'status',label:'Roll condition',values:['AVAILABLE','PARTIALLY_USED','DEPLETED','DAMAGED','WITH_DAMAGE']}}
      columns={ [['Roll ID',r=><button type="button" className="ops-text-button" onClick={()=>inspect({kind:'roll',id:r.rollId})}>{r.rollId}</button>],['Original (m)','originalLength'],['Remaining (m)','remainingLength'],['Damaged (m)','damagedLength'],['Status','status'],['Received',r=>new Date(r.receivedAt).toLocaleDateString()]] }/></>;
}
function PhysicalRoll() {
  const {rollId}=useParams();
  const data=useData('/rolls/'+encodeURIComponent(rollId));
  return <><State resource={data}>{r=><section className="ops-panel"><h2 className="ops-roll-id">{r.rollId}</h2><RollBalances roll={r}/></section>}</State>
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
  const {pathname,search,state}=useLocation();
  const nav=(admin?adminSections:employeeSections).flatMap(([,links])=>links);
  const parts=pathname.slice(base.length).split('/').filter(Boolean);
  const overview = !parts.length || parts[0] === 'dashboard';
  let title=nav.find(([path])=>path===(parts[0]||''))?.[1]||'Dashboard';
  const action=parts.at(-1);
  if (action==='edit' || action==='create') title=(action==='edit'?'Edit ':'Create ')+(parts[0]==='products'?'product':'vendor');
  if (action==='purchases') title='Vendor purchases';
  if (parts[0]==='purchases') title='Purchase details';
  if (parts[0]==='rolls') title='Physical roll';
  if (parts[0]==='inventory' && parts[1]) title='Physical rolls';
  if (parts[0] === 'cutting') title = 'Cutting & damage';
  if (action === 'alerts') title = 'Low-stock alerts';
  const section = { rolls: 'inventory', purchases: 'vendors' }[parts[0]] ?? parts[0];
  const damage = !admin && section === 'cutting' && new URLSearchParams(search).get('mode') === 'damage';
  const active = overview ? (admin ? 'dashboard' : '') : damage ? 'cutting?mode=damage' : section;
  const operation = ['stock-receipt','cutting','adjustments'].includes(parts[0]);
  const detail = parts[0] === 'rolls' || (parts[0] === 'inventory' && parts.length > 1);
  return <WorkspaceNavigationProvider><WorkspaceRefresh><InspectorProvider base={base}>
    <WorkspaceShell role={role} active={active} title={overview ? (admin ? 'Dashboard' : 'Overview') : title} overview={overview}>
    <WorkspaceScrollRestore />
    {(operation || detail) && <WorkspaceBack base={base} operation={operation} />}
    {!overview && <h1>{title}</h1>}{state?.notice && <p role="status" className="ops-success">{state.notice}</p>}
    <Routes><Route index element={<Dashboard role={role}/>}/><Route path="dashboard" element={<Dashboard role={role}/>}/>
    <Route path="inventory" element={<InventoryTable key={search} base={base}/>}/><Route path="inventory/:productId" element={<RollDetail base={base}/>}/><Route path="rolls/:rollId" element={<PhysicalRoll/>}/>
    <Route path="history" element={<Records key={search} path="/movements" columns={movementColumns.map(column => column[0] === 'Roll' ? ['Roll', movement => <Link to={base + '/rolls/' + encodeURIComponent(movement.rollId)}>{movement.rollId}</Link>] : column)} filter={movementFilter}/>}/>
    <Route path="alerts" element={<InventoryTable key={search} base={base} alerts/>}/>
    {admin?<>{['products','vendors'].map(kind=><Route key={kind} path={kind}><Route index element={<MasterList kind={kind}/>}/><Route path="create" element={<Editor kind={kind}/>}/><Route path=":id/edit" element={<Editor kind={kind}/>}/></Route>)}
    <Route path="vendors/:id/purchases" element={<VendorPurchases/>}/><Route path="purchases/:id" element={<PurchaseDetail/>}/>
    <Route path="adjustments" element={<CutForm adjust/>}/><Route path="enquiries" element={<Records key={search} path="/enquiries" searchable={false} filter={{key:"status",label:"Enquiry status",values:["pending","New","In Progress","Contacted","Closed"],labels:{pending:"Pending"}}} columns={ [['Company','company'],['Contact','name'],['Email','email'],['Product','productInterest'],['Application','applicationDetails'],['Status','status']] }/>}/></>:
    <><Route path="stock-receipt" element={<Receipt/>}/><Route path="cutting" element={<CutForm key={search} initialMode={new URLSearchParams(search).get('mode') === 'damage' ? 'damage' : 'cuts'}/>}/></>}
    <Route path="*" element={<p>Page unavailable. <Link to={base}>Return to overview</Link></p>}/></Routes></WorkspaceShell></InspectorProvider></WorkspaceRefresh></WorkspaceNavigationProvider>;
}
