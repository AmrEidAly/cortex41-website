import * as fs from 'fs';
import * as path from 'path';

const LANGUAGES = {
  en: 'English',
  ar: 'Arabic',
  sq: 'Albanian',
  de: 'German',
};

const LANGUAGE_CODES = {
  en: 'en',
  ar: 'ar',
  sq: 'sq',
  de: 'de',
};

interface TranslationKey {
  [key: string]: string | TranslationKey;
}

/**
 * Flatten nested translation object into dot-notation keys
 * Example: { home: { title: "Hello" } } => { "home.title": "Hello" }
 */
function flattenTranslations(obj: TranslationKey, prefix = ''): Record<string, string> {
  const result: Record<string, string> = {};

  for (const [key, value] of Object.entries(obj)) {
    const newKey = prefix ? `${prefix}.${key}` : key;

    if (typeof value === 'string') {
      result[newKey] = value;
    } else if (typeof value === 'object' && value !== null) {
      Object.assign(result, flattenTranslations(value, newKey));
    }
  }

  return result;
}

/**
 * Unflatten dot-notation keys back into nested object
 * Example: { "home.title": "Hello" } => { home: { title: "Hello" } }
 */
function unflattenTranslations(flat: Record<string, string>): TranslationKey {
  const result: TranslationKey = {};

  for (const [key, value] of Object.entries(flat)) {
    const parts = key.split('.');
    let current: any = result;

    for (let i = 0; i < parts.length - 1; i++) {
      const part = parts[i];
      if (!current[part]) {
        current[part] = {};
      }
      current = current[part];
    }

    current[parts[parts.length - 1]] = value;
  }

  return result;
}

/**
 * Translate text using Google Translate API
 */
async function translateText(text: string, targetLanguage: string, apiKey: string): Promise<string> {
  if (!apiKey) {
    throw new Error('Google Translate API key not configured');
  }

  try {
    const response = await fetch('https://translation.googleapis.com/language/translate/v2', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        q: text,
        target: targetLanguage,
        key: apiKey,
      }),
    });

    if (!response.ok) {
      throw new Error(`Translation API error: ${response.statusText}`);
    }

    const data = await response.json();
    return data.data.translations[0].translatedText;
  } catch (error) {
    console.error('Translation error:', error);
    throw error;
  }
}

/**
 * Translate all keys in a translation object
 */
async function translateObject(
  obj: TranslationKey,
  targetLanguage: string,
  apiKey: string,
  prefix = ''
): Promise<TranslationKey> {
  const result: TranslationKey = {};

  for (const [key, value] of Object.entries(obj)) {
    const newKey = prefix ? `${prefix}.${key}` : key;

    if (typeof value === 'string') {
      try {
        result[key] = await translateText(value, targetLanguage, apiKey);
        // Add small delay to avoid rate limiting
        await new Promise(resolve => setTimeout(resolve, 100));
      } catch (error) {
        console.error(`Failed to translate "${newKey}":`, error);
        result[key] = value; // Fallback to original
      }
    } else if (typeof value === 'object' && value !== null) {
      result[key] = await translateObject(value, targetLanguage, apiKey, newKey);
    }
  }

  return result;
}

/**
 * Get path to translation file
 */
function getTranslationFilePath(language: string): string {
  return path.join(process.cwd(), 'client', 'public', 'locales', language, 'translation.json');
}

/**
 * Load translation file
 */
function loadTranslationFile(language: string): TranslationKey {
  const filePath = getTranslationFilePath(language);
  try {
    const content = fs.readFileSync(filePath, 'utf-8');
    return JSON.parse(content);
  } catch (error) {
    console.error(`Failed to load translation file for ${language}:`, error);
    return {};
  }
}

/**
 * Save translation file
 */
function saveTranslationFile(language: string, translations: TranslationKey): void {
  const filePath = getTranslationFilePath(language);
  const dir = path.dirname(filePath);

  // Ensure directory exists
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }

  fs.writeFileSync(filePath, JSON.stringify(translations, null, 2), 'utf-8');
}

/**
 * Translate entire language file
 */
async function translateLanguageFile(
  sourceLanguage: string,
  targetLanguage: string,
  apiKey: string
): Promise<TranslationKey> {
  const sourceTranslations = loadTranslationFile(sourceLanguage);

  if (Object.keys(sourceTranslations).length === 0) {
    throw new Error(`Source translation file for ${sourceLanguage} not found or empty`);
  }

  console.log(`Translating from ${sourceLanguage} to ${targetLanguage}...`);
  const translated = await translateObject(sourceTranslations, targetLanguage, apiKey);

  return translated;
}

/**
 * Batch translate to multiple languages
 */
async function batchTranslate(
  sourceLanguage: string,
  targetLanguages: string[],
  apiKey: string
): Promise<Record<string, TranslationKey>> {
  const results: Record<string, TranslationKey> = {};

  for (const targetLang of targetLanguages) {
    try {
      results[targetLang] = await translateLanguageFile(sourceLanguage, targetLang, apiKey);
    } catch (error) {
      console.error(`Failed to translate to ${targetLang}:`, error);
      results[targetLang] = {};
    }
  }

  return results;
}

/**
 * Get all available languages
 */
function getAvailableLanguages(): Record<string, string> {
  return LANGUAGES;
}

/**
 * Get language code for translation API
 */
function getLanguageCode(language: string): string {
  return LANGUAGE_CODES[language as keyof typeof LANGUAGE_CODES] || language;
}

export const translationService = {
  flattenTranslations,
  unflattenTranslations,
  translateText,
  translateObject,
  getTranslationFilePath,
  loadTranslationFile,
  saveTranslationFile,
  translateLanguageFile,
  batchTranslate,
  getAvailableLanguages,
  getLanguageCode,
};

