import { AppError } from '../../middleware/errorHandler.js';

/**
 * Adapter structure for Microsoft Azure Speech Services.
 * Set TTS_PROVIDER=azure, AZURE_SPEECH_KEY, and AZURE_SPEECH_REGION to implement live Azure calls.
 */
export function isConfigured(env) {
  return Boolean(env.azureSpeechKey && env.azureSpeechRegion);
}

export async function fetchVoices(env) {
  if (!isConfigured(env)) {
    throw new AppError(
      'AZURE_SPEECH_KEY and AZURE_SPEECH_REGION are required for Azure Speech.',
      503,
      'TTS_PROVIDER_NOT_CONFIGURED'
    );
  }

  throw new AppError(
    'Azure Speech adapter is scaffolded. Connect https://<region>.tts.speech.microsoft.com/cognitiveservices/voices/list to enable Azure voices.',
    501,
    'TTS_PROVIDER_NOT_IMPLEMENTED'
  );
}

export async function synthesize(_payload, env) {
  if (!isConfigured(env)) {
    throw new AppError(
      'AZURE_SPEECH_KEY and AZURE_SPEECH_REGION are required for Azure Speech.',
      503,
      'TTS_PROVIDER_NOT_CONFIGURED'
    );
  }

  throw new AppError(
    'Azure Speech adapter is scaffolded. Connect https://<region>.tts.speech.microsoft.com/cognitiveservices/v1 to enable Azure audio output.',
    501,
    'TTS_PROVIDER_NOT_IMPLEMENTED'
  );
}
