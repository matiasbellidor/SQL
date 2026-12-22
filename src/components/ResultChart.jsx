// Horizontal bar chart for aggregated results (a label and a number).
// Plain HTML: no chart library, and the list stays readable for screen readers.

const isNum = (v) => typeof v === 'number' && Number.isFinite(v);

/** Returns { labelIdx, valueIdx } if the result can be charted; otherwise null. */
export function chartShape(columns, rows) {
  if (rows.length < 2 || rows.length > 30 || columns.length < 2) return null;
  const numeric = columns.map((_, i) => rows.every((r) => isNum(r[i]) && r[i] >= 0));
  const valueIdx = numeric.findIndex((ok, i) => ok && i > 0) >= 0 ? numeric.findIndex((ok, i) => ok && i > 0) : numeric.findIndex((ok) => ok);
  if (valueIdx < 0) return null;
  const labelIdx = columns.findIndex((_, i) => i !== valueIdx && !numeric[i]) >= 0 ? columns.findIndex((_, i) => i !== valueIdx && !numeric[i]) : valueIdx === 0 ? 1 : 0;
  if (labelIdx === valueIdx) return null;
  if (rows.every((r) => r[valueIdx] === 0)) return null;
  return { labelIdx, valueIdx };
}

export default function ResultChart({ columns, rows, shape }) {
  const { labelIdx, valueIdx } = shape;
  const max = Math.max(...rows.map((r) => r[valueIdx]));
  // If any value has decimals, all are shown with 2 so they line up.
  const decimals = rows.some((r) => !Number.isInteger(r[valueIdx])) ? 2 : 0;
  const fmt = (n) => n.toLocaleString('es-AR', { minimumFractionDigits: decimals, maximumFractionDigits: decimals });
  return (
    <figure className="m-0">
      <figcaption className="mb-3 text-xs text-muted">
        {columns[valueIdx]} por {columns[labelIdx]}
      </figcaption>
      <ul className="m-0 flex list-none flex-col gap-2 p-0">
        {rows.map((r, i) => (
          <li key={i} className="grid grid-cols-[minmax(6rem,12rem)_minmax(0,1fr)_auto] items-center gap-3 text-sm">
            <span className="truncate text-fg-soft" title={String(r[labelIdx])}>
              {String(r[labelIdx])}
            </span>
            <span className="h-3 overflow-hidden rounded-md bg-surface-2" aria-hidden="true">
              <span className="block h-3 rounded-md bg-accent" style={{ width: `${Math.max(2, (r[valueIdx] / max) * 100)}%` }} />
            </span>
            <span className="text-right font-mono text-xs tabular-nums text-fg">{fmt(r[valueIdx])}</span>
          </li>
        ))}
      </ul>
    </figure>
  );
}
