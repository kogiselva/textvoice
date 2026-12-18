import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { fetchBackendVoices, synthesizeBackendSpeech } from '../services/ttsApi';
import { MAX_TEXT_LENGTH, validateTtsText } from '../utils/textMetrics';

function base64ToBlob(base64, mimeType) {
  if (!base64 || typeof base64 !== 'string') {
    throw new Error('Server returned an empty audio payload.');
  }
  const binaryString = window.atob(base64);
  const bytes = new Uint8Array(binaryString.length);
  for (let i = 0; i < binaryString.length; i += 1) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return new Blob([bytes], { type: mimeType });
}

/**
 * Custom hook for backend Cloud TTS (e.g., ElevenLabs):
 * fetches provider voices, generates downloadable MP3 audio via POST /api/tts,
 * plays audio via HTMLAudioElement, and triggers real file downloads.
 */
export function useCloudTts({
  isActive,
  providerConfigured,
  text,
  rate,
}) {
  const [voices, setVoices] = useState([]);
  const [voicesLoaded, setVoicesLoaded] = useState(false);
  const [voicesError, setVoicesError] = useState(null);
  const [selectedLanguage, setSelectedLanguage] = useState('all');
  const [selectedVoiceId, setSelectedVoiceId] = useState('');

  const [isGenerating, setIsGenerating] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [playbackProgress, setPlaybackProgress] = useState(0);
  const [audioUrl, setAudioUrl] = useState('');
  const [audioFileName, setAudioFileName] = useState('');
  const [cloudNotification, setCloudNotification] = useState(null);

  const audioRef = useRef(null);
  const audioUrlRef = useRef('');

  const revokeAudioUrl = useCallback(() => {
    if (audioUrlRef.current) {
      URL.revokeObjectURL(audioUrlRef.current);
      audioUrlRef.current = '';
    }
    setAudioUrl('');
    setAudioFileName('');
  }, []);

  // Clean up audio element and object URL on unmount
  useEffect(() => {
    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }
      if (audioUrlRef.current) {
        URL.revokeObjectURL(audioUrlRef.current);
        audioUrlRef.current = '';
      }
    };
  }, []);

  // Load cloud provider voices when Cloud mode is activated & configured
  useEffect(() => {
    if (!isActive || !providerConfigured) return undefined;

    let cancelled = false;
    setVoicesLoaded(false);
    setVoicesError(null);

    fetchBackendVoices()
      .then((data) => {
        if (cancelled) return;
        const list = Array.isArray(data?.voices) ? data.voices : [];
        setVoices(list);
        setVoicesLoaded(true);
      })
      .catch((error) => {
        if (cancelled) return;
        setVoices([]);
        setVoicesLoaded(true);
        setVoicesError(error.message);
      });

    return () => {
      cancelled = true;
    };
  }, [isActive, providerConfigured]);

  const languages = useMemo(() => {
    if (voices.length === 0) return [];

    const counts = new Map();
    for (const voice of voices) {
      const lang = voice.language || 'Multilingual';
      counts.set(lang, (counts.get(lang) || 0) + 1);
    }

    const entries = Array.from(counts.entries())
      .map(([code, count]) => ({
        code,
        label: code,
        count,
      }))
      .sort((a, b) => a.label.localeCompare(b.label));

    return [
      { code: 'all', label: 'All Languages', count: voices.length },
      ...entries,
    ];
  }, [voices]);

  const filteredVoices = useMemo(() => {
    if (selectedLanguage === 'all' || !selectedLanguage) return voices;
    return voices.filter((v) => (v.language || 'Multilingual') === selectedLanguage);
  }, [voices, selectedLanguage]);

  useEffect(() => {
    if (filteredVoices.length === 0) {
      setSelectedVoiceId('');
      return;
    }
    const stillValid = filteredVoices.some((v) => v.id === selectedVoiceId);
    if (!stillValid) {
      setSelectedVoiceId(filteredVoices[0].id);
    }
  }, [filteredVoices, selectedVoiceId]);

  const selectedVoice = useMemo(
    () => filteredVoices.find((v) => v.id === selectedVoiceId) || null,
    [filteredVoices, selectedVoiceId]
  );

  const stopCloudAudio = useCallback(() => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }
    setIsPlaying(false);
    setIsPaused(false);
    setPlaybackProgress(0);
    setCloudNotification({
      variant: 'info',
      title: 'Stopped',
      message: 'Cloud audio playback stopped. You can still play or download the generated MP3.',
    });
  }, []);

  const resetCloudAudio = useCallback(() => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current = null;
    }
    revokeAudioUrl();
    setIsGenerating(false);
    setIsPlaying(false);
    setIsPaused(false);
    setPlaybackProgress(0);
  }, [revokeAudioUrl]);

  const generateCloudSpeech = useCallback(async () => {
    if (!providerConfigured) {
      setCloudNotification({
        variant: 'error',
        title: 'Provider Not Configured',
        message: 'Configure TTS_PROVIDER and API credentials on the backend server first.',
      });
      return false;
    }

    const validation = validateTtsText(text, MAX_TEXT_LENGTH);
    if (!validation.valid) {
      setCloudNotification({
        variant: 'error',
        title: validation.title,
        message: validation.message,
      });
      return false;
    }
    const trimmedText = validation.trimmedText;

    if (!selectedVoice) {
      setCloudNotification({
        variant: 'error',
        title: 'Voice Required',
        message: 'Please select a cloud voice before generating audio.',
      });
      return false;
    }

    try {
      if (audioRef.current) {
        audioRef.current.pause();
      }
      revokeAudioUrl();

      setIsGenerating(true);
      setIsPlaying(false);
      setIsPaused(false);
      setPlaybackProgress(0);
      setCloudNotification({
        variant: 'info',
        title: 'Generating Cloud Audio',
        message: `Synthesizing downloadable audio with ${selectedVoice.name}...`,
      });

      const response = await synthesizeBackendSpeech({
        text: trimmedText,
        language: selectedVoice.language || 'Multilingual',
        voice: selectedVoice.id,
        rate,
      });

      const blob = base64ToBlob(
        response.audioBase64,
        response.mimeType || 'audio/mpeg'
      );
      const nextUrl = URL.createObjectURL(blob);
      audioUrlRef.current = nextUrl;
      setAudioUrl(nextUrl);
      setAudioFileName(response.fileName || 'speech.mp3');

      const audio = new Audio(nextUrl);
      audioRef.current = audio;

      audio.onplay = () => {
        setIsPlaying(true);
        setIsPaused(false);
      };

      audio.onpause = () => {
        if (!audio.ended && audio.currentTime > 0) {
          setIsPlaying(false);
          setIsPaused(true);
        }
      };

      audio.ontimeupdate = () => {
        if (audio.duration > 0) {
          setPlaybackProgress(
            Math.min(100, Math.round((audio.currentTime / audio.duration) * 100))
          );
        }
      };

      audio.onended = () => {
        setIsPlaying(false);
        setIsPaused(false);
        setPlaybackProgress(100);
        setCloudNotification({
          variant: 'success',
          title: 'Cloud Audio Ready',
          message: 'Playback finished. Click Download Audio to save the MP3 file.',
        });
      };

      audio.onerror = () => {
        setIsPlaying(false);
        setIsPaused(false);
        setCloudNotification({
          variant: 'error',
          title: 'Audio Playback Error',
          message: 'Audio was generated, but browser playback failed. You can still download the MP3.',
        });
      };

      setIsGenerating(false);
      setCloudNotification({
        variant: 'success',
        title: 'Cloud Audio Generated',
        message: `Playing "${selectedVoice.name}" MP3. Click Download Audio anytime to save it.`,
      });

      await audio.play().catch(() => {
        // Autoplay may be blocked; user can click Play or Download Audio
      });
      return true;
    } catch (error) {
      setIsGenerating(false);
      setIsPlaying(false);
      setIsPaused(false);
      setCloudNotification({
        variant: 'error',
        title: 'Cloud Synthesis Failed',
        message: error.message || 'Unable to generate audio from backend provider.',
      });
      return false;
    }
  }, [providerConfigured, text, selectedVoice, rate, revokeAudioUrl]);

  const togglePlayPause = useCallback(async () => {
    const audio = audioRef.current;
    if (!audio || !audioUrl) {
      await generateCloudSpeech();
      return;
    }

    if (isPlaying) {
      audio.pause();
      setIsPlaying(false);
      setIsPaused(true);
      setCloudNotification({
        variant: 'info',
        title: 'Paused',
        message: 'Cloud audio playback paused.',
      });
    } else {
      await audio.play();
      setIsPlaying(true);
      setIsPaused(false);
      setCloudNotification({
        variant: 'success',
        title: 'Playing',
        message: 'Playing generated cloud audio.',
      });
    }
  }, [audioUrl, isPlaying, generateCloudSpeech]);

  const downloadAudio = useCallback(() => {
    if (!audioUrl) return;
    const link = document.createElement('a');
    link.href = audioUrl;
    link.download = audioFileName || 'speech.mp3';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }, [audioUrl, audioFileName]);

  return {
    voices,
    voicesLoaded,
    voicesError,
    languages,
    filteredVoices,
    selectedLanguage,
    selectedVoiceId,
    selectedVoice,
    isGenerating,
    isPlaying,
    isPaused,
    hasGenerated: Boolean(audioUrl),
    playbackProgress,
    audioUrl,
    cloudNotification,
    setCloudNotification,
    setSelectedLanguage,
    setSelectedVoiceId,
    generateCloudSpeech,
    togglePlayPause,
    stopCloudAudio,
    resetCloudAudio,
    downloadAudio,
  };
}
