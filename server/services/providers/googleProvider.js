import { AppError } from '../../middleware/errorHandler.js';

/**
 * Adapter structure for Google Cloud Text-to-Speech.
 * Set TTS_PROVIDER=google and GOOGLE_TTS_API_KEY to implement live Google Cloud TTS calls.
 */
export function isConfigured(env) {
  return Boolean(env.googleTtsApiKey);
}

export async function fetchVoices(env) {
  if (!isConfigured(env)) {
    throw new AppError(
      'GOOGLE_TTS_API_KEY is missing in environment variables.',
      503,
      'TTS_PROVIDER_NOT_CONFIGURED'
    );
  }

  throw new AppError(
    'Google Cloud TTS adapter is scaffolded. Connect https://texttospeech.googleapis.com/v1/voices to enable Google voices.',
    501,
    'TTS_PROVIDER_NOT_IMPLEMENTED'
  );
}

export async function synthesize(_payload, env) {
  if (!isConfigured(env)) {
    throw new AppError(
      'GOOGLE_TTS_API_KEY is missing in environment variables.',
      503,
      'TTS_PROVIDER_NOT_CONFIGURED'
    );
  }

  throw new AppError(
    'Google Cloud TTS adapter is scaffolded. Connect https://texttospeech.googleapis.com/v1/text:synthesize to enable Google audio output.',
    501,
    'TTS_PROVIDER_NOT_IMPLEMENTED'
  );
}
