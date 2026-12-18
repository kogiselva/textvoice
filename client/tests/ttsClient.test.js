import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { extractApiErrorMessage } from '../src/services/apiClient.js';
import {
  MAX_TEXT_LENGTH,
  getTextMetrics,
  validateTtsText,
} from '../src/utils/textMetrics.js';
import {
  deriveLanguagesFromVoices,
  filterVoicesByLanguage,
  formatLanguageLabel,
  normalizeLangTag,
} from '../src/utils/voiceUtils.js';

describe('Text Metrics and Validation', () => {
  it('handles empty text and whitespace-only text accurately', () => {
    const empty = getTextMetrics('');
    assert.equal(empty.charCount, 0);
    assert.equal(empty.wordCount, 0);
    assert.equal(empty.remainingChars, MAX_TEXT_LENGTH);
    assert.equal(empty.isEmpty, true);
    assert.equal(empty.isOnlyWhitespace, false);

    const spaces = getTextMetrics('   \n\t ');
    assert.equal(spaces.charCount, 6);
    assert.equal(spaces.wordCount, 0);
    assert.equal(spaces.isEmpty, true);
    assert.equal(spaces.isOnlyWhitespace, true);

    assert.equal(validateTtsText('').valid, false);
    assert.equal(validateTtsText('   ').valid, false);
  });

  it('computes accurate counts for normal and 5000-character long text', () => {
    const sample = 'Hello   world\nfrom  TTS';
    const metrics = getTextMetrics(sample);
    assert.equal(metrics.wordCount, 4);
    assert.equal(metrics.charCount, sample.length);
    assert.equal(metrics.isEmpty, false);

    const exactMax = 'x'.repeat(MAX_TEXT_LENGTH);
    assert.equal(validateTtsText(exactMax).valid, true);
    assert.equal(getTextMetrics(exactMax).remainingChars, 0);
    assert.equal(getTextMetrics(exactMax).usagePercent, 100);

    const tooLong = 'x'.repeat(MAX_TEXT_LENGTH + 1);
    const overResult = validateTtsText(tooLong);
    assert.equal(overResult.valid, false);
    assert.equal(overResult.title, 'Character Limit Exceeded');
  });
});

describe('Language and Voice Filtering', () => {
  const sampleVoices = [
    { name: 'Samantha', lang: 'en-US', voiceURI: 'samantha', default: true },
    { name: 'Alex', lang: 'en_US', voiceURI: 'alex', default: false },
    { name: 'Daniel', lang: 'en-GB', voiceURI: 'daniel', default: false },
    { name: 'Valluvar', lang: 'ta-IN', voiceURI: 'ta-in', default: false },
    { name: 'Lekha', lang: 'hi-IN', voiceURI: 'hi-in', default: false },
    { name: 'Dhwani', lang: 'gu-IN', voiceURI: 'gu-in', default: false },
    { name: 'Aarohi', lang: 'mr-IN', voiceURI: 'mr-in', default: false },
    { name: 'Monica', lang: 'es-ES', voiceURI: 'es-es', default: false },
    { name: 'Thomas', lang: 'fr-FR', voiceURI: 'fr-fr', default: false },
    { name: 'Anna', lang: 'de-DE', voiceURI: 'de-de', default: false },
  ];

  it('normalizes language tags and formats human-readable labels', () => {
    assert.equal(normalizeLangTag('en_US'), 'en-US');
    assert.equal(formatLanguageLabel('en_US'), 'English (US)');
    assert.equal(formatLanguageLabel('ta-IN'), 'Tamil (India)');
    assert.equal(formatLanguageLabel('hi-IN'), 'Hindi (India)');
  });

  it('derives only supported languages and filters voices strictly by language', () => {
    const languages = deriveLanguagesFromVoices(sampleVoices);
    assert.equal(languages.length, 9);

    const enUsEntry = languages.find((l) => l.code === 'en-US');
    assert.equal(enUsEntry.count, 2);

    const usVoices = filterVoicesByLanguage(sampleVoices, 'en-US');
    assert.equal(usVoices.length, 2);
    assert.deepEqual(
      usVoices.map((v) => v.name),
      ['Samantha', 'Alex']
    );

    const tamilVoices = filterVoicesByLanguage(sampleVoices, 'ta-IN');
    assert.equal(tamilVoices.length, 1);
    assert.equal(tamilVoices[0].name, 'Valluvar');

    assert.deepEqual(filterVoicesByLanguage(sampleVoices, 'ja-JP'), []);
  });
});

describe('API Error Extraction', () => {
  it('handles backend error payloads, timeouts, and network failures cleanly', () => {
    const backendError = {
      response: { data: { message: 'Text cannot exceed 5000 characters.' } },
    };
    assert.equal(
      extractApiErrorMessage(backendError),
      'Text cannot exceed 5000 characters.'
    );

    const timeoutError = { code: 'ECONNABORTED' };
    assert.match(extractApiErrorMessage(timeoutError), /timed out/i);

    const networkError = { request: {}, response: undefined };
    assert.match(extractApiErrorMessage(networkError), /cannot reach the backend/i);
  });
});
