import { AppError } from './errorHandler.js';

const MAX_TEXT_LENGTH = 5000;

/**
 * Validates incoming POST /api/tts payloads before reaching the controller.
 */
export function validateTtsRequest(req, res, next) {
  const { text, language, voice, rate = 1, pitch = 1 } = req.body || {};

  if (typeof text !== 'string' || text.trim().length === 0) {
    return next(
      new AppError(
        'Text is required and must be a non-empty string.',
        400,
        'VALIDATION_TEXT_REQUIRED'
      )
    );
  }

  if (text.length > MAX_TEXT_LENGTH) {
    return next(
      new AppError(
        `Text cannot exceed ${MAX_TEXT_LENGTH} characters.`,
        400,
        'VALIDATION_TEXT_TOO_LONG'
      )
    );
  }

  if (typeof language !== 'string' || language.trim().length === 0) {
    return next(
      new AppError(
        'Language is required.',
        400,
        'VALIDATION_LANGUAGE_REQUIRED'
      )
    );
  }

  if (typeof voice !== 'string' || voice.trim().length === 0) {
    return next(
      new AppError(
        'Voice is required.',
        400,
        'VALIDATION_VOICE_REQUIRED'
      )
    );
  }

  const parsedRate = Number(rate);
  if (Number.isNaN(parsedRate) || parsedRate < 0.5 || parsedRate > 2.0) {
    return next(
      new AppError(
        'Speaking speed (rate) must be between 0.5 and 2.0.',
        400,
        'VALIDATION_INVALID_RATE'
      )
    );
  }

  const parsedPitch = Number(pitch);
  if (Number.isNaN(parsedPitch) || parsedPitch < 0 || parsedPitch > 2.0) {
    return next(
      new AppError(
        'Pitch must be between 0.0 and 2.0.',
        400,
        'VALIDATION_INVALID_PITCH'
      )
    );
  }

  req.validatedTts = {
    text: text.trim(),
    language: language.trim(),
    voice: voice.trim(),
    rate: parsedRate,
    pitch: parsedPitch,
  };

  return next();
}
