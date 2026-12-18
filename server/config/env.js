import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load root .env first, then allow local server/.env overrides if present
dotenv.config({ path: path.resolve(__dirname, '../../.env'), quiet: true });
dotenv.config({ quiet: true });

const rawOrigins = process.env.CLIENT_ORIGIN || 'http://localhost:5173';

export const env = {
  port: Number(process.env.PORT) || 5000,
  nodeEnv: process.env.NODE_ENV || 'development',
  clientOrigins: rawOrigins
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean),
  ttsProvider: (process.env.TTS_PROVIDER || 'none').toLowerCase().trim(),
  elevenLabsApiKey: (process.env.ELEVENLABS_API_KEY || '').trim(),
  elevenLabsModelId: (process.env.ELEVENLABS_MODEL_ID || 'eleven_multilingual_v2').trim(),
  googleTtsApiKey: (process.env.GOOGLE_TTS_API_KEY || '').trim(),
  azureSpeechKey: (process.env.AZURE_SPEECH_KEY || '').trim(),
  azureSpeechRegion: (process.env.AZURE_SPEECH_REGION || '').trim(),
  mongoUri: (process.env.MONGODB_URI || '').trim(),
};
