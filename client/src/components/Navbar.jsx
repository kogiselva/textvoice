import { MoonIcon, SunIcon, WaveformIcon } from './Icons';

/**
 * Top navigation bar featuring app branding, backend status badge, and theme toggle.
 */
export function Navbar({ isDark, onToggleTheme, backendStatus }) {
  const backendBadge = backendStatus?.checking
    ? {
        dot: 'bg-amber-400 animate-pulse',
        text: 'Checking API...',
        pill: 'border-slate-200 bg-slate-50 text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300',
      }
    : backendStatus?.online
      ? {
          dot: 'bg-emerald-500',
          text: backendStatus.providerConfigured
            ? `API Online (${backendStatus.providerName})`
            : 'API Online • Browser TTS',
          pill: 'border-emerald-200 bg-emerald-50/80 text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-300',
        }
      : {
          dot: 'bg-slate-400',
          text: 'API Offline • Browser TTS',
          pill: 'border-slate-200 bg-slate-50 text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300',
        };

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/80 backdrop-blur-md transition-colors duration-300 dark:border-slate-800/80 dark:bg-slate-900/80">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3.5 sm:px-6 lg:px-8">
        {/* Brand Identity */}
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-600 to-sky-500 text-white shadow-md shadow-indigo-500/25">
            <WaveformIcon className="h-5 w-5" />
          </div>
          <div>
            <span className="font-display block text-base font-bold tracking-tight text-slate-900 sm:text-lg dark:text-white">
              Text to Speech Converter
            </span>
            <span className="block text-xs font-medium text-slate-500 dark:text-slate-400">
              Voice Synthesis Studio
            </span>
          </div>
        </div>

        {/* Right Controls */}
        <div className="flex items-center gap-2.5 sm:gap-3">
          <span
            className={`hidden items-center gap-2 rounded-full border px-3 py-1 text-xs font-semibold sm:inline-flex ${backendBadge.pill}`}
            title={
              backendStatus?.online
                ? 'Connected to Express backend API'
                : backendStatus?.error || 'Backend server not running locally'
            }
          >
            <span className={`h-2 w-2 rounded-full ${backendBadge.dot}`} />
            {backendBadge.text}
          </span>

          <span className="hidden items-center gap-2 rounded-full border border-indigo-200 bg-indigo-50/80 px-3 py-1 text-xs font-semibold text-indigo-700 md:inline-flex dark:border-indigo-500/30 dark:bg-indigo-500/10 dark:text-indigo-300">
            <span className="h-2 w-2 rounded-full bg-indigo-500" />
            Web Speech + Cloud TTS
          </span>

          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
            title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-slate-700 shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:border-indigo-300 hover:bg-white hover:text-indigo-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:border-indigo-500/50 dark:hover:bg-slate-700 dark:hover:text-indigo-300"
          >
            {isDark ? (
              <SunIcon className="h-5 w-5 text-amber-400" />
            ) : (
              <MoonIcon className="h-5 w-5 text-indigo-600" />
            )}
          </button>
        </div>
      </div>
    </header>
  );
}
