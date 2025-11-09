import { trpc } from './trpc';

/**
 * Custom i18next backend that loads translations from database via tRPC
 * This replaces the HTTP backend to load from database instead of static JSON files
 */
export class DatabaseBackend {
  type = 'backend';
  static type = 'backend';

  async read(language: string, namespace: string, callback: (err: any, data?: any) => void) {
    try {
      // Use tRPC to fetch translations from database
      const translations = await trpc.translationDb.getTranslations.query({
        languageCode: language,
      });

      if (translations) {
        callback(null, translations);
      } else {
        callback(new Error(`No translations found for language: ${language}`));
      }
    } catch (error) {
      callback(error);
    }
  }

  create(languages: string[], namespace: string, key: string, fallbackValue: string) {
    // This is called when a key is not found
    // In a real app, you might want to log this or auto-create the key
    console.warn(`Missing translation key: ${key} for languages: ${languages.join(', ')}`);
  }
}

export default DatabaseBackend;

