import { getDatabaseStatus } from '../config/db.js';
import { getProviderStatus } from '../services/ttsService.js';

/**
 * GET /api/health
 * Reports backend availability, uptime, TTS provider status, and optional DB status.
 */
export function getHealth(req, res) {
  res.status(200).json({
    success: true,
    status: 'ok',
    service: 'text-to-speech-api',
    uptimeSeconds: Math.round(process.uptime()),
    timestamp: new Date().toISOString(),
    ttsProvider: getProviderStatus(),
    database: getDatabaseStatus(),
  });
}
