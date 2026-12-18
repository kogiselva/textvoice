import { apiClient, extractApiErrorMessage } from './apiClient';

/**
 * Calls GET /api/health to verify backend server and TTS provider availability.
 */
export async function checkBackendHealth() {
  try {
    const { data } = await apiClient.get('/health');
    return data;
  } catch (error) {
    throw new Error(extractApiErrorMessage(error, 'Backend health check failed.'));
  }
}

/**
 * Calls GET /api/voices to fetch voices from the configured backend TTS provider.
 */
export async function fetchBackendVoices() {
  try {
    const { data } = await apiClient.get('/voices');
    return data;
  } catch (error) {
    throw new Error(extractApiErrorMessage(error, 'Unable to load backend voices.'));
  }
}

/**
 * Calls POST /api/tts to synthesize downloadable speech via the backend provider.
 */
export async function synthesizeBackendSpeech(payload) {
  try {
    const { data } = await apiClient.post('/tts', payload);
    return data;
  } catch (error) {
    throw new Error(extractApiErrorMessage(error, 'Backend speech synthesis failed.'));
  }
}
