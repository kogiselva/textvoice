import assert from 'node:assert/strict';
import { after, afterEach, before, describe, it } from 'node:test';
import { env } from '../config/env.js';
import app from '../server.js';
import {
  fetchVoices as fetchElevenLabsVoices,
  synthesize as synthesizeElevenLabs,
} from '../services/providers/elevenLabsProvider.js';

let server;
let baseUrl;

const originalFetch = globalThis.fetch;
const originalEnvSnapshot = {
  ttsProvider: env.ttsProvider,
  elevenLabsApiKey: env.elevenLabsApiKey,
  elevenLabsModelId: env.elevenLabsModelId,
};

before(async () => {
  await new Promise((resolve) => {
    server = app.listen(0, '127.0.0.1', () => {
      const { port } = server.address();
      baseUrl = `http://127.0.0.1:${port}`;
      resolve();
    });
  });
});

after(async () => {
  await new Promise((resolve) => server.close(resolve));
});

afterEach(() => {
  globalThis.fetch = originalFetch;
  env.ttsProvider = originalEnvSnapshot.ttsProvider;
  env.elevenLabsApiKey = originalEnvSnapshot.elevenLabsApiKey;
  env.elevenLabsModelId = originalEnvSnapshot.elevenLabsModelId;
});

describe('Express TTS API Endpoints', () => {
  it('GET /api/health returns 200 with server and provider status', async () => {
    const res = await originalFetch(`${baseUrl}/api/health`);
    const body = await res.json();

    assert.equal(res.status, 200);
    assert.equal(body.success, true);
    assert.equal(body.status, 'ok');
    assert.equal(body.service, 'text-to-speech-api');
    assert.ok(Array.isArray(body.ttsProvider.supportedProviders));
  });

  it('POST /api/tts rejects empty and whitespace-only text with 400', async () => {
    for (const badText of ['', '   \n\t  ']) {
      const res = await originalFetch(`${baseUrl}/api/tts`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: badText, language: 'en-US', voice: 'v1' }),
      });
      const body = await res.json();

      assert.equal(res.status, 400);
      assert.equal(body.success, false);
      assert.equal(body.code, 'VALIDATION_TEXT_REQUIRED');
    }
  });

  it('POST /api/tts rejects text longer than 5000 characters with 400', async () => {
    const longText = 'a'.repeat(5001);
    const res = await originalFetch(`${baseUrl}/api/tts`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text: longText, language: 'en-US', voice: 'v1' }),
    });
    const body = await res.json();

    assert.equal(res.status, 400);
    assert.equal(body.code, 'VALIDATION_TEXT_TOO_LONG');
  });

  it('POST /api/tts rejects missing language, missing voice, and out-of-range speed/pitch', async () => {
    const invalidCases = [
      { body: { text: 'Hello', language: '', voice: 'v1' }, code: 'VALIDATION_LANGUAGE_REQUIRED' },
      { body: { text: 'Hello', language: 'en-US', voice: '' }, code: 'VALIDATION_VOICE_REQUIRED' },
      { body: { text: 'Hello', language: 'en-US', voice: 'v1', rate: 0.2 }, code: 'VALIDATION_INVALID_RATE' },
      { body: { text: 'Hello', language: 'en-US', voice: 'v1', pitch: 2.5 }, code: 'VALIDATION_INVALID_PITCH' },
    ];

    for (const testCase of invalidCases) {
      const res = await originalFetch(`${baseUrl}/api/tts`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(testCase.body),
      });
      const body = await res.json();

      assert.equal(res.status, 400);
      assert.equal(body.code, testCase.code);
    }
  });

  it('POST /api/tts rejects malformed JSON with 400 INVALID_JSON', async () => {
    const res = await originalFetch(`${baseUrl}/api/tts`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: '{"text": "broken json"',
    });
    const body = await res.json();

    assert.equal(res.status, 400);
    assert.equal(body.code, 'INVALID_JSON');
  });

  it('GET /api/voices and POST /api/tts return 503 when no provider is configured', async () => {
    env.ttsProvider = 'none';

    const voicesRes = await originalFetch(`${baseUrl}/api/voices`);
    const voicesBody = await voicesRes.json();
    assert.equal(voicesRes.status, 503);
    assert.equal(voicesBody.code, 'TTS_PROVIDER_NOT_CONFIGURED');

    const ttsRes = await originalFetch(`${baseUrl}/api/tts`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text: 'Hello world', language: 'en-US', voice: 'v1' }),
    });
    const ttsBody = await ttsRes.json();
    assert.equal(ttsRes.status, 503);
    assert.equal(ttsBody.code, 'TTS_PROVIDER_NOT_CONFIGURED');
  });

  it('returns 404 for unknown routes and 403 for disallowed CORS origins', async () => {
    const notFoundRes = await originalFetch(`${baseUrl}/api/does-not-exist`);
    const notFoundBody = await notFoundRes.json();
    assert.equal(notFoundRes.status, 404);
    assert.equal(notFoundBody.code, 'ROUTE_NOT_FOUND');

    const corsRes = await originalFetch(`${baseUrl}/api/health`, {
      headers: { Origin: 'https://evil.example.com' },
    });
    const corsBody = await corsRes.json();
    assert.equal(corsRes.status, 403);
    assert.equal(corsBody.code, 'CORS_FORBIDDEN');
  });

  it('POST /api/tts returns base64 JSON and binary MP3 when ElevenLabs responds cleanly', async () => {
    env.ttsProvider = 'elevenlabs';
    env.elevenLabsApiKey = 'test-key';

    const fakeMp3Bytes = new Uint8Array([0x49, 0x44, 0x33, 0x03]);
    globalThis.fetch = async (url, options) => {
      if (typeof url === 'string' && url.startsWith(baseUrl)) {
        return originalFetch(url, options);
      }
      return new Response(fakeMp3Bytes, {
        status: 200,
        headers: { 'Content-Type': 'audio/mpeg' },
      });
    };

    const jsonRes = await originalFetch(`${baseUrl}/api/tts`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text: 'Hello ElevenLabs', language: 'en-US', voice: 'voice-123' }),
    });
    const jsonBody = await jsonRes.json();

    assert.equal(jsonRes.status, 200);
    assert.equal(jsonBody.success, true);
    assert.equal(jsonBody.provider, 'elevenlabs');
    assert.equal(jsonBody.mimeType, 'audio/mpeg');
    assert.equal(
      Buffer.from(jsonBody.audioBase64, 'base64').toString('hex'),
      Buffer.from(fakeMp3Bytes).toString('hex')
    );

    const binRes = await originalFetch(`${baseUrl}/api/tts?format=binary`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text: 'Hello Binary', language: 'en-US', voice: 'voice-123' }),
    });
    const binBuf = Buffer.from(await binRes.arrayBuffer());
    assert.equal(binRes.status, 200);
    assert.equal(binRes.headers.get('content-type'), 'audio/mpeg');
    assert.equal(binBuf.toString('hex'), Buffer.from(fakeMp3Bytes).toString('hex'));
  });
});

