import { protectedProcedure, adminProcedure, router } from "../_core/trpc";
import { z } from "zod";
import { getDb } from "../db";
import { apiSettings } from "../../drizzle/schema";
import { eq } from "drizzle-orm";

export const apiSettingsRouter = router({
  // Get API setting by provider
  getByProvider: adminProcedure
    .input(z.object({ provider: z.string() }))
    .query(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new Error("Database not available");

      const result = await db
        .select()
        .from(apiSettings)
        .where(eq(apiSettings.apiProvider, input.provider))
        .limit(1);

      if (result.length === 0) return null;

      // Don't return the actual API key, just metadata
      const setting = result[0];
      return {
        id: setting.id,
        apiProvider: setting.apiProvider,
        isActive: setting.isActive,
        validationStatus: setting.validationStatus,
        lastValidated: setting.lastValidated,
        metadata: setting.metadata ? JSON.parse(setting.metadata) : null,
      };
    }),

  // Save or update API key
  saveApiKey: adminProcedure
    .input(
      z.object({
        provider: z.string(),
        apiKey: z.string().min(10),
        metadata: z.record(z.any()).optional(),
      })
    )
    .mutation(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new Error("Database not available");

      // Check if setting already exists
      const existing = await db
        .select()
        .from(apiSettings)
        .where(eq(apiSettings.apiProvider, input.provider))
        .limit(1);

      if (existing.length > 0) {
        // Update existing
        await db
          .update(apiSettings)
          .set({
            apiKey: input.apiKey,
            metadata: input.metadata ? JSON.stringify(input.metadata) : null,
            validationStatus: "unknown",
            lastValidated: null,
          })
          .where(eq(apiSettings.apiProvider, input.provider));
      } else {
        // Insert new
        await db.insert(apiSettings).values({
          apiProvider: input.provider,
          apiKey: input.apiKey,
          metadata: input.metadata ? JSON.stringify(input.metadata) : null,
          validationStatus: "unknown",
          isActive: true,
        });
      }

      return { success: true, message: "API key saved successfully" };
    }),

  // Validate API key
  validateApiKey: adminProcedure
    .input(z.object({ provider: z.string() }))
    .mutation(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new Error("Database not available");

      const result = await db
        .select()
        .from(apiSettings)
        .where(eq(apiSettings.apiProvider, input.provider))
        .limit(1);

      if (result.length === 0) {
        return { success: false, message: "API key not found" };
      }

      const setting = result[0];

      try {
        // Test the API key with a simple request
        if (input.provider === "google") {
          const response = await fetch(
            "https://translation.googleapis.com/language/translate/v2?key=" +
              setting.apiKey,
            {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                q: "test",
                target: "es",
              }),
            }
          );

          if (response.ok) {
            // Update validation status
            await db
              .update(apiSettings)
              .set({
                validationStatus: "valid",
                lastValidated: new Date(),
              })
              .where(eq(apiSettings.id, setting.id));

            return {
              success: true,
              message: "Google Translate API key is valid",
              validationStatus: "valid",
            };
          } else {
            await db
              .update(apiSettings)
              .set({
                validationStatus: "invalid",
                lastValidated: new Date(),
              })
              .where(eq(apiSettings.id, setting.id));

            return {
              success: false,
              message: "Google Translate API key is invalid",
              validationStatus: "invalid",
            };
          }
        }

        return { success: false, message: "Unknown provider" };
      } catch (error) {
        await db
          .update(apiSettings)
          .set({
            validationStatus: "invalid",
            lastValidated: new Date(),
          })
          .where(eq(apiSettings.id, setting.id));

        return {
          success: false,
          message: "Failed to validate API key: " + (error as Error).message,
          validationStatus: "invalid",
        };
      }
    }),

  // Toggle API key active status
  toggleActive: adminProcedure
    .input(z.object({ provider: z.string(), isActive: z.boolean() }))
    .mutation(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new Error("Database not available");

      await db
        .update(apiSettings)
        .set({ isActive: input.isActive })
        .where(eq(apiSettings.apiProvider, input.provider));

      return { success: true };
    }),

  // Delete API key
  deleteApiKey: adminProcedure
    .input(z.object({ provider: z.string() }))
    .mutation(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new Error("Database not available");

      await db
        .delete(apiSettings)
        .where(eq(apiSettings.apiProvider, input.provider));

      return { success: true, message: "API key deleted" };
    }),
});

