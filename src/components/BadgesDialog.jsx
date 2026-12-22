import Dialog from './Dialog.jsx';
import BadgeIcon from './BadgeIcon.jsx';
import ProgressBar from './ProgressBar.jsx';

export default function BadgesDialog({ open, onClose, statuses, unlockedAt }) {
  const unlocked = statuses.filter((s) => s.unlocked).length;
  return (
    <Dialog open={open} onClose={onClose} title="Logros" description={`${unlocked} de ${statuses.length} desbloqueados`}>
      <ul className="flex flex-col gap-3">
        {statuses.map(({ badge, current, total, unlocked: done }) => (
          <li
            key={badge.id}
            className={`flex items-start gap-4 rounded-xl border p-4 ${done ? 'border-ok/40 bg-ok/5' : 'border-line'}`}
          >
            <span
              className={`grid h-11 w-11 shrink-0 place-items-center rounded-lg ${done ? 'bg-ok/15 text-ok' : 'bg-surface-2 text-muted'}`}
            >
              <BadgeIcon name={badge.icon} size={22} />
            </span>
            <div className="min-w-0 flex-1">
              <p className="flex flex-wrap items-baseline gap-x-2 font-semibold text-fg">
                {badge.name}
                <span className={`text-xs font-medium ${done ? 'text-ok' : 'text-muted'}`}>{done ? 'Desbloqueado' : 'Bloqueado'}</span>
              </p>
              <p className="mt-1 text-sm text-fg-soft">{badge.description}</p>
              {done ? (
                unlockedAt[badge.id] && (
                  <p className="mt-2 text-xs text-muted">{new Date(unlockedAt[badge.id]).toLocaleDateString('es-AR', { day: 'numeric', month: 'long', year: 'numeric' })}</p>
                )
              ) : (
                <div className="mt-3">
                  <ProgressBar value={total ? (current / total) * 100 : 0} label={`Progreso del logro ${badge.name}`} size="sm" tone="accent" showValue={false} />
                  <p className="mt-1 text-xs tabular-nums text-muted">
                    {current} de {total}
                  </p>
                </div>
              )}
            </div>
          </li>
        ))}
      </ul>
    </Dialog>
  );
}
