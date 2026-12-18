import mongoose from 'mongoose';
import { env } from './env.js';

const READY_STATES = {
  0: 'disconnected',
  1: 'connected',
  2: 'connecting',
  3: 'disconnecting',
};

/**
 * Connects to MongoDB if MONGODB_URI is configured.
 * Failures are logged without crashing the server so core TTS APIs remain available.
 */
export async function connectDatabase() {
  if (!env.mongoUri) {
    console.info('[DB] MONGODB_URI not set. Skipping database connection.');
    return false;
  }

  try {
    await mongoose.connect(env.mongoUri, {
      serverSelectionTimeoutMS: 5000,
    });
    console.info('[DB] Connected to MongoDB.');
    return true;
  } catch (error) {
    console.warn(`[DB] MongoDB unavailable (${error.message}). Continuing without database.`);
    return false;
  }
}

/**
 * Returns the current MongoDB configuration and connection status.
 */
export function getDatabaseStatus() {
  const readyState = mongoose.connection.readyState;

  return {
    configured: Boolean(env.mongoUri),
    connected: readyState === 1,
    state: READY_STATES[readyState] || 'unknown',
  };
}
