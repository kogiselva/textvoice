import { CheckIcon, CopyIcon, TrashIcon } from './Icons';

/**
 * Text input area card with live character/word counters, limit validation,
 * and Copy / Clear utility buttons.
 */
export function TextInputCard({
  text = '',
  maxLength = 5000,
  charCount = 0,
  wordCount = 0,
  remainingChars = 5000,
  usagePercent = 0,
  isEmpty = true,
  isOnlyWhitespace = false,
  copied = false,
  onTextChange,
  onCopy,
  onClear,
}) {
  const isNearLimit = usagePercent >= 90 && usagePercent < 100;
  const isAtLimit = charCount >= maxLength;

  const progressColorClass = isAtLimit
    ? 'from-rose-500 to-red-500'
    : isNearLimit
      ? 'from-amber-500 to-orange-500'
      : 'from-indigo-500 to-sky-500';

  const countTextColorClass = isAtLimit
    ? 'text-rose-600 dark:text-rose-400'
    : isNearLimit
      ? 'text-amber-600 dark:text-amber-400'
      : 'text-indigo-600 dark:text-indigo-400';

  return (
    <section className="rounded-3xl border border-slate-200/80 bg-white/90 p-5 shadow-lg shadow-slate-200/50 backdrop-blur-sm transition-all duration-300 sm:p-6 dark:border-slate-800 dark:bg-slate-900/90 dark:shadow-black/30">
      {/* Card Header */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <label
            htmlFor="tts-text-input"
            className="font-display block text-base font-bold text-slate-900 sm:text-lg dark:text-white"
          >
            Enter Text
          </label>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Type or paste up to {maxLength.toLocaleString()} characters to convert into speech
          </p>
        </div>

        {/* Utility Action Buttons */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onCopy}
            disabled={!onCopy || isEmpty}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-700 transition-all duration-200 hover:-translate-y-0.5 hover:border-indigo-300 hover:bg-indigo-50 hover:text-indigo-700 disabled:pointer-events-none disabled:opacity-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:border-indigo-500/40 dark:hover:bg-indigo-500/10 dark:hover:text-indigo-300"
          >
            {copied ? (
              <>
                <CheckIcon className="h-3.5 w-3.5 text-emerald-500" />
                Copied!
              </>
            ) : (
              <>
                <CopyIcon className="h-3.5 w-3.5" />
                Copy Text
              </>
            )}
          </button>

          <button
            type="button"
            onClick={onClear}
            disabled={!onClear || charCount === 0}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-700 transition-all duration-200 hover:-translate-y-0.5 hover:border-rose-300 hover:bg-rose-50 hover:text-rose-700 disabled:pointer-events-none disabled:opacity-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:border-rose-500/40 dark:hover:bg-rose-500/10 dark:hover:text-rose-300"
          >
            <TrashIcon className="h-3.5 w-3.5" />
            Clear Text
          </button>
        </div>
      </div>

      {/* Large Text Input Area */}
      <div className="relative">
        <textarea
          id="tts-text-input"
          rows={9}
          value={text}
          onChange={onTextChange}
          placeholder="Type or paste the text you want to convert into speech (maximum 5,000 characters)..."
          aria-describedby="tts-text-metrics"
          className={`w-full resize-y rounded-2xl border bg-slate-50/70 p-4 text-sm leading-relaxed text-slate-800 placeholder-slate-400 transition-all duration-200 focus:bg-white focus:ring-4 focus:outline-none sm:text-base dark:bg-slate-950/60 dark:text-slate-100 dark:placeholder-slate-500 dark:focus:bg-slate-950 ${
            isAtLimit
              ? 'border-rose-300 focus:border-rose-500 focus:ring-rose-500/15 dark:border-rose-500/50 dark:focus:border-rose-400 dark:focus:ring-rose-400/15'
              : 'border-slate-200 focus:border-indigo-500 focus:ring-indigo-500/15 dark:border-slate-700/80 dark:focus:border-indigo-400 dark:focus:ring-indigo-400/15'
          }`}
        />
      </div>

      {/* Whitespace Validation Hint */}
      {isOnlyWhitespace && (
        <p className="mt-2 text-xs font-medium text-amber-600 dark:text-amber-400">
          Your input currently contains only spaces or line breaks. Enter readable text to generate speech.
        </p>
      )}

      {/* Character & Word Counter Footer */}
      <div id="tts-text-metrics" className="mt-4 space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-medium">
          <div className="flex flex-wrap items-center gap-2 sm:gap-3">
            <span className="inline-flex items-center gap-1.5 rounded-lg bg-slate-100 px-2.5 py-1 text-slate-700 dark:bg-slate-800 dark:text-slate-300">
              <span className={`font-semibold ${countTextColorClass}`}>
                {charCount.toLocaleString()}
              </span>
              <span>/ {maxLength.toLocaleString()} characters</span>
            </span>

            <span className="inline-flex items-center gap-1.5 rounded-lg bg-slate-100 px-2.5 py-1 text-slate-700 dark:bg-slate-800 dark:text-slate-300">
              <span className="font-semibold text-sky-600 dark:text-sky-400">
                {wordCount.toLocaleString()}
              </span>
              <span>{wordCount === 1 ? 'word' : 'words'}</span>
            </span>
          </div>

          <span className="text-slate-500 dark:text-slate-400">
            {remainingChars.toLocaleString()} remaining ({usagePercent}%)
          </span>
        </div>

        {/* Capacity Progress Bar */}
        <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
          <div
            className={`h-full rounded-full bg-gradient-to-r transition-all duration-300 ${progressColorClass}`}
            style={{ width: `${usagePercent}%` }}
          />
        </div>
      </div>
    </section>
  );
}
