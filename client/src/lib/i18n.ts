import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import LanguageDetector from 'i18next-browser-languagedetector';
import HttpBackend from 'i18next-http-backend';

// Language configuration
export const LANGUAGES = {
  en: { name: 'English', nativeName: 'English', dir: 'ltr' },
  ar: { name: 'Arabic', nativeName: 'العربية', dir: 'rtl' },
  sq: { name: 'Albanian', nativeName: 'Shqip', dir: 'ltr' },
  de: { name: 'German', nativeName: 'Deutsch', dir: 'ltr' },
};

export type LanguageCode = keyof typeof LANGUAGES;

const defaultLanguage: LanguageCode = 'en';

/**
 * Custom backend that tries database first, falls back to JSON files
 */
class HybridBackend {
  type = 'backend';
  static type = 'backend';

  async read(language: string, namespace: string, callback: (err: any, data?: any) => void) {
    try {
      // Try to load from database via fetch to tRPC endpoint
      const response = await fetch('/api/trpc/translationDb.getTranslations?input=' + 
        encodeURIComponent(JSON.stringify({ languageCode: language })), {
        method: 'GET',
        headers: { 'Content-Type': 'application/json' },
      });

      if (response.ok) {
        const data = await response.json();
        if (data.result?.data) {
          callback(null, data.result.data);
          return;
        }
      }
    } catch (error) {
      console.warn('Failed to load translations from database, falling back to JSON:', error);
    }

    // Fallback to static JSON files
    try {
      const response = await fetch(`/locales/${language}/${namespace}.json`);
      if (response.ok) {
        const data = await response.json();
        callback(null, data);
      } else {
        callback(new Error(`Failed to load ${language}/${namespace}.json`));
      }
    } catch (error) {
      callback(error);
    }
  }

  create(languages: string[], namespace: string, key: string, fallbackValue: string) {
    // Log missing keys for debugging
    console.warn(`Missing translation: ${key} for languages: ${languages.join(', ')}`);
  }
}

i18n
  .use(HybridBackend as any)
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    fallbackLng: defaultLanguage,
    debug: false,
    ns: ['translation'],
    defaultNS: 'translation',
    detection: {
      order: ['localStorage', 'navigator', 'htmlTag'],
      caches: ['localStorage'],
    },
    interpolation: {
      escapeValue: false,
    },
  });

export default i18n;

