import { useState } from 'react';
import { ChartColumn, Table2 } from 'lucide-react';
import ResultChart, { chartShape } from './ResultChart.jsx';

const DISPLAY_LIMIT = 200;

function Cell({ value }) {
  if (value === null || value === undefined) return <span className="italic text-muted">NULL</span>;
  if (value instanceof Uint8Array) return <span className="text-muted">[BLOB {value.length} bytes]</span>;
  return <>{String(value)}</>;
}

/**
 * Result table with a sticky header, right-aligned numbers and visible NULL.
 * If the result is a label plus a number, it offers a bar chart view.
 */
export default function ResultTable({ columns, rows, totalRows, truncated, caption, maxHeight = 420 }) {
  const [view, setView] = useState('table');
  const shape = chartShape(columns, rows);
  const shown = rows.slice(0, DISPLAY_LIMIT);
  const hiddenCount = (truncated ? totalRows : rows.length) - shown.length;

  return (
    <div className="flex flex-col gap-3">
      {shape && (
        <div role="group" aria-label="Forma de ver el resultado" className="grid w-full max-w-xs grid-cols-2 gap-1 rounded-lg border border-line bg-surface-2/60 p-1">
          {[
            ['table', 'Tabla', Table2],
            ['chart', 'Gráfico', ChartColumn],
          ].map(([key, label, Icon]) => (
            <button
              key={key}
              type="button"
              aria-pressed={view === key}
              onClick={() => setView(key)}
              className={`flex min-h-[40px] items-center justify-center gap-2 rounded-md text-sm ${
                view === key ? 'bg-surface font-semibold text-fg ring-1 ring-line-strong/60' : 'text-fg-soft hover:bg-surface/60'
              }`}
            >
              <Icon size={14} aria-hidden="true" />
              {label}
            </button>
          ))}
        </div>
      )}

      {view === 'chart' && shape ? (
        <ResultChart columns={columns} rows={rows} shape={shape} />
      ) : (
        <div className="overflow-auto rounded-lg border border-line" style={{ maxHeight }} tabIndex={0} role="region" aria-label={caption || 'Resultado de la consulta'}>
          <table className="w-full border-collapse text-sm">
            <thead>
              <tr>
                <th scope="col" className="sticky top-0 z-10 w-10 border-b border-line bg-surface-2 px-3 py-2 text-right text-xs font-medium text-muted">
                  #
                </th>
                {columns.map((c, i) => (
                  <th
                    key={`${c}-${i}`}
                    scope="col"
                    className="sticky top-0 z-10 whitespace-nowrap border-b border-line bg-surface-2 px-3 py-2 text-left font-mono text-xs font-semibold text-fg"
                  >
                    {c}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {shown.map((row, r) => (
                <tr key={r} className="border-b border-line/60 last:border-0 hover:bg-accent/10">
                  <td className="px-3 py-2 text-right text-xs tabular-nums text-muted">{r + 1}</td>
                  {row.map((v, c) => (
                    <td
                      key={c}
                      className={`max-w-[28ch] px-3 py-2 font-mono text-[13px] ${typeof v === 'number' ? 'text-right tabular-nums' : 'text-left'} truncate text-fg`}
                      title={v === null ? 'NULL' : String(v)}
                    >
                      <Cell value={v} />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {hiddenCount > 0 && view === 'table' && (
        <p className="text-xs text-muted">
          Se muestran las primeras {shown.length} filas de {totalRows ?? rows.length}.
        </p>
      )}
    </div>
  );
}
