import { getDatabaseStatus } from '../config/db.js';
import { AppError } from '../middleware/errorHandler.js';
import { SpeechHistory } from '../models/SpeechHistory.js';
import { fetchProviderVoices, synthesizeSpeech } from '../services/ttsService.js';

/**
 * GET /api/voices
 * Returns voices from the configured external TTS provider.
 */
export async function getVoices(req, res, next) {
  try {
    const result = await fetchProviderVoices();
    return res.status(200).json({
      success: true,
      ...result,
    });
  } catch (error) {
    return next(error);
  }
}

/**
 * POST /api/tts
 * Validates input via middleware, invokes the configured TTS provider,
 * and returns base64 audio (JSON) or binary MP3 (?format=binary).
 */
export async function generateSpeech(req, res, next) {
  try {
    const payload = req.validatedTts;
    const result = await synthesizeSpeech(payload);
    const fileName = `tts-${result.provider}-${Date.now()}.${result.fileExtension}`;

    // Record history if MongoDB is connected
    if (getDatabaseStatus().connected) {
      await SpeechHistory.create({
        textPreview: payload.text.slice(0, 120),
        charCount: payload.text.length,
        language: payload.language,
        voice: payload.voice,
        provider: result.provider,
      }).catch((dbErr) => {
        console.warn('[DB] Failed to save speech history:', dbErr.message);
      });
    }

    if (req.query.format === 'binary') {
      res.setHeader('Content-Type', result.mimeType);
      res.setHeader('Content-Disposition', `attachment; filename="${fileName}"`);
      return res.status(200).send(result.audioBuffer);
    }

    return res.status(200).json({
      success: true,
      provider: result.provider,
      mimeType: result.mimeType,
      fileName,
      audioBase64: result.audioBuffer.toString('base64'),
    });
  } catch (error) {
    return next(error);
  }
}

/**
 * GET /api/tts/history
 * Returns recent speech generation history when MongoDB is connected.
 */
export async function getSpeechHistory(req, res, next) {
  try {
    if (!getDatabaseStatus().connected) {
      throw new AppError(
        'Speech history is unavailable because MongoDB is not connected.',
        503,
        'DATABASE_UNAVAILABLE'
      );
    }

    const items = await SpeechHistory.find()
      .sort({ createdAt: -1 })
      .limit(20)
      .lean();

    return res.status(200).json({
      success: true,
      history: items,
    });
  } catch (error) {
    return next(error);
  }
}
