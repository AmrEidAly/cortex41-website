import { z } from "zod";
import { getDb } from "../db";
import { translations, supportedLanguages, translationStats, InsertTranslation, InsertSupportedLanguage } from "../../drizzle/schema";
import { eq, and } from "drizzle-orm";
import { translationService } from "../services/translationService";
import { router, publicProcedure, protectedProcedure, adminProcedure } from "../_core/trpc";
import { TRPCError } from "@trpc/server";

const SITE_ID = "cortex41"; // Default site ID for now

/**
 * Database-backed translation system
 * All translations are stored in the database, supporting unlimited languages
 */
export const translationDbRouter = router({
  // ============ LANGUAGE MANAGEMENT ============

  /**
   * Get all supported languages for the site
   */
  getSupportedLanguages: publicProcedure.query(async () => {
    const db = await getDb();
    if (!db) throw new Error("Database not available");

    const langs = await db
      .select()
      .from(supportedLanguages)
      .where(eq(supportedLanguages.siteId, SITE_ID))
      .orderBy(supportedLanguages.sortOrder);

    return langs;
  }),

  /**
   * Admin: Add a new supported language
   */
  addLanguage: adminProcedure
    .input(
      z.object({
        languageCode: z.string().min(2).max(10),
        languageName: z.string(),
        nativeName: z.string(),
        isDefault: z.boolean().default(false),
        isRTL: z.boolean().default(false),
        sortOrder: z.number().default(0),
      })
    )
    .mutation(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new Error("Database not available");

      // If this is the default language, unset other defaults
      if (input.isDefault) {
        await db
          .update(supportedLanguages)
          .set({ isDefault: false })
          .where(eq(supportedLanguages.siteId, SITE_ID));
      }

      const lang: InsertSupportedLanguage = {
        siteId: SITE_ID,
        languageCode: input.languageCode,
        languageName: input.languageName,
        nativeName: input.nativeName,
        isDefault: input.isDefault,
        isRTL: input.isRTL,
        isActive: true,
        sortOrder: input.sortOrder,
      };

      await db.insert(supportedLanguages).values(lang);

      // Initialize translation stats for this language
      await db.insert(translationStats).values({
        siteId: SITE_ID,
        languageCode: input.languageCode,
        totalKeys: 0,
        translatedKeys: 0,
        approvedKeys: 0,
        autoTranslatedKeys: 0,
        completionPercentage: 0,
      });

      return { success: true, language: input.languageCode };
    }),

  /**
   * Admin: Update language settings
   */
  updateLanguage: adminProcedure
    .input(
      z.object({
        languageCode: z.string(),
        isActive: z.boolean().optional(),
        isDefault: z.boolean().optional(),
        sortOrder: z.number().optional(),
      })
    )
    .mutation(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new Error("Database not available");

      const updates: any = {};
      if (input.isActive !== undefined) updates.isActive = input.isActive;
      if (input.sortOrder !== undefined) updates.sortOrder = input.sortOrder;

      if (input.isDefault) {
        await db
          .update(supportedLanguages)
          .set({ isDefault: false })
          .where(eq(supportedLanguages.siteId, SITE_ID));
        updates.isDefault = true;
      }

      await db
        .update(supportedLanguages)
        .set(updates)
        .where(
          and(
            eq(supportedLanguages.siteId, SITE_ID),
            eq(supportedLanguages.languageCode, input.languageCode)
          )
        );

      return { success: true };
    }),

  // ============ TRANSLATION MANAGEMENT ============

  /**
   * Get all translations for a specific language
   */
  getTranslations: publicProcedure
    .input(z.object({ languageCode: z.string() }))
    .query(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new Error("Database not available");

      const trans = await db
        .select()
        .from(translations)
        .where(
          and(
            eq(translations.siteId, SITE_ID),
            eq(translations.languageCode, input.languageCode)
          )
        );

      // Convert flat list to nested object for easier frontend consumption
      const result: Record<string, any> = {};
      for (const t of trans) {
        const keys = t.contentKey.split(".");
        let current = result;
        for (let i = 0; i < keys.length - 1; i++) {
          if (!current[keys[i]]) current[keys[i]] = {};
          current = current[keys[i]];
        }
        current[keys[keys.length - 1]] = t.value;
      }

      return result;
    }),

  /**
   * Get a specific translation by key
   */
  getTranslation: publicProcedure
    .input(
      z.object({
        contentKey: z.string(),
        languageCode: z.string(),
      })
    )
    .query(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new Error("Database not available");

      const trans = await db
        .select()
        .from(translations)
        .where(
          and(
            eq(translations.siteId, SITE_ID),
            eq(translations.contentKey, input.contentKey),
            eq(translations.languageCode, input.languageCode)
          )
        )
        .limit(1);

      return trans[0] || null;
    }),

  /**
   * Admin: Create or update a translation
   */
  upsertTranslation: adminProcedure
    .input(
      z.object({
        contentKey: z.string(),
        languageCode: z.string(),
        value: z.string(),
        contentType: z.string().default("text"),
        originalValue: z.string().optional(),
        isApproved: z.boolean().default(false),
        context: z.string().optional(),
      })
    )
    .mutation(async ({ input, ctx }) => {
      const db = await getDb();
      if (!db) throw new Error("Database not available");

      // Check if translation exists
      const existing = await db
        .select()
        .from(translations)
        .where(
          and(
            eq(translations.siteId, SITE_ID),
            eq(translations.contentKey, input.contentKey),
            eq(translations.languageCode, input.languageCode)
          )
        )
        .limit(1);

      const trans: InsertTranslation = {
        siteId: SITE_ID,
        contentKey: input.contentKey,
        languageCode: input.languageCode,
        contentType: input.contentType,
        value: input.value,
        originalValue: input.originalValue,
        isAutoTranslated: false,
        isApproved: input.isApproved,
        approvedBy: input.isApproved ? ctx.user.id : undefined,
        approvedAt: input.isApproved ? new Date() : undefined,
        context: input.context,
      };

      if (existing.length > 0) {
        await db
          .update(translations)
          .set(trans)
          .where(
            and(
              eq(translations.siteId, SITE_ID),
              eq(translations.contentKey, input.contentKey),
              eq(translations.languageCode, input.languageCode)
            )
          );
      } else {
        await db.insert(translations).values(trans);
      }

      // Update stats
      await updateTranslationStats(SITE_ID, input.languageCode);

      return { success: true, contentKey: input.contentKey };
    }),

  /**
   * Admin: Bulk import translations from JSON
   */
  bulkImportTranslations: adminProcedure
    .input(
      z.object({
        languageCode: z.string(),
        data: z.record(z.any()),
        contentType: z.string().default("text"),
        overwrite: z.boolean().default(false),
      })
    )
    .mutation(async ({ input, ctx }) => {
      const db = await getDb();
      if (!db) throw new Error("Database not available");

      const flatData = flattenObject(input.data);
      let imported = 0;

      for (const [key, value] of Object.entries(flatData)) {
        if (typeof value !== "string") continue;

        const existing = await db
          .select()
          .from(translations)
          .where(
            and(
              eq(translations.siteId, SITE_ID),
              eq(translations.contentKey, key),
              eq(translations.languageCode, input.languageCode)
            )
          )
          .limit(1);

        if (existing.length > 0 && !input.overwrite) continue;

        const trans: InsertTranslation = {
          siteId: SITE_ID,
          contentKey: key,
          languageCode: input.languageCode,
          contentType: input.contentType,
          value: value as string,
          isAutoTranslated: false,
          isApproved: false,
        };

        if (existing.length > 0) {
          await db
            .update(translations)
            .set(trans)
            .where(
              and(
                eq(translations.siteId, SITE_ID),
                eq(translations.contentKey, key),
                eq(translations.languageCode, input.languageCode)
              )
            );
        } else {
          await db.insert(translations).values(trans);
        }

        imported++;
      }

      // Update stats
      await updateTranslationStats(SITE_ID, input.languageCode);

      return { success: true, imported };
    }),

  /**
   * Admin: Delete a translation
   */
  deleteTranslation: adminProcedure
    .input(
      z.object({
        contentKey: z.string(),
        languageCode: z.string(),
      })
    )
    .mutation(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new Error("Database not available");

      await db
        .delete(translations)
        .where(
          and(
            eq(translations.siteId, SITE_ID),
            eq(translations.contentKey, input.contentKey),
            eq(translations.languageCode, input.languageCode)
          )
        );

      await updateTranslationStats(SITE_ID, input.languageCode);

      return { success: true };
    }),

  // ============ TRANSLATION STATISTICS ============

  /**
   * Get translation statistics for all languages
   */
  getStatistics: adminProcedure.query(async () => {
    const db = await getDb();
    if (!db) throw new Error("Database not available");

    const stats = await db
      .select()
      .from(translationStats)
      .where(eq(translationStats.siteId, SITE_ID));

    return stats;
  }),

  /**
   * Get statistics for a specific language
   */
  getLanguageStatistics: adminProcedure
    .input(z.object({ languageCode: z.string() }))
    .query(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new Error("Database not available");

      const stat = await db
        .select()
        .from(translationStats)
        .where(
          and(
            eq(translationStats.siteId, SITE_ID),
            eq(translationStats.languageCode, input.languageCode)
          )
        )
        .limit(1);

      return stat[0] || null;
    }),

  // ============ GOOGLE TRANSLATE INTEGRATION ============

  /**
   * Admin: Auto-translate content using Google Translate API
   */
  autoTranslateLanguage: adminProcedure
    .input(
      z.object({
        sourceLanguageCode: z.string().default("en"),
        targetLanguageCode: z.string(),
        apiKey: z.string(),
      })
    )
    .mutation(async ({ input, ctx }) => {
      const db = await getDb();
      if (!db) throw new Error("Database not available");

      // Get all translations in source language
      const sourceTranslations = await db
        .select()
        .from(translations)
        .where(
          and(
            eq(translations.siteId, SITE_ID),
            eq(translations.languageCode, input.sourceLanguageCode)
          )
        );

      if (sourceTranslations.length === 0) {
        throw new Error(`No translations found for source language: ${input.sourceLanguageCode}`);
      }

      let translated = 0;
      const errors: string[] = [];

      for (const sourceTrans of sourceTranslations) {
        try {
          // Check if translation already exists
          const existing = await db
            .select()
            .from(translations)
            .where(
              and(
                eq(translations.siteId, SITE_ID),
                eq(translations.contentKey, sourceTrans.contentKey),
                eq(translations.languageCode, input.targetLanguageCode)
              )
            )
            .limit(1);

          // Skip if already translated and approved
          if (existing.length > 0 && existing[0].isApproved) {
            continue;
          }

          // Call Google Translate API
          const translatedText = await translateWithGoogle(
            sourceTrans.value,
            input.sourceLanguageCode,
            input.targetLanguageCode,
            input.apiKey
          );

          const trans: InsertTranslation = {
            siteId: SITE_ID,
            contentKey: sourceTrans.contentKey,
            languageCode: input.targetLanguageCode,
            contentType: sourceTrans.contentType,
            value: translatedText,
            originalValue: sourceTrans.value,
            isAutoTranslated: true,
            isApproved: false,
            context: sourceTrans.context,
          };

          if (existing.length > 0) {
            await db
              .update(translations)
              .set(trans)
              .where(
                and(
                  eq(translations.siteId, SITE_ID),
                  eq(translations.contentKey, sourceTrans.contentKey),
                  eq(translations.languageCode, input.targetLanguageCode)
                )
              );
          } else {
            await db.insert(translations).values(trans);
          }

          translated++;
        } catch (error) {
          const msg = error instanceof Error ? error.message : String(error);
          errors.push(`${sourceTrans.contentKey}: ${msg}`);
        }
      }

      // Update stats
      await updateTranslationStats(SITE_ID, input.targetLanguageCode);

      return {
        success: true,
        translated,
        total: sourceTranslations.length,
        errors: errors.length > 0 ? errors : undefined,
      };
    }),

  /**
   * Admin: Approve auto-translated content
   */
  approveTranslation: adminProcedure
    .input(
      z.object({
        contentKey: z.string(),
        languageCode: z.string(),
      })
    )
    .mutation(async ({ input, ctx }) => {
      const db = await getDb();
      if (!db) throw new Error("Database not available");

      await db
        .update(translations)
        .set({
          isApproved: true,
          approvedBy: ctx.user.id,
          approvedAt: new Date(),
        })
        .where(
          and(
            eq(translations.siteId, SITE_ID),
            eq(translations.contentKey, input.contentKey),
            eq(translations.languageCode, input.languageCode)
          )
        );

      await updateTranslationStats(SITE_ID, input.languageCode);

      return { success: true };
    }),

  /**
   * Admin: Reject auto-translated content
   */
  rejectTranslation: adminProcedure
    .input(
      z.object({
        contentKey: z.string(),
        languageCode: z.string(),
      })
    )
    .mutation(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new Error("Database not available");

      await db
        .delete(translations)
        .where(
          and(
            eq(translations.siteId, SITE_ID),
            eq(translations.contentKey, input.contentKey),
            eq(translations.languageCode, input.languageCode),
            eq(translations.isApproved, false)
          )
        );

      await updateTranslationStats(SITE_ID, input.languageCode);

      return { success: true };
    }),
});

