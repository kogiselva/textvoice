import { useEffect, useState } from 'react';
import { Navbar } from '../components/Navbar';
import { PlaybackControlsCard } from '../components/PlaybackControlsCard';
import { StatusBanner } from '../components/StatusBanner';
import { TextInputCard } from '../components/TextInputCard';
import { VoiceSettingsCard } from '../components/VoiceSettingsCard';
import { useBackendStatus } from '../hooks/useBackendStatus';
import { useCloudTts } from '../hooks/useCloudTts';
import { useSpeechSynthesis } from '../hooks/useSpeechSynthesis';
import { useTextInput } from '../hooks/useTextInput';
import { useTheme } from '../hooks/useTheme';
import { useVoiceSelection } from '../hooks/useVoiceSelection';

/**
 * Main dashboard page for the Text to Speech Converter application.
 * Phase 7 supports both Browser Web Speech and Backend Cloud TTS (ElevenLabs)
 * with downloadable MP3 audio.
 */
export function HomePage() {
  const { isDark, toggleTheme } = useTheme();
  const backendStatus = useBackendStatus();
  const [ttsEngine, setTtsEngine] = useState('browser');

  const {
    text,
    maxLength,
    charCount,
    wordCount,
    remainingChars,
    usagePercent,
    isEmpty,
    isOnlyWhitespace,
    copied,
    notification,
    setNotification,
    handleTextChange,
    handleCopy,
    handleClear,
  } = useTextInput();

  const browserVoices = useVoiceSelection();

  const browserSpeech = useSpeechSynthesis({
    isSupported: browserVoices.isSupported,
    text,
    selectedLanguage: browserVoices.selectedLanguage,
    selectedVoice: browserVoices.selectedVoice,
    rate: browserVoices.rate,
    pitch: browserVoices.pitch,
  });

  const isCloudMode = ttsEngine === 'cloud' && backendStatus.providerConfigured;

  const cloudTts = useCloudTts({
    isActive: isCloudMode,
    providerConfigured: backendStatus.providerConfigured,
    text,
    rate: browserVoices.rate,
  });

  // Fall back to Browser mode if backend provider becomes unavailable
  useEffect(() => {
    if (ttsEngine === 'cloud' && !backendStatus.checking && !backendStatus.providerConfigured) {
      setTtsEngine('browser');
    }
  }, [ttsEngine, backendStatus.checking, backendStatus.providerConfigured]);

  const handleEngineChange = (nextEngine) => {
    if (nextEngine === ttsEngine) return;
    browserSpeech.cancelSpeech();
    cloudTts.resetCloudAudio();
    setNotification(null);
    browserSpeech.setSpeechNotification(null);
    cloudTts.setCloudNotification(null);
    setTtsEngine(nextEngine);
  };

  const handleGenerateSpeech = () => {
    setNotification(null);
    if (isCloudMode) {
      cloudTts.generateCloudSpeech();
    } else {
      browserSpeech.generateSpeech();
    }
  };

  const handleTogglePlayPause = () => {
    setNotification(null);
    if (isCloudMode) {
      cloudTts.togglePlayPause();
    } else {
      browserSpeech.togglePlayPause();
    }
  };

  const handleStopSpeech = () => {
    setNotification(null);
    if (isCloudMode) {
      cloudTts.stopCloudAudio();
    } else {
      browserSpeech.stopSpeech();
    }
  };

  const handleClearWithSpeechReset = () => {
    browserSpeech.cancelSpeech();
    cloudTts.resetCloudAudio();
    browserSpeech.setSpeechNotification(null);
    cloudTts.setCloudNotification(null);
    handleClear();
  };

  const handleTextChangeWithReset = (event) => {
    if (browserSpeech.speechNotification?.variant === 'error') {
      browserSpeech.setSpeechNotification(null);
    }
    if (cloudTts.cloudNotification?.variant === 'error') {
      cloudTts.setCloudNotification(null);
    }
    handleTextChange(event);
  };

  const activeEngineNotification = isCloudMode
    ? cloudTts.cloudNotification
    : browserSpeech.speechNotification;

  const activeBanner = notification ?? activeEngineNotification ?? (isCloudMode && cloudTts.voicesError
    ? {
        variant: 'error',
        title: 'Cloud Voices Error',
        message: cloudTts.voicesError,
      }
    : !isCloudMode && !browserVoices.isSupported
      ? {
          variant: 'error',
          title: 'Browser Unsupported',
          message:
            'Web Speech API is not available in this browser. Speech playback cannot run.',
        }
      : !isCloudMode && browserVoices.voicesLoaded && browserVoices.totalVoicesCount === 0
        ? {
            variant: 'warning',
            title: 'No Browser Voices Detected',
            message:
              'No speech synthesis voices are currently available in your browser or OS.',
          }
        : {
            variant: 'info',
            title: 'Studio Ready',
            message: backendStatus.providerConfigured
              ? `Cloud TTS (${backendStatus.providerName}) is connected. Use Browser Speech for instant playback or switch to Cloud mode in Voice Settings to download MP3 audio.`
              : backendStatus.online
                ? 'Express backend connected and Browser Web Speech is active. Configure TTS_PROVIDER and API credentials on the server to enable downloadable MP3 audio.'
                : 'Browser Web Speech is active (Express API is currently offline). Start or connect the backend server to enable API health checks and Cloud MP3 downloads.',
            actionLabel: !backendStatus.online && !backendStatus.checking ? 'Retry API' : undefined,
            onAction: !backendStatus.online && !backendStatus.checking ? backendStatus.refreshStatus : undefined,
          });

  const selectedVoiceDetails = isCloudMode
    ? cloudTts.selectedVoice
      ? {
          name: cloudTts.selectedVoice.name,
          languageTag: cloudTts.selectedVoice.language,
          subtitle: `${cloudTts.selectedVoice.provider} cloud voice${
            cloudTts.selectedVoice.accent ? ` • ${cloudTts.selectedVoice.accent}` : ''
          }`,
        }
      : null
    : browserVoices.selectedVoice
      ? {
          name: browserVoices.selectedVoice.name,
          languageTag: browserVoices.selectedVoice.lang,
          subtitle: `${
            browserVoices.selectedVoice.localService
              ? 'On-device local voice'
              : 'Cloud / network browser voice'
          }${browserVoices.selectedVoice.default ? ' • System default' : ''}`,
        }
      : null;

  const activeVoiceLabel = selectedVoiceDetails
    ? `${selectedVoiceDetails.name} (${selectedVoiceDetails.languageTag})`
    : '';

  const isGenerating = isCloudMode ? cloudTts.isGenerating : browserSpeech.isGenerating;
  const isPlaying = isCloudMode ? cloudTts.isPlaying : browserSpeech.isSpeaking;
  const isPaused = isCloudMode ? cloudTts.isPaused : browserSpeech.isPaused;
  const hasGenerated = isCloudMode ? cloudTts.hasGenerated : browserSpeech.hasGenerated;
  const playbackProgress = isCloudMode
    ? cloudTts.playbackProgress
    : browserSpeech.playbackProgress;

  const canGenerate = isCloudMode
    ? backendStatus.providerConfigured
    : browserVoices.isSupported;
  const canPlayPause = canGenerate && (isPlaying || isPaused || !isEmpty);
  const canStop = canGenerate && (isGenerating || isPlaying || isPaused);
  const canDownload = isCloudMode && Boolean(cloudTts.audioUrl);

  return (
    <div className="relative min-h-screen overflow-x-hidden bg-gradient-to-br from-slate-50 via-indigo-50/40 to-sky-50 text-slate-900 transition-colors duration-300 dark:from-slate-950 dark:via-slate-900 dark:to-indigo-950/60 dark:text-slate-100">
      {/* Subtle decorative gradient orbs */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 left-1/4 h-72 w-72 rounded-full bg-indigo-400/15 blur-3xl dark:bg-indigo-500/10"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-48 right-1/4 h-72 w-72 rounded-full bg-sky-400/15 blur-3xl dark:bg-sky-500/10"
      />

      {/* Top Navigation Bar */}
      <Navbar
        isDark={isDark}
        onToggleTheme={toggleTheme}
        backendStatus={backendStatus}
      />

      {/* Main Dashboard Container */}
      <main className="relative mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
        {/* Hero Header */}
        <div className="mb-6 flex flex-col gap-2 sm:mb-8">
          <h1 className="font-display bg-gradient-to-r from-slate-900 via-indigo-800 to-sky-700 bg-clip-text text-3xl font-extrabold tracking-tight text-transparent sm:text-4xl dark:from-white dark:via-indigo-200 dark:to-sky-300">
            Text to Speech Converter
          </h1>
          <p className="max-w-2xl text-sm leading-relaxed text-slate-600 sm:text-base dark:text-slate-300">
            Transform written text into natural-sounding speech with customizable voice, language, speaking speed, and pitch controls.
          </p>
        </div>

        {/* Dynamic Status / Validation Banner */}
        <div className="mb-6">
          <StatusBanner
            variant={activeBanner.variant}
            title={activeBanner.title}
            message={activeBanner.message}
            actionLabel={activeBanner.actionLabel}
            onAction={activeBanner.onAction}
          />
        </div>

        {/* Responsive 12-column Dashboard Grid */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Primary Workspace: Text Input & Playback Controls */}
          <div className="space-y-6 lg:col-span-7 xl:col-span-8">
            <TextInputCard
              text={text}
              maxLength={maxLength}
              charCount={charCount}
              wordCount={wordCount}
              remainingChars={remainingChars}
              usagePercent={usagePercent}
              isEmpty={isEmpty}
              isOnlyWhitespace={isOnlyWhitespace}
              copied={copied}
              onTextChange={handleTextChangeWithReset}
              onCopy={handleCopy}
              onClear={handleClearWithSpeechReset}
            />
            <PlaybackControlsCard
              isGenerating={isGenerating}
              isPlaying={isPlaying}
              isPaused={isPaused}
              hasGenerated={hasGenerated}
              playbackProgress={playbackProgress}
              activeVoiceLabel={activeVoiceLabel}
              canGenerate={canGenerate}
              canPlayPause={canPlayPause}
              canStop={canStop}
              canDownload={canDownload}
              onGenerate={handleGenerateSpeech}
              onTogglePlayPause={handleTogglePlayPause}
              onStop={handleStopSpeech}
              onDownload={cloudTts.downloadAudio}
            />
          </div>

          {/* Sidebar: Voice Settings & Overview */}
          <aside className="space-y-6 lg:col-span-5 xl:col-span-4">
            <VoiceSettingsCard
              ttsEngine={isCloudMode ? 'cloud' : 'browser'}
              onEngineChange={handleEngineChange}
              providerConfigured={backendStatus.providerConfigured}
              providerName={backendStatus.providerName}
              isSupported={browserVoices.isSupported}
              voicesLoaded={
                isCloudMode ? cloudTts.voicesLoaded : browserVoices.voicesLoaded
              }
              languages={
                isCloudMode ? cloudTts.languages : browserVoices.languages
              }
              voices={
                isCloudMode ? cloudTts.filteredVoices : browserVoices.filteredVoices
              }
              selectedLanguage={
                isCloudMode
                  ? cloudTts.selectedLanguage
                  : browserVoices.selectedLanguage
              }
              selectedVoiceValue={
                isCloudMode
                  ? cloudTts.selectedVoiceId
                  : browserVoices.selectedVoiceURI
              }
              selectedVoiceDetails={selectedVoiceDetails}
              rate={browserVoices.rate}
              pitch={browserVoices.pitch}
              onLanguageChange={
                isCloudMode
                  ? (e) => cloudTts.setSelectedLanguage(e.target.value)
                  : browserVoices.handleLanguageChange
              }
              onVoiceChange={
                isCloudMode
                  ? (e) => cloudTts.setSelectedVoiceId(e.target.value)
                  : browserVoices.handleVoiceChange
              }
              onRateChange={browserVoices.handleRateChange}
              onPitchChange={browserVoices.handlePitchChange}
              onResetTuning={browserVoices.resetAudioTuning}
            />

            <section className="rounded-3xl border border-slate-200/80 bg-white/80 p-5 shadow-md shadow-slate-200/40 backdrop-blur-sm dark:border-slate-800 dark:bg-slate-900/80 dark:shadow-black/20">
              <h3 className="font-display text-sm font-bold tracking-wide text-slate-900 uppercase dark:text-white">
                Studio Highlights
              </h3>
              <ul className="mt-3 space-y-2.5 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                <li className="flex items-start gap-2">
                  <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-indigo-500" />
                  Supports up to 5,000 characters with live character and word tracking.
                </li>
                <li className="flex items-start gap-2">
                  <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-sky-500" />
                  Automatic browser voice discovery filtered by selected language.
                </li>
                <li className="flex items-start gap-2">
                  <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-500" />
                  Adapter-ready backend supporting ElevenLabs MP3 downloads plus Google/Azure structure.
                </li>
              </ul>
            </section>
          </aside>
        </div>
      </main>

      {/* Footer */}
      <footer className="relative border-t border-slate-200/70 py-5 text-center text-xs text-slate-500 dark:border-slate-800/70 dark:text-slate-400">
        Text to Speech Converter &bull; Built with React, Vite, Tailwind CSS &amp; Express
      </footer>
    </div>
  );
}
