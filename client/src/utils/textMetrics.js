export const MAX_TEXT_LENGTH = 5000;

/**
 * Computes character count, word count, and remaining capacity for a given text string.
 */
export function getTextMetrics(text = '', maxLength = MAX_TEXT_LENGTH) {
  const safeText = typeof text === 'string' ? text : '';
  const charCount = safeText.length;
  const trimmed = safeText.trim();
  const wordCount = trimmed === '' ? 0 : trimmed.split(/\s+/).length;
  const remainingChars = Math.max(0, maxLength - charCount);
  const usagePercent = Math.min(100, Math.round((charCount / maxLength) * 100));

  return {
    charCount,
    wordCount,
    remainingChars,
    usagePercent,
    isEmpty: trimmed.length === 0,
    isOnlyWhitespace: charCount > 0 && trimmed.length === 0,
  };
}

/**
 * Validates text input before triggering browser or cloud speech synthesis.
 */
export function validateTtsText(text = '', maxLength = MAX_TEXT_LENGTH) {
  if (typeof text !== 'string' || text.trim().length === 0) {
    return {
      valid: false,
      title: 'Text Required',
      message: 'Please enter some text before generating speech.',
    };
  }

  if (text.length > maxLength) {
    return {
      valid: false,
      title: 'Character Limit Exceeded',
      message: `Text cannot exceed ${maxLength.toLocaleString()} characters.`,
    };
  }

  return {
    valid: true,
    trimmedText: text.trim(),
  };
}
