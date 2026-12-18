import {
  DownloadIcon,
  LoaderIcon,
  PauseIcon,
  PlayIcon,
  SparklesIcon,
  StopIcon,
} from './Icons';

/**
 * Speech generation & audio playback controls card.
 * Supports Generate Speech, Play / Pause / Resume, Stop, live progress bar,
 * and backend Download Audio (enabled in Phase 7).
 */
export function PlaybackControlsCard({
  isGenerating = false,
  isPlaying = false,
  isPaused = false,
  hasGenerated = false,
  playbackProgress = 0,
  activeVoiceLabel = '',
  canGenerate = true,
  canPlayPause = false,
  canStop = false,
  canDownload = false,
  onGenerate,
  onTogglePlayPause,
  onStop,
  onDownload,
}) {
  const statusLabel = isGenerating
    ? 'Generating...'
    : isPlaying
      ? 'Speaking'
      : isPaused
        ? 'Paused'
        : hasGenerated
          ? 'Completed'
          : 'Ready';

  const playPauseLabel = isPlaying ? 'Pause' : isPaused ? 'Resume' : 'Play';

  return (
    <section className="rounded-3xl border border-slate-200/80 bg-white/90 p-5 shadow-lg shadow-slate-200/50 backdrop-blur-sm transition-all duration-300 sm:p-6 dark:border-slate-800 dark:bg-slate-900/90 dark:shadow-black/30">
      {/* Header & Live Status Pill */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="font-display text-base font-bold text-slate-900 sm:text-lg dark:text-white">
            Speech &amp; Playback Controls
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {activeVoiceLabel
              ? `Selected voice: ${activeVoiceLabel}`
              : 'Generate speech and manage audio playback'}
          </p>
        </div>

        <span className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-semibold text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300">
          <span
            className={`h-2 w-2 rounded-full ${
              isGenerating
                ? 'animate-pulse bg-indigo-500'
                : isPlaying
                  ? 'animate-pulse bg-emerald-500'
                  : isPaused
                    ? 'bg-amber-500'
                    : hasGenerated
                      ? 'bg-sky-500'
                      : 'bg-slate-400'
            }`}
          />
          {statusLabel}
        </span>
      </div>

      {/* Live Playback Progress Indicator (shown while speaking, paused, or completed) */}
      {(isPlaying || isPaused || hasGenerated) && (
        <div className="mb-4 rounded-2xl border border-slate-200/80 bg-slate-50/80 p-3.5 dark:border-slate-800 dark:bg-slate-950/60">
          <div className="mb-2 flex items-center justify-between text-xs font-medium">
            <span className="flex items-center gap-2 text-slate-700 dark:text-slate-300">
              <span className="flex h-4 items-end gap-0.5" aria-hidden="true">
                <span
                  className={`w-1 rounded-full bg-indigo-500 transition-all duration-300 ${
                    isPlaying ? 'h-4 animate-pulse' : 'h-2'
                  }`}
                />
                <span
                  className={`w-1 rounded-full bg-sky-500 transition-all duration-300 ${
                    isPlaying ? 'h-3 animate-pulse' : 'h-3'
                  }`}
                />
                <span
                  className={`w-1 rounded-full bg-indigo-500 transition-all duration-300 ${
                    isPlaying ? 'h-4 animate-pulse' : 'h-1.5'
                  }`}
                />
              </span>
              {isPlaying
                ? 'Audio playing in browser...'
                : isPaused
                  ? 'Playback paused'
                  : 'Playback finished'}
            </span>
            <span className="font-semibold text-indigo-600 dark:text-indigo-400">
              {playbackProgress}%
            </span>
          </div>

          <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
            <div
              className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-sky-500 transition-all duration-200"
              style={{ width: `${playbackProgress}%` }}
            />
          </div>
        </div>
      )}

      {/* Controls Grid */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {/* Generate Speech Primary Button */}
        <button
          type="button"
          onClick={onGenerate}
          disabled={!canGenerate || isGenerating}
          className="inline-flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-indigo-600 to-sky-500 px-4 py-3 text-sm font-semibold text-white shadow-md shadow-indigo-500/25 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg hover:shadow-indigo-500/35 disabled:pointer-events-none disabled:opacity-55 sm:col-span-2 lg:col-span-1"
        >
          {isGenerating ? (
            <>
              <LoaderIcon className="h-4 w-4" />
              Generating...
            </>
          ) : (
            <>
              <SparklesIcon className="h-4 w-4" />
              Generate Speech
            </>
          )}
        </button>

        {/* Play / Pause / Resume Button */}
        <button
          type="button"
          onClick={onTogglePlayPause}
          disabled={!canPlayPause}
          className="inline-flex items-center justify-center gap-2 rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-semibold text-slate-700 transition-all duration-200 hover:-translate-y-0.5 hover:border-indigo-300 hover:bg-indigo-50 hover:text-indigo-700 disabled:pointer-events-none disabled:opacity-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:border-indigo-500/40 dark:hover:bg-indigo-500/10 dark:hover:text-indigo-300"
        >
          {isPlaying ? (
            <>
              <PauseIcon className="h-4 w-4" />
              {playPauseLabel}
            </>
          ) : (
            <>
              <PlayIcon className="h-4 w-4" />
              {playPauseLabel}
            </>
          )}
        </button>

        {/* Stop Button */}
        <button
          type="button"
          onClick={onStop}
          disabled={!canStop}
          className="inline-flex items-center justify-center gap-2 rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-semibold text-slate-700 transition-all duration-200 hover:-translate-y-0.5 hover:border-rose-300 hover:bg-rose-50 hover:text-rose-700 disabled:pointer-events-none disabled:opacity-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:border-rose-500/40 dark:hover:bg-rose-500/10 dark:hover:text-rose-300"
        >
          <StopIcon className="h-4 w-4" />
          Stop
        </button>

        {/* Download Audio Button (Only active when real downloadable audio is generated by backend) */}
        <button
          type="button"
          onClick={onDownload}
          disabled={!canDownload}
          title={
            canDownload
              ? 'Download generated MP3 audio file'
              : 'Switch to Cloud TTS and generate speech to download MP3 audio'
          }
          className="inline-flex items-center justify-center gap-2 rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-semibold text-slate-700 transition-all duration-200 hover:-translate-y-0.5 hover:border-emerald-300 hover:bg-emerald-50 hover:text-emerald-700 disabled:pointer-events-none disabled:opacity-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:border-emerald-500/40 dark:hover:bg-emerald-500/10 dark:hover:text-emerald-300"
        >
          <DownloadIcon className="h-4 w-4" />
          Download Audio
        </button>
      </div>

      {/* Honest Audio Download Note */}
      <p className="mt-3 text-xs text-slate-400 dark:text-slate-500">
        {canDownload
          ? 'MP3 audio file is ready. Click Download Audio to save it to your device.'
          : 'Note: Browser Web Speech synthesis plays audio directly in your browser. Configure a backend TTS provider (e.g., ElevenLabs) and generate speech in Cloud mode to download MP3 audio.'}
      </p>
    </section>
  );
}
