import { AppError } from '../../middleware/errorHandler.js';

const ELEVENLABS_BASE_URL = 'https://api.elevenlabs.io/v1';

/**
 * Checks whether ElevenLabs credentials are configured.
 */
export function isConfigured(env) {
  return Boolean(env.elevenLabsApiKey);
}

/**
 * Maps ElevenLabs HTTP errors to clean operational AppError instances.
 */
async function parseElevenLabsError(response, fallbackMessage) {
  let detail = '';

  try {
    const contentType = response.headers.get('content-type') || '';
    if (contentType.includes('application/json')) {
      const body = await response.json();
      if (typeof body?.detail === 'string') {
        detail = body.detail;
      } else if (body?.detail?.message) {
        detail = body.detail.message;
      } else if (body?.message) {
        detail = body.message;
      }
    } else {
      detail = await response.text();
    }
  } catch {
    detail = '';
  }

  if (response.status === 401 || response.status === 403) {
    return new AppError(
      detail
        ? `ElevenLabs authentication failed (${detail}). Please check ELEVENLABS_API_KEY and its permissions.`
        : 'ElevenLabs API authentication failed. Please check ELEVENLABS_API_KEY.',
      401,
      'PROVIDER_AUTH_ERROR'
    );
  }

  if (response.status === 429) {
    return new AppError(
      'ElevenLabs rate limit or quota exceeded. Please try again later.',
      429,
      'PROVIDER_RATE_LIMITED'
    );
  }

  return new AppError(
    detail ? `ElevenLabs error: ${detail}` : fallbackMessage,
    502,
    'PROVIDER_REQUEST_FAILED'
  );
}

/**
 * Fetches available voices from ElevenLabs GET /v1/voices.
 */
export async function fetchVoices(env) {
  if (!isConfigured(env)) {
    throw new AppError(
      'ELEVENLABS_API_KEY is missing in environment variables.',
      503,
      'TTS_PROVIDER_NOT_CONFIGURED'
    );
  }

  let response;
  try {
    response = await fetch(`${ELEVENLABS_BASE_URL}/voices`, {
      method: 'GET',
      headers: {
        'xi-api-key': env.elevenLabsApiKey,
        Accept: 'application/json',
      },
      signal: AbortSignal.timeout(15000),
    });
  } catch (error) {
    if (error?.name === 'TimeoutError') {
      throw new AppError(
        'ElevenLabs voice lookup timed out. Please try again.',
        504,
        'PROVIDER_TIMEOUT'
      );
    }
    throw new AppError(
      'Unable to reach ElevenLabs API. Check network connectivity.',
      502,
      'PROVIDER_NETWORK_ERROR'
    );
  }

  if (!response.ok) {
    throw await parseElevenLabsError(response, 'Failed to fetch ElevenLabs voices.');
  }

  const data = await response.json();
  const rawVoices = Array.isArray(data?.voices) ? data.voices : [];

  return rawVoices.map((voice) => ({
    id: voice.voice_id,
    name: voice.name,
    language: voice.labels?.language || 'Multilingual',
    accent: voice.labels?.accent || '',
    gender: voice.labels?.gender || '',
    category: voice.category || 'premade',
    provider: 'elevenlabs',
  }));
}

/**
 * Synthesizes MP3 speech audio via ElevenLabs POST /v1/text-to-speech/:voice_id.
 */
export async function synthesize({ text, voice, rate = 1 }, env) {
  if (!isConfigured(env)) {
    throw new AppError(
      'ELEVENLABS_API_KEY is missing in environment variables.',
      503,
      'TTS_PROVIDER_NOT_CONFIGURED'
    );
  }

  // Clamp speaking speed to ElevenLabs' supported 0.7 - 1.2 range when adjusted
  const clampedSpeed = Math.min(1.2, Math.max(0.7, Number(rate) || 1));

  let response;
  try {
    response = await fetch(
      `${ELEVENLABS_BASE_URL}/text-to-speech/${encodeURIComponent(voice)}`,
      {
        method: 'POST',
        headers: {
          'xi-api-key': env.elevenLabsApiKey,
          'Content-Type': 'application/json',
          Accept: 'audio/mpeg',
        },
        body: JSON.stringify({
          text,
          model_id: env.elevenLabsModelId || 'eleven_multilingual_v2',
          voice_settings: {
            stability: 0.5,
            similarity_boost: 0.75,
            speed: clampedSpeed,
          },
        }),
        signal: AbortSignal.timeout(30000),
      }
    );
  } catch (error) {
    if (error?.name === 'TimeoutError') {
      throw new AppError(
        'ElevenLabs speech synthesis timed out. Try shorter text or retry.',
        504,
        'PROVIDER_TIMEOUT'
      );
    }
    throw new AppError(
      'Unable to reach ElevenLabs synthesis endpoint. Check network connectivity.',
      502,
      'PROVIDER_NETWORK_ERROR'
    );
  }

  if (!response.ok) {
    throw await parseElevenLabsError(
      response,
      'ElevenLabs failed to synthesize audio for the requested text.'
    );
  }

  const audioBuffer = Buffer.from(await response.arrayBuffer());

  return {
    audioBuffer,
    mimeType: 'audio/mpeg',
    fileExtension: 'mp3',
    provider: 'elevenlabs',
  };
}
