import { useEffect, useMemo, useState } from 'react';
import {
  deriveLanguagesFromVoices,
  filterVoicesByLanguage,
  formatLanguageLabel,
  normalizeLangTag,
} from '../utils/voiceUtils';

export { normalizeLangTag, formatLanguageLabel };

/**
 * Custom hook to discover browser-supported Web Speech API voices,
 * derive supported languages, filter voices by language, and manage speed/pitch.
 */
export function useVoiceSelection() {
  const isSupported =
    typeof window !== 'undefined' &&
    'speechSynthesis' in window &&
    typeof window.SpeechSynthesisUtterance !== 'undefined';

  const [voices, setVoices] = useState([]);
  const [voicesLoaded, setVoicesLoaded] = useState(!isSupported);
  const [selectedLanguage, setSelectedLanguage] = useState('');
  const [selectedVoiceURI, setSelectedVoiceURI] = useState('');
  const [rate, setRate] = useState(1.0);
  const [pitch, setPitch] = useState(1.0);

  // Load voices from the Web Speech API and listen for asynchronous updates
  useEffect(() => {
    if (!isSupported) return undefined;

    const synth = window.speechSynthesis;

    const loadVoices = () => {
      const availableVoices = synth.getVoices().filter((voice) => voice.lang && voice.name);
      setVoices(availableVoices);
      setVoicesLoaded(true);
    };

    loadVoices();
    synth.addEventListener('voiceschanged', loadVoices);

    return () => {
      synth.removeEventListener('voiceschanged', loadVoices);
    };
  }, [isSupported]);

  // Derive unique supported languages solely from available browser voices
  const languages = useMemo(() => deriveLanguagesFromVoices(voices), [voices]);

  // Ensure a valid default language is selected once voices load
  useEffect(() => {
    if (languages.length === 0) {
      setSelectedLanguage('');
      return;
    }

    const stillValid = languages.some((lang) => lang.code === selectedLanguage);
    if (stillValid) return;

    const browserLang = normalizeLangTag(navigator.language || '');
    const defaultVoice = voices.find((v) => v.default);
    const defaultLang = defaultVoice ? normalizeLangTag(defaultVoice.lang) : '';

    const preferred =
      languages.find((l) => l.code === browserLang) ||
      languages.find((l) => l.code.startsWith(browserLang.split('-')[0])) ||
      languages.find((l) => l.code === defaultLang) ||
      languages[0];

    setSelectedLanguage(preferred.code);
  }, [languages, voices, selectedLanguage]);

  // Filter voices strictly by the selected language
  const filteredVoices = useMemo(
    () => filterVoicesByLanguage(voices, selectedLanguage),
    [voices, selectedLanguage]
  );

  // Keep selectedVoiceURI valid whenever filteredVoices changes
  useEffect(() => {
    if (filteredVoices.length === 0) {
      setSelectedVoiceURI('');
      return;
    }

    const stillValid = filteredVoices.some((voice) => voice.voiceURI === selectedVoiceURI);
    if (stillValid) return;

    const defaultInLang = filteredVoices.find((voice) => voice.default) || filteredVoices[0];
    setSelectedVoiceURI(defaultInLang.voiceURI);
  }, [filteredVoices, selectedVoiceURI]);

  const selectedVoice = useMemo(() => {
    return filteredVoices.find((voice) => voice.voiceURI === selectedVoiceURI) || null;
  }, [filteredVoices, selectedVoiceURI]);

  const handleLanguageChange = (event) => {
    setSelectedLanguage(event.target.value);
  };

  const handleVoiceChange = (event) => {
    setSelectedVoiceURI(event.target.value);
  };

  const handleRateChange = (event) => {
    setRate(Number(event.target.value));
  };

  const handlePitchChange = (event) => {
    setPitch(Number(event.target.value));
  };

  const resetAudioTuning = () => {
    setRate(1.0);
    setPitch(1.0);
  };

  return {
    isSupported,
    voicesLoaded,
    totalVoicesCount: voices.length,
    languages,
    filteredVoices,
    selectedLanguage,
    selectedVoiceURI,
    selectedVoice,
    rate,
    pitch,
    handleLanguageChange,
    handleVoiceChange,
    handleRateChange,
    handlePitchChange,
    resetAudioTuning,
  };
}
