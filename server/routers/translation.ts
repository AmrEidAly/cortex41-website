import { router, adminProcedure, publicProcedure } from "../_core/trpc";
import { z } from "zod";
import { translationService } from "../services/translationService";
import * as fs from 'fs';
import * as path from 'path';

export const translationRouter = router({
  // Get all available languages
  getLanguages: publicProcedure.query(() => {
    return translationService.getAvailableLanguages();
  }),

  // Get translation file for a specific language
  getTranslations: publicProcedure
    .input(z.object({ language: z.string() }))
    .query(({ input }) => {
      return translationService.loadTranslationFile(input.language);
    }),

  // Admin: Get Google API key status (without revealing the key)
  getApiKeyStatus: adminProcedure.query(() => {
    const apiKey = process.env.GOOGLE_TRANSLATE_API_KEY;
    return {
      configured: !!apiKey,
      keyLength: apiKey ? apiKey.length : 0,
      lastFour: apiKey ? apiKey.slice(-4) : '',
    };
  }),

  // Admin: Set Google API key
  setApiKey: adminProcedure
    .input(z.object({ apiKey: z.string() }))
    .mutation(({ input }) => {
      if (!input.apiKey || input.apiKey.trim().length === 0) {
        throw new Error('API key cannot be empty');
      }

      // In production, this should be stored securely in environment variables or a secure vault
      // For now, we'll update the environment variable
      process.env.GOOGLE_TRANSLATE_API_KEY = input.apiKey;

      return {
        success: true,
        message: 'API key updated successfully',
        keyLength: input.apiKey.length,
        lastFour: input.apiKey.slice(-4),
      };
    }),

  // Admin: Translate all languages
  translateAll: adminProcedure
    .input(z.object({ sourceLanguage: z.string().default('en') }))
    .mutation(async ({ input }) => {
      const apiKey = process.env.GOOGLE_TRANSLATE_API_KEY;

      if (!apiKey) {
        throw new Error('Google Translate API key not configured. Please set it in admin settings.');
      }

      const targetLanguages = ['ar', 'sq', 'de'];

      try {
        const results = await translationService.batchTranslate(
          input.sourceLanguage,
          targetLanguages,
          apiKey
        );

        // Save all translated files
        for (const [language, translations] of Object.entries(results)) {
          translationService.saveTranslationFile(language, translations);
        }

        return {
          success: true,
          message: `Successfully translated to ${targetLanguages.length} languages`,
          languages: targetLanguages,
          timestamp: new Date().toISOString(),
        };
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : 'Unknown error';
        throw new Error(`Translation failed: ${errorMessage}`);
      }
    }),

  // Admin: Translate specific language
  translateLanguage: adminProcedure
    .input(z.object({
      sourceLanguage: z.string().default('en'),
      targetLanguage: z.string(),
    }))
    .mutation(async ({ input }) => {
      const apiKey = process.env.GOOGLE_TRANSLATE_API_KEY;

      if (!apiKey) {
        throw new Error('Google Translate API key not configured. Please set it in admin settings.');
      }

      try {
        const translations = await translationService.translateLanguageFile(
          input.sourceLanguage,
          input.targetLanguage,
          apiKey
        );

        translationService.saveTranslationFile(input.targetLanguage, translations);

        return {
          success: true,
          message: `Successfully translated to ${input.targetLanguage}`,
          language: input.targetLanguage,
          timestamp: new Date().toISOString(),
        };
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : 'Unknown error';
        throw new Error(`Translation failed: ${errorMessage}`);
      }
    }),

  // Admin: Get translation statistics
  getStatistics: adminProcedure.query(() => {
    const languages = translationService.getAvailableLanguages();
    const stats: Record<string, any> = {};

    for (const [lang, langName] of Object.entries(languages)) {
      const translations = translationService.loadTranslationFile(lang);
      const flat = translationService.flattenTranslations(translations);

      stats[lang] = {
        name: langName,
        totalKeys: Object.keys(flat).length,
        filePath: translationService.getTranslationFilePath(lang),
      };
    }

    return stats;
  }),

  // Admin: Export translation as JSON
  exportTranslation: adminProcedure
    .input(z.object({ language: z.string() }))
    .query(({ input }) => {
      const translations = translationService.loadTranslationFile(input.language);
      return {
        language: input.language,
        data: translations,
        timestamp: new Date().toISOString(),
      };
    }),

  // Admin: Import translation from JSON
  importTranslation: adminProcedure
    .input(z.object({
      language: z.string(),
      data: z.record(z.any()),
    }))
    .mutation(({ input }) => {
      try {
        translationService.saveTranslationFile(input.language, input.data);

        return {
          success: true,
          message: `Successfully imported translation for ${input.language}`,
          language: input.language,
        };
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : 'Unknown error';
        throw new Error(`Import failed: ${errorMessage}`);
      }
    }),

  // Admin: Get translation keys for a specific section
  getTranslationKeys: adminProcedure
    .input(z.object({
      language: z.string(),
      section: z.string().optional(),
    }))
    .query(({ input }) => {
      const translations = translationService.loadTranslationFile(input.language);
      const flat = translationService.flattenTranslations(translations);

      if (input.section) {
        const sectionKeys = Object.entries(flat)
          .filter(([key]) => key.startsWith(input.section + '.'))
          .reduce((acc, [key, value]) => {
            acc[key] = value;
            return acc;
          }, {} as Record<string, string>);

        return sectionKeys;
      }

      return flat;
    }),

  // Admin: Update a specific translation key
  updateTranslationKey: adminProcedure
    .input(z.object({
      language: z.string(),
      key: z.string(),
      value: z.string(),
    }))
    .mutation(({ input }) => {
      const translations = translationService.loadTranslationFile(input.language);
      const flat = translationService.flattenTranslations(translations);

      flat[input.key] = input.value;

      const unflat = translationService.unflattenTranslations(flat);
      translationService.saveTranslationFile(input.language, unflat);

      return {
        success: true,
        message: `Updated translation key: ${input.key}`,
        language: input.language,
      };
    }),
});

