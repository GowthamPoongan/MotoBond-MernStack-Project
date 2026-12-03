import { WorkspaceLink } from './navigation.jsx';
import { Eye, PanelRightOpen } from 'lucide-react';
import { ProductThumbnail, useInspector } from './Inspector.jsx';
import { format, Records, useData } from './ui.jsx';

function status(product) {
  if (product.status === 'inactive') return 'Inactive';
  if (product.lowStock) return 'Low stock';
  return product.availableRolls > 0 ? 'Available' : 'Out of stock';
}

export function InventoryTable({ base, alerts = false, dashboard = false }) {
  const categories = useData('/inventory-categories');
  const inspect = useInspector();
  const employee = base === '/employee';
  const InspectIcon = employee ? Eye : PanelRightOpen;
  const columns = [
    ['Product', product => <span className="ops-product-name">
      <ProductThumbnail product={product} /><WorkspaceLink to={base + '/inventory/' + product._id}>{product.name}</WorkspaceLink>
    </span>],
    ['SKU', product => <span className="ops-sku">{product.sku}</span>],
    ...(alerts ? [
      ['Available (m)', product => format(product.availableMetres)],
      ['Minimum (m)', product => format(product.minimumStock)]
    ] : [
      ['Usable rolls', product => format(product.availableRolls)],
      ['Remaining (m)', product => format(product.availableMetres)],
      ...(!dashboard ? [['Damaged (m)', product => format(product.damagedMetres)]] : []),
      ['Status', product => <span className="ops-stock-status" data-stock={status(product)}>{status(product)}</span>]
    ]),
    ['Details', product => <button type="button" className="ops-inspect-button"
      aria-label={'Inspect ' + product.name + ' rolls'} onClick={() => inspect({ kind: 'product', id: product._id, label: product.name })}>
      <InspectIcon size={16} aria-hidden="true" /> <span>Inspect</span>
    </button>]
  ];
  return <div className="ops-inventory-list ops-record-scroll"><Records viewKey={alerts ? 'alerts' : 'inventory'} path={alerts ? '/alerts/low-stock' : '/inventory'} columns={columns}
    filter={{ key: 'category', label: 'Category', values: categories.data?.items || [] }} filterResource={categories}
    limit={dashboard ? (alerts ? 5 : 8) : 12} /></div>;
}
