import { z } from "zod";
import { protectedProcedure, publicProcedure, router } from "../_core/trpc";
import { getDb } from "../db";
import { cmsPages, cmsContentBlocks, cmsTemplates } from "../../drizzle/cms_schema";
import { eq, and } from "drizzle-orm";

/**
 * CMS Router - Page Builder and Content Management
 * Reusable across multiple projects
 */

export const cmsRouter = router({
  // Get all pages for a site
  listPages: publicProcedure
    .input(z.object({ siteId: z.string(), published: z.boolean().optional() }))
    .query(async ({ input }) => {
      const db = await getDb();
      if (!db) return [];

      const whereConditions = [eq(cmsPages.siteId, input.siteId)];
      if (input.published) {
        whereConditions.push(eq(cmsPages.published, true));
      }

      const pages = await db
        .select()
        .from(cmsPages)
        .where(and(...whereConditions))
        .orderBy(cmsPages.createdAt);

      return pages;
    }),

  // Get single page by slug
  getPageBySlug: publicProcedure
    .input(z.object({ siteId: z.string(), slug: z.string() }))
    .query(async ({ input }) => {
      const db = await getDb();
      if (!db) return null;

      const page = await db
        .select()
        .from(cmsPages)
        .where(and(eq(cmsPages.siteId, input.siteId), eq(cmsPages.slug, input.slug)))
        .limit(1);

      if (!page.length) return null;

      // Get content blocks
      const blocks = await db
        .select()
        .from(cmsContentBlocks)
        .where(eq(cmsContentBlocks.pageId, page[0].id))
        .orderBy(cmsContentBlocks.order);

      return { ...page[0], blocks };
    }),

  // Create new page
  createPage: protectedProcedure
    .input(
      z.object({
        siteId: z.string(),
        slug: z.string(),
        title: z.string(),
        description: z.string().optional(),
        templateId: z.number().optional(),
        content: z.any().optional(),
      })
    )
    .mutation(async ({ input, ctx }) => {
      const db = await getDb();
      if (!db) throw new Error("Database not available");

      const result = await db.insert(cmsPages).values({
        siteId: input.siteId,
        slug: input.slug,
        title: input.title,
        description: input.description,
        templateId: input.templateId,
        content: input.content,
        createdBy: ctx.user.id,
        updatedBy: ctx.user.id,
      });

      return result;
    }),

  // Update page
  updatePage: protectedProcedure
    .input(
      z.object({
        id: z.number(),
        title: z.string().optional(),
        description: z.string().optional(),
        content: z.any().optional(),
        published: z.boolean().optional(),
        seoTitle: z.string().optional(),
        seoDescription: z.string().optional(),
      })
    )
    .mutation(async ({ input, ctx }) => {
      const db = await getDb();
      if (!db) throw new Error("Database not available");

      const { id, ...updates } = input;

      await db
        .update(cmsPages)
        .set({
          ...updates,
          updatedBy: ctx.user.id,
        })
        .where(eq(cmsPages.id, id));

      return { success: true };
    }),

  // Delete page
  deletePage: protectedProcedure
    .input(z.object({ id: z.number() }))
    .mutation(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new Error("Database not available");

      await db.delete(cmsPages).where(eq(cmsPages.id, input.id));
      await db.delete(cmsContentBlocks).where(eq(cmsContentBlocks.pageId, input.id));

      return { success: true };
    }),

  // Add content block to page
  addContentBlock: protectedProcedure
    .input(
      z.object({
        pageId: z.number(),
        blockType: z.string(),
        content: z.any(),
        order: z.number(),
      })
    )
    .mutation(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new Error("Database not available");

      const result = await db.insert(cmsContentBlocks).values({
        pageId: input.pageId,
        blockType: input.blockType,
        content: input.content,
        order: input.order,
      });

      return result;
    }),

  // Update content block
  updateContentBlock: protectedProcedure
    .input(
      z.object({
        id: z.number(),
        content: z.any().optional(),
        order: z.number().optional(),
        published: z.boolean().optional(),
      })
    )
    .mutation(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new Error("Database not available");

      const { id, ...updates } = input;

      await db.update(cmsContentBlocks).set(updates).where(eq(cmsContentBlocks.id, id));

      return { success: true };
    }),

  // Delete content block
  deleteContentBlock: protectedProcedure
    .input(z.object({ id: z.number() }))
    .mutation(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new Error("Database not available");

      await db.delete(cmsContentBlocks).where(eq(cmsContentBlocks.id, input.id));

      return { success: true };
    }),

  // Get all templates
  listTemplates: publicProcedure
    .input(z.object({ siteId: z.string(), category: z.string().optional() }))
    .query(async ({ input }) => {
      const db = await getDb();
      if (!db) return [];

      const whereConditions = [
        eq(cmsTemplates.siteId, input.siteId),
        eq(cmsTemplates.published, true),
      ];

      if (input.category) {
        whereConditions.push(eq(cmsTemplates.category, input.category));
      }

      const templates = await db
        .select()
        .from(cmsTemplates)
        .where(and(...whereConditions));

      return templates;
    }),

  // Get settings by category
  getSettings: publicProcedure
    .input(z.object({ category: z.string() }))
    .query(async ({ input }) => {
      // Return default settings if not found
      return {
        branding: {
          siteName: "Cortex41",
          tagline: "Transform Vision Into Value",
          logoUrl: "",
          faviconUrl: "",
          footerText: "© 2025 Cortex41. All rights reserved.",
        },
        colors: {
          primary: "#8b5cf6",
          secondary: "#06b6d4",
          accent: "#10b981",
        },
        social: {
          twitter: "",
          linkedin: "",
          facebook: "",
          instagram: "",
          youtube: "",
          github: "",
        },
        contact: {
          email: "",
          phone: "",
          whatsapp: "",
          address: "",
        },
      }[input.category] || {};
    }),

  // Update settings
  updateSettings: protectedProcedure
    .input(z.object({
      category: z.string(),
      settings: z.record(z.any()),
    }))
    .mutation(async ({ input, ctx }) => {
      if (ctx.user.role !== 'admin') throw new Error('Unauthorized');
      // In a real app, save to database
      return { success: true };
    }),

  // Create template
  createTemplate: protectedProcedure
    .input(
      z.object({
        siteId: z.string(),
        name: z.string(),
        category: z.string(),
        content: z.any().optional(),
        description: z.string().optional(),
      })
    )
    .mutation(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new Error("Database not available");

      const result = await db.insert(cmsTemplates).values({
        siteId: input.siteId,
        name: input.name,
        category: input.category,
        content: input.content,
        description: input.description,
      });

      return result;
    }),
});

