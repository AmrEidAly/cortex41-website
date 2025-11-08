/**
 * Language Analytics Tracking System
 * 
 * Tracks user language preferences, page visits, engagement metrics
 * and provides insights for content optimization
 */

import { drizzle } from "drizzle-orm/mysql2";
import { int, varchar, timestamp, text, mysqlTable, index } from "drizzle-orm/mysql-core";
import { eq, desc } from "drizzle-orm";

// Database schema for language analytics
export const languageAnalytics = mysqlTable("language_analytics", {
  id: int("id").autoincrement().primaryKey(),
  userId: varchar("userId", { length: 64 }),
  sessionId: varchar("sessionId", { length: 64 }).notNull(),
  language: varchar("language", { length: 10 }).notNull(), // en, ar, sq, de
  page: varchar("page", { length: 255 }).notNull(),
  referrer: varchar("referrer", { length: 255 }),
  timeSpent: int("timeSpent"), // in seconds
  scrollDepth: int("scrollDepth"), // percentage
  interactions: int("interactions"), // number of interactions on page
  conversionAction: varchar("conversionAction", { length: 100 }), // e.g., 'demo_booked', 'product_viewed'
  deviceType: varchar("deviceType", { length: 50 }), // mobile, tablet, desktop
  browser: varchar("browser", { length: 100 }),
  country: varchar("country", { length: 100 }),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
}, (table) => ({
  languageIdx: index("language_idx").on(table.language),
  pageIdx: index("page_idx").on(table.page),
  userIdIdx: index("userId_idx").on(table.userId),
  createdAtIdx: index("createdAt_idx").on(table.createdAt),
}));

export type LanguageAnalytics = typeof languageAnalytics.$inferSelect;
export type InsertLanguageAnalytics = typeof languageAnalytics.$inferInsert;

