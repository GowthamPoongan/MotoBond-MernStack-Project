import { useState } from 'react';
import { Activity } from 'lucide-react';
import { api } from '../api.js';
import { format, State, useData } from './ui.jsx';

const day = 86_400_000;
const formatDate = new Intl.DateTimeFormat(undefined, { month: 'short', day: 'numeric', timeZone: 'UTC' });
const series = [
  ['STOCK_RECEIVED', 'Received', 'received'],
  ['STOCK_CUT', 'Cut', 'cut'],
  ['STOCK_DAMAGED', 'Damaged', 'damaged']
];

function utcToday() {
  const now = new Date();
  return Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate());
}

// Read the existing ledger in descending time order. Cap work on unusually busy instances.
async function loadLedger(path, { signal }) {
  const today = utcToday();
  const cutoff = today - 29 * day;
  const rows = [];
  let complete = false;
  for (let page = 1; page <= 4; page++) {
    const result = await api(path + '&page=' + page, { signal });
    rows.push(...result.items.filter(item => Date.parse(item.createdAt) >= cutoff));
    complete = page >= result.pages || result.items.some(item => Date.parse(item.createdAt) < cutoff);
    if (complete) break;
  }
  return { today, rows, complete };
}

function buildBuckets({ today, rows }, period) {
  const stride = period === 7 ? 1 : 5;
  const start = today - (period - 1) * day;
  const buckets = Array.from({ length: period / stride }, (_, index) => ({
    start: start + index * stride * day,
    end: start + ((index + 1) * stride - 1) * day,
    values: [0, 0, 0],
  }));
  for (const item of rows) {
    const at = Date.parse(item.createdAt);
    const group = buckets[Math.floor((at - start) / (stride * day))];
    const index = series.findIndex(([type]) => type === item.movementType);
    if (group && index !== -1) group.values[index] += Math.abs(item.quantity);
  }
  return buckets;
}

function chartDay(bucket) {
  const start = formatDate.format(bucket.start);
  return bucket.start === bucket.end ? start : start + ' - ' + formatDate.format(bucket.end);
}

function Chart({ data, period, detailed }) {
  const [selected, setSelected] = useState(null);
  const [hovered, setHovered] = useState(null);
  const groups = buildBuckets(data, period);
  const total = group => group.values.reduce((sum, value) => sum + value, 0);
  const peak = Math.max(...groups.map(total));
  const current = groups.find(group => group.start === selected) || [...groups].reverse().find(group => total(group));
  const hoveredIndex = detailed ? groups.findIndex(group => group.start === hovered) : -1;
  const hoveredGroup = groups[hoveredIndex];
  const coverage = !data.complete && !data.rows.some(row => Date.parse(row.createdAt) < groups[0].start);
  const note = coverage ? <p className="ops-chart-note" role="status">Showing recorded movements from the latest 1,000 ledger entries. This period may be incomplete.</p> : null;
  if (!peak) return <>{note}<div className="ops-chart-empty">
    <Activity size={24} aria-hidden="true" /><p>{coverage ? 'No matching movements in the loaded records.' : 'No receipts, cuts, or damage recorded in this period.'}</p>
  </div></>;
  const magnitude = 10 ** Math.floor(Math.log10(peak));
  const ceiling = Math.ceil(peak / magnitude) * magnitude;
  return <>
    {note}
    <div className="ops-chart-keys">{series.map(([, label, token], index) => <span key={token}>
      <i data-series={token} />{label} <strong>{format(groups.reduce((sum, item) => sum + item.values[index], 0))} m</strong>
    </span>)}</div>
    <div className="ops-chart-graph">
      <div className="ops-chart-scale" aria-hidden="true">{(detailed ? [1,.75,.5,.25,0] : [1,.5,0]).map(level => <span key={level}>{format(ceiling * level)}{detailed ? ' m' : ''}</span>)}</div>
      <div className="ops-chart-columns" aria-label="Movement by date in metres">
        {groups.map(group => <button type="button" key={group.start} className="ops-chart-day"
          aria-label={chartDay(group) + ': ' + series.map(([, label], i) => label + ' ' + format(group.values[i]) + ' metres').join(', ')}
          aria-pressed={current?.start === group.start} onClick={() => setSelected(group.start)}
          onPointerEnter={detailed ? () => setHovered(group.start) : undefined} onPointerLeave={detailed ? () => setHovered(null) : undefined}
          onFocus={detailed ? () => setHovered(group.start) : undefined} onBlur={detailed ? () => setHovered(null) : undefined}>
          <span className="ops-chart-track"><span className="ops-chart-bar" style={{ height: (total(group) / ceiling * 100) + '%' }}>
            {series.map(([, , token], i) => <span key={token} data-series={token} style={{ height: (total(group) ? group.values[i] / total(group) * 100 : 0) + '%', display: group.values[i] ? undefined : 'none' }} />)}
          </span></span>
          <small>{formatDate.format(group.start)}</small>
        </button>)}
        {hoveredGroup && <div className="ops-chart-tooltip" aria-hidden="true"
          style={{ left: 'clamp(73px,' + ((hoveredIndex + .5) / groups.length * 100) + '%,calc(100% - 73px))' }}>
          <strong>{chartDay(hoveredGroup)}</strong>
          {series.map(([, label, token], index) => <span key={token}>
            <span><i data-series={token} />{label}</span><strong>{format(hoveredGroup.values[index])} m</strong>
          </span>)}
        </div>}
      </div>
    </div>
    {current && <p className="ops-chart-selection"><strong>{chartDay(current)}</strong> {series.map(([, label], i) => label + ' ' + format(current.values[i]) + ' m').join(' / ')}</p>}
  </>;
}

export default function MovementChart({ employee = false, admin = false, period: controlledPeriod, onPeriodChange }) {
  const [localPeriod, setLocalPeriod] = useState(7);
  const period = controlledPeriod ?? localPeriod;
  const setPeriod = onPeriodChange ?? setLocalPeriod;
  const ledger = useData('/movements?limit=250', 0, loadLedger);
  return <section className="ops-dash-section ops-movement-chart" aria-labelledby="movement-chart-title">
    <div className="ops-section-heading">
      <div><h2 id="movement-chart-title">Stock movement</h2>
        <p>Last {period} days, including today &middot; Metres &middot; UTC</p></div>
      <div className="ops-chart-period" role="group" aria-label="Chart period">
        {[7, 30].map(days => <button key={days} type="button" aria-pressed={period === days} onClick={() => setPeriod(days)}>{days} days</button>)}
      </div>
    </div>
    <State resource={ledger}>{data => <Chart key={period} data={data} period={period} detailed={employee || admin} />}</State>
  </section>;
}
