import { createContext, useContext, useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { WorkspaceLink } from './navigation.jsx';
import { ArrowLeft, ArrowUpRight, Package, X } from 'lucide-react';
import { workspacePhoto } from './workspacePhoto.js';
import { productPhotos } from '../public-site/productPhotos.js';
import { Records, RollBalances, State, format, useData } from './ui.jsx';

const Inspector = createContext(null);
export const useInspector = () => useContext(Inspector);

export function ProductThumbnail({ product }) {
  const [broken, setBroken] = useState(false);
  const photo = workspacePhoto(product);
  return <span className="ops-product-thumb" title={photo?.label} >
    {photo && !broken ? <img src={photo.src} alt={photo.label} width="34" height="34" loading="lazy" onError={() => setBroken(true)} /> : <Package size={17} />}
  </span>;
}

export function InspectorProvider({ base, children }) {
  const [record, setRecord] = useState(null);
  const trigger = useRef(null);
  const dialog = useRef(null);
  const { key } = useLocation();
  useEffect(() => { setRecord(null); }, [key]);
  function inspect(next) {
    trigger.current = document.activeElement;
    setRecord(next);
  }
  const open = !!record;
  useEffect(() => {
    const panel = dialog.current;
    if (!panel) return;
    panel.showModal();
    document.documentElement.classList.add('ops-inspecting');
    return () => {
      document.documentElement.classList.remove('ops-inspecting');
      if (panel.open) panel.close();
      if (trigger.current?.isConnected) trigger.current.focus({ preventScroll: true });
    };
  }, [open]);
  return <Inspector.Provider value={inspect}>
    {children}
    {record && <dialog ref={dialog} className={base === '/admin' ? 'ops-inspector ops-admin-inspector' : 'ops-inspector'} aria-labelledby="ops-inspector-title"
      onCancel={event => { event.preventDefault(); setRecord(null); }}
      onClick={event => { if (event.target === event.currentTarget) setRecord(null); }}>
      <div className="ops-inspector-content">
        <div className="ops-inspector-head">
          <div><p>{record.kind === 'product' ? 'Inventory record' : 'Physical roll'}</p><h2 id="ops-inspector-title">{record.label || record.id}</h2></div>
          <button type="button" aria-label="Close details" onClick={() => setRecord(null)}><X size={20} /></button>
        </div>
        {record.parent && <button type="button" className="ops-inspector-back" onClick={() => setRecord(record.parent)}><ArrowLeft size={15} /> Back to SKU</button>}
        {record.kind === 'product'
          ? <ProductInspector key={record.id} record={record} base={base} onRoll={roll => setRecord({ kind: 'roll', id: roll.rollId, parent: record })} />
          : <RollInspector key={record.id} id={record.id} base={base} />}
      </div>
    </dialog>}
  </Inspector.Provider>;
}

function ProductInspector({ record, base, onRoll }) {
  const id = encodeURIComponent(record.id);
  const result = useData('/products/' + id);
  return <>
    <State resource={result}>{product => {
      const photos = productPhotos(product);
      const photo = photos.materialLabel === 'Material photo' ? photos.material
        : photos.applicationLabel === 'Application photo' ? photos.application : workspacePhoto(product)?.src;
      return <div className="ops-inspector-product">
        <p><strong>{product.sku}</strong> / {product.category}</p>
        {photo && <figure><img className="ops-detail-photo" src={photo} alt={product.name} loading="lazy" /><figcaption>{photo === photos.material ? photos.materialLabel : photo === photos.application ? photos.applicationLabel : workspacePhoto(product)?.label}</figcaption></figure>}
        <p>{product.description}</p>
      </div>;
    }}</State>
    <h3>Physical rolls</h3>
    <Records path={'/inventory/' + id + '/rolls'} limit={6} inheritSearch={false} columns={[
      ['Roll ID', roll => <button type="button" className="ops-text-button" onClick={() => onRoll(roll)}>{roll.rollId}</button>],
      ['Remaining (m)', roll => format(roll.remainingLength)], ['Status', 'status']
    ]}/>
    <WorkspaceLink to={base + '/inventory/' + id}>Open full SKU record <ArrowUpRight size={15} /></WorkspaceLink>
  </>;
}

function RollInspector({ id, base }) {
  const path = '/rolls/' + encodeURIComponent(id);
  const result = useData(path);
  return <><State resource={result}>{roll => <><RollBalances roll={roll} /><WorkspaceLink to={base + "/inventory/" + roll.productId}>View SKU inventory</WorkspaceLink>{base === "/employee" && roll.remainingLength > 0 && <WorkspaceLink to={base + "/cutting?product=" + roll.productId + "&roll=" + encodeURIComponent(roll.rollId)}>Record a cut on this roll</WorkspaceLink>}</>}</State>
    <WorkspaceLink to={base + path}>Open full roll history <ArrowUpRight size={15} /></WorkspaceLink></>;
}
