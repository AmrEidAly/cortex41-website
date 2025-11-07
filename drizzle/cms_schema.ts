import {
  int,
  varchar,
  text,
  json,
  timestamp,
  boolean,
  mysqlTable,
  mysqlEnum,
  index,
} from "drizzle-orm/mysql-core";

/**
 * CMS Tables for managing pages, content blocks, and templates
 * Designed to be reusable across multiple projects
 */

export const cmsPages = mysqlTable(
  "cms_pages",
  {
    id: int("id").autoincrement().primaryKey(),
    siteId: varchar("siteId", { length: 255 }).notNull(), // For multi-site support
    slug: varchar("slug", { length: 255 }).notNull(),
    title: varchar("title", { length: 255 }).notNull(),
    description: text("description"),
    templateId: int("templateId"), // Reference to template
    content: json("content"), // Puck page data
    published: boolean("published").default(false).notNull(),
    featured: boolean("featured").default(false).notNull(),
    seoTitle: varchar("seoTitle", { length: 255 }),
    seoDescription: text("seoDescription"),
    seoKeywords: varchar("seoKeywords", { length: 255 }),
    ogImage: varchar("ogImage", { length: 255 }),
    createdAt: timestamp("createdAt").defaultNow().notNull(),
    updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
    createdBy: int("createdBy"),
    updatedBy: int("updatedBy"),
  },
  (table) => ({
    siteIdIndex: index("siteId_idx").on(table.siteId),
    slugIndex: index("slug_idx").on(table.slug),
  })
);

export const cmsContentBlocks = mysqlTable(
  "cms_content_blocks",
  {
    id: int("id").autoincrement().primaryKey(),
    pageId: int("pageId").notNull(),
    blockType: varchar("blockType", { length: 100 }).notNull(), // hero, feature, gallery, text, etc.
    content: json("content").notNull(), // Block-specific data
    order: int("order").notNull(), // Position in page
    published: boolean("published").default(true).notNull(),
    createdAt: timestamp("createdAt").defaultNow().notNull(),
    updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  },
  (table) => ({
    pageIdIndex: index("pageId_idx").on(table.pageId),
  })
);

export const cmsTemplates = mysqlTable(
  "cms_templates",
  {
    id: int("id").autoincrement().primaryKey(),
    siteId: varchar("siteId", { length: 255 }).notNull(),
    name: varchar("name", { length: 255 }).notNull(),
    description: text("description"),
    category: varchar("category", { length: 100 }).notNull(), // landing, blog, product, etc.
    thumbnail: varchar("thumbnail", { length: 255 }),
    content: json("content"), // Default template structure
    published: boolean("published").default(true).notNull(),
    createdAt: timestamp("createdAt").defaultNow().notNull(),
    updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  },
  (table) => ({
    siteIdIndex: index("siteId_idx").on(table.siteId),
    categoryIndex: index("category_idx").on(table.category),
  })
);

export const cmsSites = mysqlTable(
  "cms_sites",
  {
    id: int("id").autoincrement().primaryKey(),
    siteId: varchar("siteId", { length: 255 }).notNull().unique(),
    name: varchar("name", { length: 255 }).notNull(),
    description: text("description"),
    domain: varchar("domain", { length: 255 }),
    logo: varchar("logo", { length: 255 }),
    favicon: varchar("favicon", { length: 255 }),
    primaryColor: varchar("primaryColor", { length: 7 }).default("#8b5cf6"),
    secondaryColor: varchar("secondaryColor", { length: 7 }).default("#06b6d4"),
    accentColor: varchar("accentColor", { length: 7 }).default("#10b981"),
    published: boolean("published").default(false).notNull(),
    createdAt: timestamp("createdAt").defaultNow().notNull(),
    updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  }
);

export const cmsMediaAssets = mysqlTable(
  "cms_media_assets",
  {
    id: int("id").autoincrement().primaryKey(),
    siteId: varchar("siteId", { length: 255 }).notNull(),
    fileKey: varchar("fileKey", { length: 255 }).notNull(), // S3 key
    url: varchar("url", { length: 255 }).notNull(),
    fileName: varchar("fileName", { length: 255 }).notNull(),
    fileType: varchar("fileType", { length: 50 }).notNull(), // image, video, audio, document
    mimeType: varchar("mimeType", { length: 100 }).notNull(),
    fileSize: int("fileSize"), // in bytes
    width: int("width"), // for images
    height: int("height"), // for images
    altText: text("altText"),
    caption: text("caption"),
    tags: varchar("tags", { length: 255 }), // comma-separated
    createdAt: timestamp("createdAt").defaultNow().notNull(),
    updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  },
  (table) => ({
    siteIdIndex: index("siteId_idx").on(table.siteId),
    fileTypeIndex: index("fileType_idx").on(table.fileType),
  })
);

export const cmsRevisions = mysqlTable(
  "cms_revisions",
  {
    id: int("id").autoincrement().primaryKey(),
    pageId: int("pageId").notNull(),
    content: json("content").notNull(),
    title: varchar("title", { length: 255 }).notNull(),
    description: text("description"),
    revisionNumber: int("revisionNumber").notNull(),
    createdBy: int("createdBy"),
    createdAt: timestamp("createdAt").defaultNow().notNull(),
  },
  (table) => ({
    pageIdIndex: index("pageId_idx").on(table.pageId),
  })
);

// Types
export type CMSPage = typeof cmsPages.$inferSelect;
export type InsertCMSPage = typeof cmsPages.$inferInsert;

export type CMSContentBlock = typeof cmsContentBlocks.$inferSelect;
export type InsertCMSContentBlock = typeof cmsContentBlocks.$inferInsert;

export type CMSTemplate = typeof cmsTemplates.$inferSelect;
export type InsertCMSTemplate = typeof cmsTemplates.$inferInsert;

export type CMSSite = typeof cmsSites.$inferSelect;
export type InsertCMSSite = typeof cmsSites.$inferInsert;

export type CMSMediaAsset = typeof cmsMediaAssets.$inferSelect;
export type InsertCMSMediaAsset = typeof cmsMediaAssets.$inferInsert;

export type CMSRevision = typeof cmsRevisions.$inferSelect;
export type InsertCMSRevision = typeof cmsRevisions.$inferInsert;

