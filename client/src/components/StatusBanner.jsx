import { InfoIcon } from './Icons';

const VARIANT_STYLES = {
  info: 'border-sky-200 bg-sky-50/90 text-sky-900 dark:border-sky-500/30 dark:bg-sky-500/10 dark:text-sky-200',
  success: 'border-emerald-200 bg-emerald-50/90 text-emerald-900 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-200',
  warning: 'border-amber-200 bg-amber-50/90 text-amber-900 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-200',
  error: 'border-rose-200 bg-rose-50/90 text-rose-900 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-200',
};

/**
 * Reusable notification banner for status updates, validation warnings, and errors.
 */
export function StatusBanner({
  variant = 'info',
  title,
  message,
  actionLabel,
  onAction,
}) {
  const styleClass = VARIANT_STYLES[variant] || VARIANT_STYLES.info;

  return (
    <div
      role="status"
      className={`flex flex-wrap items-center justify-between gap-3 rounded-2xl border px-4 py-3 text-sm shadow-xs transition-colors duration-200 ${styleClass}`}
    >
      <div className="flex items-start gap-3 leading-relaxed">
        <InfoIcon className="mt-0.5 h-4 w-4 shrink-0" />
        <div>
          {title && <span className="mr-1.5 font-semibold">{title}:</span>}
          <span>{message}</span>
        </div>
      </div>

      {actionLabel && onAction && (
        <button
          type="button"
          onClick={onAction}
          className="shrink-0 rounded-xl border border-current/25 bg-white/60 px-3 py-1.5 text-xs font-semibold transition-colors hover:bg-white dark:bg-slate-900/50 dark:hover:bg-slate-900"
        >
          {actionLabel}
        </button>
      )}
    </div>
  );
}