describe('ElevenLabs Provider Adapter Error Handling', () => {
  it('normalizes fetched voices and handles auth, rate limit, and network errors', async () => {
    const testEnv = { elevenLabsApiKey: 'test-key', elevenLabsModelId: 'eleven_multilingual_v2' };

    globalThis.fetch = async () =>
      new Response(
        JSON.stringify({
          voices: [
            {
              voice_id: 'v-rachel',
              name: 'Rachel',
              category: 'premade',
              labels: { language: 'English', accent: 'American', gender: 'female' },
            },
          ],
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } }
      );

    const voices = await fetchElevenLabsVoices(testEnv);
    assert.equal(voices.length, 1);
    assert.deepEqual(voices[0], {
      id: 'v-rachel',
      name: 'Rachel',
      language: 'English',
      accent: 'American',
      gender: 'female',
      category: 'premade',
      provider: 'elevenlabs',
    });

    globalThis.fetch = async () =>
      new Response(JSON.stringify({ detail: 'Invalid API key' }), {
        status: 401,
        headers: { 'Content-Type': 'application/json' },
      });

    await assert.rejects(
      () => synthesizeElevenLabs({ text: 'Hi', voice: 'v-rachel', rate: 1 }, testEnv),
      (err) => err.statusCode === 401 && err.code === 'PROVIDER_AUTH_ERROR'
    );

    globalThis.fetch = async () => new Response('Too many requests', { status: 429 });
    await assert.rejects(
      () => fetchElevenLabsVoices(testEnv),
      (err) => err.statusCode === 429 && err.code === 'PROVIDER_RATE_LIMITED'
    );

    globalThis.fetch = async () => {
      throw new TypeError('fetch failed');
    };
    await assert.rejects(
      () => synthesizeElevenLabs({ text: 'Hi', voice: 'v-rachel', rate: 1 }, testEnv),
      (err) => err.statusCode === 502 && err.code === 'PROVIDER_NETWORK_ERROR'
    );
  });
});