// Language preferences tracking
export const languagePreferences = mysqlTable("language_preferences", {
  id: int("id").autoincrement().primaryKey(),
  userId: varchar("userId", { length: 64 }).unique(),
  preferredLanguage: varchar("preferredLanguage", { length: 10 }).notNull(),
  secondaryLanguage: varchar("secondaryLanguage", { length: 10 }),
  lastUsedLanguage: varchar("lastUsedLanguage", { length: 10 }),
  languageSwitchCount: int("languageSwitchCount").default(0),
  visitCount: int("visitCount").default(1),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type LanguagePreferences = typeof languagePreferences.$inferSelect;
export type InsertLanguagePreferences = typeof languagePreferences.$inferInsert;

/**
 * Track a page view with language analytics
 */
export async function trackLanguagePageView(
  db: ReturnType<typeof drizzle>,
  data: InsertLanguageAnalytics
) {
  try {
    await db.insert(languageAnalytics).values({
      ...data,
      createdAt: new Date(),
    });
  } catch (error) {
    console.error("[Analytics] Failed to track page view:", error);
  }
}

/**
 * Track user language preference
 */
export async function trackLanguagePreference(
  db: ReturnType<typeof drizzle>,
  userId: string,
  language: string
) {
  try {
    const existing = await db
      .select()
      .from(languagePreferences)
      .where(eq(languagePreferences.userId, userId))
      .limit(1);

    if (existing.length > 0) {
      await db
        .update(languagePreferences)
        .set({
          lastUsedLanguage: language,
          languageSwitchCount: existing[0].languageSwitchCount + 1,
          visitCount: existing[0].visitCount + 1,
          updatedAt: new Date(),
        })
        .where(eq(languagePreferences.userId, userId));
    } else {
      await db.insert(languagePreferences).values({
        userId,
        preferredLanguage: language,
        lastUsedLanguage: language,
        visitCount: 1,
        languageSwitchCount: 0,
      });
    }
  } catch (error) {
    console.error("[Analytics] Failed to track language preference:", error);
  }
}

/**
 * Get language usage statistics
 */
export async function getLanguageStats(db: ReturnType<typeof drizzle>) {
  try {
    const stats = await db
      .select({
        language: languageAnalytics.language,
        pageViews: languageAnalytics.page,
        avgTimeSpent: languageAnalytics.timeSpent,
        conversionCount: languageAnalytics.conversionAction,
      })
      .from(languageAnalytics)
      .limit(1000);

    // Process statistics
    const languageStats: Record<string, any> = {};

    stats.forEach((stat) => {
      if (!languageStats[stat.language]) {
        languageStats[stat.language] = {
          language: stat.language,
          pageViews: 0,
          avgTimeSpent: 0,
          conversions: 0,
          pages: new Set(),
        };
      }

      languageStats[stat.language].pageViews++;
      languageStats[stat.language].pages.add(stat.pageViews);
      if (stat.conversionCount) {
        languageStats[stat.language].conversions++;
      }
    });

    return Object.values(languageStats);
  } catch (error) {
    console.error("[Analytics] Failed to get language stats:", error);
    return [];
  }
}

/**
 * Get top pages by language
 */
export async function getTopPagesByLanguage(
  db: ReturnType<typeof drizzle>,
  language: string,
  limit: number = 10
) {
  try {
    const topPages = await db
      .select({
        page: languageAnalytics.page,
        views: languageAnalytics.page,
        avgTimeSpent: languageAnalytics.timeSpent,
        conversions: languageAnalytics.conversionAction,
      })
      .from(languageAnalytics)
      .where(eq(languageAnalytics.language, language))
      .limit(limit);

    return topPages;
  } catch (error) {
    console.error("[Analytics] Failed to get top pages:", error);
    return [];
  }
}

/**
 * Get language preference distribution
 */
export async function getLanguageDistribution(db: ReturnType<typeof drizzle>) {
  try {
    const distribution = await db
      .select({
        language: languagePreferences.preferredLanguage,
        count: languagePreferences.userId,
      })
      .from(languagePreferences)
      .limit(1000);

    const languageCounts: Record<string, number> = {};

    distribution.forEach((item) => {
      if (item.language) {
        languageCounts[item.language] = (languageCounts[item.language] || 0) + 1;
      }
    });

    return languageCounts;
  } catch (error) {
    console.error("[Analytics] Failed to get language distribution:", error);
    return {};
  }
}

/**
 * Get conversion rates by language
 */
export async function getConversionRatesByLanguage(db: ReturnType<typeof drizzle>) {
  try {
    const allViews = await db
      .select()
      .from(languageAnalytics)
      .limit(10000);

    const languageMetrics: Record<string, any> = {};

    allViews.forEach((view) => {
      if (!languageMetrics[view.language]) {
        languageMetrics[view.language] = {
          language: view.language,
          totalViews: 0,
          conversions: 0,
          conversionRate: 0,
        };
      }

      languageMetrics[view.language].totalViews++;
      if (view.conversionAction) {
        languageMetrics[view.language].conversions++;
      }
    });

    // Calculate conversion rates
    Object.keys(languageMetrics).forEach((lang) => {
      const metrics = languageMetrics[lang];
      metrics.conversionRate =
        metrics.totalViews > 0
          ? ((metrics.conversions / metrics.totalViews) * 100).toFixed(2)
          : 0;
    });

    return Object.values(languageMetrics);
  } catch (error) {
    console.error("[Analytics] Failed to get conversion rates:", error);
    return [];
  }
}

/**
 * Get engagement metrics by language
 */
export async function getEngagementByLanguage(db: ReturnType<typeof drizzle>) {
  try {
    const engagementData = await db
      .select()
      .from(languageAnalytics)
      .limit(10000);

    const languageEngagement: Record<string, any> = {};

    engagementData.forEach((data) => {
      if (!languageEngagement[data.language]) {
        languageEngagement[data.language] = {
          language: data.language,
          avgTimeSpent: 0,
          avgScrollDepth: 0,
          avgInteractions: 0,
          count: 0,
        };
      }

      const metrics = languageEngagement[data.language];
      metrics.avgTimeSpent += data.timeSpent || 0;
      metrics.avgScrollDepth += data.scrollDepth || 0;
      metrics.avgInteractions += data.interactions || 0;
      metrics.count++;
    });

    // Calculate averages
    Object.keys(languageEngagement).forEach((lang) => {
      const metrics = languageEngagement[lang];
      metrics.avgTimeSpent = Math.round(metrics.avgTimeSpent / metrics.count);
      metrics.avgScrollDepth = Math.round(metrics.avgScrollDepth / metrics.count);
      metrics.avgInteractions = Math.round(metrics.avgInteractions / metrics.count);
      delete metrics.count;
    });

    return Object.values(languageEngagement);
  } catch (error) {
    console.error("[Analytics] Failed to get engagement metrics:", error);
    return [];
  }
}

/**
 * Get device type distribution by language
 */
export async function getDeviceDistributionByLanguage(db: ReturnType<typeof drizzle>) {
  try {
    const deviceData = await db
      .select()
      .from(languageAnalytics)
      .limit(10000);

    const distribution: Record<string, Record<string, number>> = {};

    deviceData.forEach((data) => {
      if (!distribution[data.language]) {
        distribution[data.language] = {};
      }

      const deviceType = data.deviceType || 'unknown';
      distribution[data.language][deviceType] =
        (distribution[data.language][deviceType] || 0) + 1;
    });

    return distribution;
  } catch (error) {
    console.error("[Analytics] Failed to get device distribution:", error);
    return {};
  }
}

/**
 * Get geographic distribution by language
 */
export async function getGeoDistributionByLanguage(db: ReturnType<typeof drizzle>) {
  try {
    const geoData = await db
      .select()
      .from(languageAnalytics)
      .limit(10000);

    const distribution: Record<string, Record<string, number>> = {};

    geoData.forEach((data) => {
      if (!distribution[data.language]) {
        distribution[data.language] = {};
      }

      const country = data.country || 'unknown';
      distribution[data.language][country] =
        (distribution[data.language][country] || 0) + 1;
    });

    return distribution;
  } catch (error) {
    console.error("[Analytics] Failed to get geo distribution:", error);
    return {};
  }
}

