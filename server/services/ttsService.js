import { env } from '../config/env.js';
import { AppError } from '../middleware/errorHandler.js';
import * as azureProvider from './providers/azureProvider.js';
import * as elevenLabsProvider from './providers/elevenLabsProvider.js';
import * as googleProvider from './providers/googleProvider.js';

const PROVIDERS = {
  elevenlabs: elevenLabsProvider,
  google: googleProvider,
  azure: azureProvider,
};

function getActiveAdapter() {
  const providerName = env.ttsProvider || 'none';
  if (providerName === 'none') {
    return { providerName: 'none', adapter: null };
  }

  const adapter = PROVIDERS[providerName] || null;
  return { providerName, adapter };
}

/**
 * Returns active TTS provider metadata and readiness status.
 */
export function getProviderStatus() {
  const { providerName, adapter } = getActiveAdapter();
  const configured = Boolean(adapter && adapter.isConfigured(env));

  return {
    provider: providerName,
    configured,
    supportsDownload: configured,
    supportedProviders: Object.keys(PROVIDERS),
  };
}

/**
 * Fetches available voices from the configured external TTS provider.
 */
export async function fetchProviderVoices() {
  const { providerName, adapter } = getActiveAdapter();

  if (!adapter) {
    throw new AppError(
      'No external TTS provider is configured. Set TTS_PROVIDER (e.g., elevenlabs) and its API key in .env.',
      503,
      'TTS_PROVIDER_NOT_CONFIGURED'
    );
  }

  const voices = await adapter.fetchVoices(env);
  return {
    provider: providerName,
    voices,
  };
}

/**
 * Synthesizes downloadable speech audio via the configured external TTS provider.
 */
export async function synthesizeSpeech(payload) {
  const { providerName, adapter } = getActiveAdapter();

  if (!adapter) {
    throw new AppError(
      'No external TTS provider is configured. Set TTS_PROVIDER (e.g., elevenlabs) and its API key in .env to generate downloadable audio.',
      503,
      'TTS_PROVIDER_NOT_CONFIGURED'
    );
  }

  return adapter.synthesize(payload, env);
}
