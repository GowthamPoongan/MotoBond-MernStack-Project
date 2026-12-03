import { Package } from 'lucide-react';
import { workspacePhoto } from './workspacePhoto.js';
import { format } from './ui.jsx';
import './cut-preview.css';

export function cutProblem(raw, available) {
  if (raw == null || raw === '') return 'Enter a cut length.';
  const length = Number(raw);
  if (!Number.isFinite(length) || length <= 0) return 'Enter a length greater than zero.';
  if (length > 1000000 || Math.round(length * 1000) / 1000 !== length) return 'Use up to three decimal places and at most 1,000,000 m.';
  if (length > available) return 'Cut length exceeds the available tape.';
  return '';
}

export function CutPreview({ roll, product, quantity, before, confirmed }) {
  const photo = product && workspacePhoto(product);
  const saved = confirmed?.rollId === roll?.rollId && confirmed;
  const available = saved ? saved.previousLength : before;
  const valid = roll && !cutProblem(quantity, available);
  const cut = saved ? saved.cutLength : valid ? Number(quantity) : null;
  const remaining = saved ? saved.remainingLength : cut == null ? null : Math.round((available - cut) * 1000) / 1000;
  const metres = value => value == null ? 'Pending' : format(value) + ' m';
  return <section className="cut-preview" aria-label="Cut preview">
    <h2>{saved ? 'Confirmed cut' : 'Cut preview'}</h2>
    {!roll ? <p>Select a roll to see its available tape.</p> : <>
      {photo ? <figure><img src={photo.src} alt={product.name}/><figcaption>{photo.label}</figcaption></figure> : <Package aria-label="Tape photo unavailable" />}
      <strong>{product?.sku}</strong><p>{roll.rollId}</p>
      <div className={'cut-strip' + (saved ? ' cut-saved' : '')} aria-hidden="true"><i style={{width: (available && cut != null ? 100 * cut / available : 0) + '%'}} /></div>
      <div className="cut-legend"><span>Selected cut</span><span>Remaining on roll</span></div>
      <dl aria-live="polite">{[['Available before cut',metres(available)],['Selected cut length',metres(cut)], [saved ? 'Confirmed balance' : 'Expected remaining length',metres(remaining)], ['Projected status',remaining == null ? 'Pending' : remaining === 0 ? 'Depleted' : 'Partially used']].map(([label,value])=><div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>
    </>}
  </section>;
}
