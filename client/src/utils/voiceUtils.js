const PREFERRED_LABELS = {
  'en-US': 'English (US)',
  'en-GB': 'English (UK)',
  'ta-IN': 'Tamil (India)',
  'hi-IN': 'Hindi (India)',
  'gu-IN': 'Gujarati (India)',
  'mr-IN': 'Marathi (India)',
  'es-ES': 'Spanish (Spain)',
  'es-US': 'Spanish (US)',
  'fr-FR': 'French (France)',
  'de-DE': 'German (Germany)',
};

/**
 * Normalizes language tags (e.g. "en_US" -> "en-US") for consistent grouping.
 */
export function normalizeLangTag(lang = '') {
  return String(lang).replace(/_/g, '-').trim();
}

/**
 * Formats a BCP-47 language tag into a human-readable label using Intl.DisplayNames
 * with clean fallbacks for common locales.
 */
export function formatLanguageLabel(rawCode) {
  const code = normalizeLangTag(rawCode);
  if (!code) return 'Unknown Language';
  if (PREFERRED_LABELS[code]) return PREFERRED_LABELS[code];

  try {
    const [langPart, regionPart] = code.split('-');
    const langDisplay = new Intl.DisplayNames(['en'], { type: 'language' });
    const langName = langDisplay.of(langPart) || code;

    if (regionPart && regionPart.length === 2) {
      const regionDisplay = new Intl.DisplayNames(['en'], { type: 'region' });
      const regionName = regionDisplay.of(regionPart.toUpperCase());
      if (regionName) {
        return `${langName} (${regionName})`;
      }
    }

    return `${langName} (${code})`;
  } catch {
    return code;
  }
}

/**
 * Derives sorted language options solely from supported browser voices.
 */
export function deriveLanguagesFromVoices(voices = []) {
  const langMap = new Map();

  for (const voice of voices) {
    const code = normalizeLangTag(voice?.lang);
    if (!code) continue;

    if (!langMap.has(code)) {
      langMap.set(code, {
        code,
        label: formatLanguageLabel(code),
        count: 1,
      });
    } else {
      langMap.get(code).count += 1;
    }
  }

  return Array.from(langMap.values()).sort((a, b) => a.label.localeCompare(b.label));
}

/**
 * Filters browser voices strictly to those matching the selected language tag.
 */
export function filterVoicesByLanguage(voices = [], selectedLanguage = '') {
  const normalizedTarget = normalizeLangTag(selectedLanguage);
  if (!normalizedTarget) return [];
  return voices.filter((voice) => normalizeLangTag(voice?.lang) === normalizedTarget);
}