// ============ HELPER FUNCTIONS ============

/**
 * Flatten nested object to dot-notation keys
 */
function flattenObject(obj: any, prefix = ""): Record<string, string> {
  const result: Record<string, string> = {};

  for (const [key, value] of Object.entries(obj)) {
    const newKey = prefix ? `${prefix}.${key}` : key;

    if (value === null || value === undefined) {
      continue;
    } else if (typeof value === "string") {
      result[newKey] = value;
    } else if (typeof value === "object" && !Array.isArray(value)) {
      Object.assign(result, flattenObject(value, newKey));
    }
  }

  return result;
}

/**
 * Call Google Translate API
 */
async function translateWithGoogle(
  text: string,
  sourceLanguage: string,
  targetLanguage: string,
  apiKey: string
): Promise<string> {
  const response = await fetch(
    `https://translation.googleapis.com/language/translate/v2?key=${apiKey}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        q: text,
        source_language: sourceLanguage,
        target_language: targetLanguage,
      }),
    }
  );

  if (!response.ok) {
    throw new Error(`Google Translate API error: ${response.statusText}`);
  }

  const data = await response.json();
  return data.data.translations[0].translatedText;
}

/**
 * Update translation statistics for a language
 */
async function updateTranslationStats(siteId: string, languageCode: string) {
  const db = await getDb();
  if (!db) return;

  const allTrans = await db
    .select()
    .from(translations)
    .where(
      and(
        eq(translations.siteId, siteId),
        eq(translations.languageCode, languageCode)
      )
    );

  const totalKeys = new Set(allTrans.map((t) => t.contentKey)).size;
  const translatedKeys = allTrans.length;
  const approvedKeys = allTrans.filter((t) => t.isApproved).length;
  const autoTranslatedKeys = allTrans.filter((t) => t.isAutoTranslated).length;
  const completionPercentage =
    totalKeys > 0 ? Math.round((approvedKeys / totalKeys) * 100) : 0;

  const existing = await db
    .select()
    .from(translationStats)
    .where(
      and(
        eq(translationStats.siteId, siteId),
        eq(translationStats.languageCode, languageCode)
      )
    )
    .limit(1);

  if (existing.length > 0) {
    await db
      .update(translationStats)
      .set({
        totalKeys,
        translatedKeys,
        approvedKeys,
        autoTranslatedKeys,
        completionPercentage,
      })
      .where(
        and(
          eq(translationStats.siteId, siteId),
          eq(translationStats.languageCode, languageCode)
        )
      );
  } else {
    await db.insert(translationStats).values({
      siteId,
      languageCode,
      totalKeys,
      translatedKeys,
      approvedKeys,
      autoTranslatedKeys,
      completionPercentage,
    });
  }
}

