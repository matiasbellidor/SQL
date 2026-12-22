/** Accessible progress bar with a visible percentage. `tone`: accent, ok or brand (default). */
export default function ProgressBar({ value, label, showValue = true, size = 'md', tone = 'brand' }) {
  const pct = Math.max(0, Math.min(100, Math.round(value)));
  const height = size === 'sm' ? 'h-1.5' : 'h-2';
  const fill =
    tone === 'ok'
      ? 'bg-ok'
      : tone === 'accent'
        ? 'bg-accent'
        : 'bg-gradient-to-r from-[#22d3ee] to-[#8b5cf6]';
  return (
    <div className="flex items-center gap-3">
      <div
        role="progressbar"
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={pct}
        className={`${height} flex-1 overflow-hidden rounded-md bg-surface-2`}
      >
        <div className={`${height} ${fill} rounded-md transition-[width] duration-300 ease-out`} style={{ width: `${pct}%` }} />
      </div>
      {showValue && <span className="w-10 text-right text-xs font-semibold tabular-nums text-fg-soft">{pct} %</span>}
    </div>
  );
}
