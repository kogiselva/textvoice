import { GlobeIcon, SlidersIcon, SpeakerIcon } from './Icons';

/**
 * Voice & audio tuning card: supports switching between Browser Web Speech
 * and configured Backend Cloud TTS, plus Language, Voice, Speed, and Pitch controls.
 */
export function VoiceSettingsCard({
  ttsEngine = 'browser',
  onEngineChange,
  providerConfigured = false,
  providerName = 'none',
  isSupported = true,
  voicesLoaded = false,
  languages = [],
  voices = [],
  selectedLanguage = '',
  selectedVoiceValue = '',
  selectedVoiceDetails = null,
  rate = 1,
  pitch = 1,
  onLanguageChange,
  onVoiceChange,
  onRateChange,
  onPitchChange,
  onResetTuning,
}) {
  const isCloud = ttsEngine === 'cloud';
  const engineAvailable = isCloud ? providerConfigured : isSupported;
  const hasLanguages = languages.length > 0;
  const hasVoices = voices.length > 0;
  const isTuningModified = Number(rate) !== 1 || Number(pitch) !== 1;

  return (
    <section className="rounded-3xl border border-slate-200/80 bg-white/90 p-5 shadow-lg shadow-slate-200/50 backdrop-blur-sm transition-all duration-300 sm:p-6 dark:border-slate-800 dark:bg-slate-900/90 dark:shadow-black/30">
      <div className="mb-5 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 dark:bg-indigo-500/15 dark:text-indigo-300">
            <SlidersIcon className="h-4 w-4" />
          </div>
          <div>
            <h2 className="font-display text-base font-bold text-slate-900 sm:text-lg dark:text-white">
              Voice Settings
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {isCloud
                ? `Cloud provider: ${providerName}`
                : isSupported
                  ? `${languages.length} browser ${languages.length === 1 ? 'language' : 'languages'} detected`
                  : 'Speech synthesis unavailable'}
            </p>
          </div>
        </div>

        {onResetTuning && isTuningModified && (
          <button
            type="button"
            onClick={onResetTuning}
            className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-semibold text-slate-600 transition-colors hover:border-indigo-300 hover:bg-indigo-50 hover:text-indigo-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:border-indigo-500/40 dark:hover:text-indigo-300"
          >
            Reset
          </button>
        )}
      </div>

      {/* TTS Engine Switcher */}
      {onEngineChange && (
        <div className="mb-5">
          <span className="mb-1.5 block text-xs font-semibold tracking-wide text-slate-700 uppercase dark:text-slate-300">
            TTS Engine
          </span>
          <div className="grid grid-cols-2 gap-2 rounded-2xl border border-slate-200 bg-slate-100/80 p-1 dark:border-slate-700 dark:bg-slate-800/80">
            <button
              type="button"
              onClick={() => onEngineChange('browser')}
              className={`rounded-xl px-3 py-2 text-xs font-semibold transition-all ${
                !isCloud
                  ? 'bg-white text-indigo-700 shadow-xs dark:bg-slate-900 dark:text-indigo-300'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
              }`}
            >
              Browser Speech
            </button>

            <button
              type="button"
              onClick={() => onEngineChange('cloud')}
              disabled={!providerConfigured}
              title={
                providerConfigured
                  ? `Use ${providerName} backend TTS for downloadable MP3`
                  : 'Configure TTS_PROVIDER & API key in server .env to enable Cloud MP3'
              }
              className={`rounded-xl px-3 py-2 text-xs font-semibold transition-all disabled:cursor-not-allowed disabled:opacity-50 ${
                isCloud
                  ? 'bg-white text-indigo-700 shadow-xs dark:bg-slate-900 dark:text-indigo-300'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
              }`}
            >
              {providerConfigured ? `Cloud (${providerName})` : 'Cloud (Unconfigured)'}
            </button>
          </div>
        </div>
      )}

      {!isCloud && !isSupported && (
        <div className="mb-4 rounded-2xl border border-rose-200 bg-rose-50 p-3 text-xs leading-relaxed text-rose-800 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-200">
          Your current browser does not support the Web Speech API (`speechSynthesis`). Try a modern desktop or mobile browser such as Chrome, Edge, or Safari.
        </div>
      )}

      <div className="space-y-5">
        {/* Language Selection Dropdown */}
        <div>
          <label
            htmlFor="language-select"
            className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold tracking-wide text-slate-700 uppercase dark:text-slate-300"
          >
            <GlobeIcon className="h-3.5 w-3.5 text-indigo-500" />
            Language
          </label>
          <select
            id="language-select"
            value={selectedLanguage}
            onChange={onLanguageChange}
            disabled={!engineAvailable || !hasLanguages}
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm font-medium text-slate-800 transition-colors focus:border-indigo-500 focus:bg-white focus:ring-4 focus:ring-indigo-500/15 focus:outline-none disabled:cursor-not-allowed disabled:opacity-65 dark:border-slate-700 dark:bg-slate-800/80 dark:text-slate-100 dark:focus:border-indigo-400"
          >
            {!engineAvailable ? (
              <option value="">Engine unavailable</option>
            ) : !voicesLoaded ? (
              <option value="">Loading languages...</option>
            ) : !hasLanguages ? (
              <option value="">No supported languages found</option>
            ) : (
              languages.map((lang) => (
                <option key={lang.code} value={lang.code}>
                  {lang.label} — {lang.count} {lang.count === 1 ? 'voice' : 'voices'}
                </option>
              ))
            )}
          </select>
        </div>

        {/* Voice Selection Dropdown */}
        <div>
          <label
            htmlFor="voice-select"
            className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold tracking-wide text-slate-700 uppercase dark:text-slate-300"
          >
            <SpeakerIcon className="h-3.5 w-3.5 text-sky-500" />
            Voice
          </label>
          <select
            id="voice-select"
            value={selectedVoiceValue}
            onChange={onVoiceChange}
            disabled={!engineAvailable || !hasVoices}
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm font-medium text-slate-800 transition-colors focus:border-indigo-500 focus:bg-white focus:ring-4 focus:ring-indigo-500/15 focus:outline-none disabled:cursor-not-allowed disabled:opacity-65 dark:border-slate-700 dark:bg-slate-800/80 dark:text-slate-100 dark:focus:border-indigo-400"
          >
            {!engineAvailable ? (
              <option value="">Engine unavailable</option>
            ) : !voicesLoaded ? (
              <option value="">Loading voices...</option>
            ) : !hasVoices ? (
              <option value="">No voices available for this language</option>
            ) : (
              voices.map((voice) => {
                const value = isCloud ? voice.id : voice.voiceURI;
                const langTag = isCloud ? voice.language : voice.lang;
                const suffix = isCloud
                  ? voice.accent
                    ? ` • ${voice.accent}`
                    : ''
                  : voice.default
                    ? ' • Default'
                    : '';

                return (
                  <option key={value} value={value}>
                    {voice.name} ({langTag}){suffix}
                  </option>
                );
              })
            )}
          </select>
        </div>

        {/* Selected Voice Details */}
        {selectedVoiceDetails && (
          <div className="rounded-2xl border border-slate-200/80 bg-slate-50/80 px-3.5 py-2.5 text-xs dark:border-slate-700/80 dark:bg-slate-800/50">
            <div className="flex items-center justify-between gap-2">
              <span className="truncate font-semibold text-slate-800 dark:text-slate-100">
                {selectedVoiceDetails.name}
              </span>
              <span className="shrink-0 rounded-md bg-indigo-50 px-2 py-0.5 text-[11px] font-semibold text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-300">
                {selectedVoiceDetails.languageTag}
              </span>
            </div>
            <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
              {selectedVoiceDetails.subtitle}
            </p>
          </div>
        )}

        {/* Speaking Speed Slider */}
        <div>
          <div className="mb-2 flex items-center justify-between">
            <label
              htmlFor="rate-slider"
              className="text-xs font-semibold tracking-wide text-slate-700 uppercase dark:text-slate-300"
            >
              Speaking Speed
            </label>
            <span className="rounded-md bg-indigo-50 px-2 py-0.5 text-xs font-bold text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-300">
              {Number(rate).toFixed(1)}x
            </span>
          </div>
          <input
            id="rate-slider"
            type="range"
            min={isCloud ? '0.7' : '0.5'}
            max={isCloud ? '1.2' : '2'}
            step="0.1"
            value={isCloud ? Math.min(1.2, Math.max(0.7, Number(rate))) : rate}
            onChange={onRateChange}
            disabled={!engineAvailable}
            className="tts-slider w-full bg-slate-200 dark:bg-slate-700"
          />
          <div className="mt-1 flex justify-between text-[11px] font-medium text-slate-400 dark:text-slate-500">
            <span>{isCloud ? '0.7x Slow' : '0.5x Slow'}</span>
            <span>1.0x Normal</span>
            <span>{isCloud ? '1.2x Fast' : '2.0x Fast'}</span>
          </div>
        </div>

        {/* Pitch Control Slider (Browser Web Speech) */}
        <div>
          <div className="mb-2 flex items-center justify-between">
            <label
              htmlFor="pitch-slider"
              className="text-xs font-semibold tracking-wide text-slate-700 uppercase dark:text-slate-300"
            >
              Pitch {isCloud ? '(Browser only)' : ''}
            </label>
            <span className="rounded-md bg-sky-50 px-2 py-0.5 text-xs font-bold text-sky-700 dark:bg-sky-500/15 dark:text-sky-300">
              {Number(pitch).toFixed(1)}
            </span>
          </div>
          <input
            id="pitch-slider"
            type="range"
            min="0"
            max="2"
            step="0.1"
            value={pitch}
            onChange={onPitchChange}
            disabled={!engineAvailable || isCloud}
            className="tts-slider w-full bg-slate-200 dark:bg-slate-700"
          />
          <div className="mt-1 flex justify-between text-[11px] font-medium text-slate-400 dark:text-slate-500">
            <span>0.0 Low</span>
            <span>1.0 Normal</span>
            <span>2.0 High</span>
          </div>
        </div>
      </div>
    </section>
  );
}
