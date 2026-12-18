import { useCallback, useEffect, useRef, useState } from 'react';
import { MAX_TEXT_LENGTH, validateTtsText } from '../utils/textMetrics';

const IGNORED_SPEECH_ERRORS = new Set(['canceled', 'interrupted']);

/**
 * Custom hook to handle browser-based speech generation and audio playback controls
 * (Play, Pause, Resume, Stop, and progress tracking) via the Web Speech API.
 */
export function useSpeechSynthesis({
  isSupported,
  text,
  selectedLanguage,
  selectedVoice,
  rate,
  pitch,
}) {
  const [isGenerating, setIsGenerating] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [hasGenerated, setHasGenerated] = useState(false);
  const [spokenCharIndex, setSpokenCharIndex] = useState(0);
  const [totalSpokenChars, setTotalSpokenChars] = useState(0);
  const [speechNotification, setSpeechNotification] = useState(null);

  // Hold a reference to the active utterance to prevent premature garbage collection in Chrome
  const utteranceRef = useRef(null);

  // Cancel any active speech if the component unmounts
  useEffect(() => {
    return () => {
      if (isSupported && typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, [isSupported]);

  const cancelSpeech = useCallback(() => {
    if (!isSupported) return;
    window.speechSynthesis.cancel();
    utteranceRef.current = null;
    setIsGenerating(false);
    setIsSpeaking(false);
    setIsPaused(false);
    setSpokenCharIndex(0);
    setTotalSpokenChars(0);
  }, [isSupported]);

  const generateSpeech = useCallback(() => {
    // 1. Validate browser support
    if (!isSupported) {
      setSpeechNotification({
        variant: 'error',
        title: 'Speech Synthesis Unsupported',
        message:
          'Your browser does not support the Web Speech API. Please try a modern browser like Chrome, Edge, or Safari.',
      });
      return false;
    }

    // 2. Validate input text
    const validation = validateTtsText(text, MAX_TEXT_LENGTH);
    if (!validation.valid) {
      setSpeechNotification({
        variant: 'error',
        title: validation.title,
        message: validation.message,
      });
      return false;
    }
    const trimmedText = validation.trimmedText;

    // 3. Validate selected language and voice
    if (!selectedLanguage) {
      setSpeechNotification({
        variant: 'error',
        title: 'Language Required',
        message: 'Please select a supported language before generating speech.',
      });
      return false;
    }

    if (!selectedVoice) {
      setSpeechNotification({
        variant: 'error',
        title: 'Voice Required',
        message: 'No voice is available for the selected language. Please choose another language or voice.',
      });
      return false;
    }

    try {
      const synth = window.speechSynthesis;

      // Stop any ongoing or paused speech before starting a fresh utterance
      synth.cancel();

      setIsGenerating(true);
      setIsSpeaking(false);
      setIsPaused(false);
      setSpokenCharIndex(0);
      setTotalSpokenChars(trimmedText.length);
      setSpeechNotification({
        variant: 'info',
        title: 'Generating Speech',
        message: `Preparing "${selectedVoice.name}" (${selectedVoice.lang})...`,
      });

      const utterance = new window.SpeechSynthesisUtterance(trimmedText);
      utterance.voice = selectedVoice;
      utterance.lang = selectedVoice.lang || selectedLanguage;
      utterance.rate = Number(rate) || 1;
      utterance.pitch = Number(pitch) ?? 1;

      utterance.onstart = () => {
        setIsGenerating(false);
        setIsSpeaking(true);
        setIsPaused(false);
        setHasGenerated(true);
        setSpeechNotification({
          variant: 'success',
          title: 'Speaking',
          message: `Playing speech using ${selectedVoice.name} (${selectedVoice.lang}) at ${Number(rate).toFixed(1)}x speed.`,
        });
      };

      utterance.onpause = () => {
        setIsSpeaking(false);
        setIsPaused(true);
      };

      utterance.onresume = () => {
        setIsSpeaking(true);
        setIsPaused(false);
      };

      utterance.onboundary = (event) => {
        if (typeof event.charIndex === 'number') {
          setSpokenCharIndex(event.charIndex);
        }
      };

      utterance.onend = () => {
        utteranceRef.current = null;
        setIsGenerating(false);
        setIsSpeaking(false);
        setIsPaused(false);
        setSpokenCharIndex(trimmedText.length);
        setSpeechNotification({
          variant: 'success',
          title: 'Completed',
          message: 'Speech playback finished.',
        });
      };

      utterance.onerror = (event) => {
        utteranceRef.current = null;
        setIsGenerating(false);
        setIsSpeaking(false);
        setIsPaused(false);

        if (IGNORED_SPEECH_ERRORS.has(event.error)) {
          return;
        }

        setSpeechNotification({
          variant: 'error',
          title: 'Speech Generation Error',
          message: event.error
            ? `Browser speech synthesis failed (${event.error}). Please try another voice or browser.`
            : 'Unable to generate speech. Please try again.',
        });
      };

      utteranceRef.current = utterance;
      synth.speak(utterance);
      return true;
    } catch {
      setIsGenerating(false);
      setIsSpeaking(false);
      setIsPaused(false);
      setSpeechNotification({
        variant: 'error',
        title: 'Speech Generation Failed',
        message: 'An unexpected error occurred while starting speech synthesis.',
      });
      return false;
    }
  }, [isSupported, text, selectedLanguage, selectedVoice, rate, pitch]);

  const pauseSpeech = useCallback(() => {
    if (!isSupported || !isSpeaking) return;
    window.speechSynthesis.pause();
    setIsSpeaking(false);
    setIsPaused(true);
    setSpeechNotification({
      variant: 'info',
      title: 'Paused',
      message: 'Speech playback is paused. Click Resume to continue.',
    });
  }, [isSupported, isSpeaking]);

  const resumeSpeech = useCallback(() => {
    if (!isSupported || !isPaused) return;
    window.speechSynthesis.resume();
    setIsSpeaking(true);
    setIsPaused(false);
    setSpeechNotification({
      variant: 'success',
      title: 'Resumed',
      message: 'Resuming speech playback.',
    });
  }, [isSupported, isPaused]);

  const togglePlayPause = useCallback(() => {
    if (isSpeaking) {
      pauseSpeech();
      return;
    }
    if (isPaused) {
      resumeSpeech();
      return;
    }
    generateSpeech();
  }, [isSpeaking, isPaused, pauseSpeech, resumeSpeech, generateSpeech]);

  const stopSpeech = useCallback(() => {
    if (!isSupported) return;
    cancelSpeech();
    setSpeechNotification({
      variant: 'info',
      title: 'Stopped',
      message: 'Speech playback was stopped.',
    });
  }, [isSupported, cancelSpeech]);

  const playbackProgress =
    totalSpokenChars > 0
      ? Math.min(100, Math.round((spokenCharIndex / totalSpokenChars) * 100))
      : 0;

  return {
    isGenerating,
    isSpeaking,
    isPaused,
    hasGenerated,
    playbackProgress,
    speechNotification,
    setSpeechNotification,
    generateSpeech,
    pauseSpeech,
    resumeSpeech,
    togglePlayPause,
    stopSpeech,
    cancelSpeech,
  };
}
