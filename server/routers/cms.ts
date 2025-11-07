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
  pages: router({
    // List all pages
    list: publicProcedure
      .input(z.object({ siteId: z.string().optional(), published: z.boolean().optional() }).optional())
      .query(async ({ input }) => {
        const db = await getDb();
        if (!db) return [];

        const siteId = input?.siteId || "1";
        const whereConditions = [eq(cmsPages.siteId, siteId)];
        if (input?.published) {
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
    getBySlug: publicProcedure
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
    create: protectedProcedure
      .input(
        z.object({
          siteId: z.string().optional(),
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

        const siteId = input.siteId || "1";
        
        const result = await db.insert(cmsPages).values({
          siteId,
          slug: input.slug,
          title: input.title,
          description: input.description,
          templateId: input.templateId,
          content: input.content,
          createdBy: ctx.user.id,
          updatedBy: ctx.user.id,
        });

        // Return the created page
        const pages = await db
          .select()
          .from(cmsPages)
          .where(eq(cmsPages.slug, input.slug))
          .limit(1);

        return pages[0] || { success: true };
      }),

    // Update page
    update: protectedProcedure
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
    delete: protectedProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input }) => {
        const db = await getDb();
        if (!db) throw new Error("Database not available");

        await db.delete(cmsPages).where(eq(cmsPages.id, input.id));
        await db.delete(cmsContentBlocks).where(eq(cmsContentBlocks.pageId, input.id));

        return { success: true };
      }),
  }),

  contentBlocks: router({
    // Add content block to page
    create: protectedProcedure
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
    update: protectedProcedure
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
    delete: protectedProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input }) => {
        const db = await getDb();
        if (!db) throw new Error("Database not available");

        await db.delete(cmsContentBlocks).where(eq(cmsContentBlocks.id, input.id));

        return { success: true };
      }),
  }),

  templates: router({
    // Get all templates
    list: publicProcedure
      .input(z.object({ siteId: z.string().optional(), category: z.string().optional() }).optional())
      .query(async ({ input }) => {
        const db = await getDb();
        if (!db) return [];

        const siteId = input?.siteId || "1";
        const whereConditions = [
          eq(cmsTemplates.siteId, siteId),
          eq(cmsTemplates.published, true),
        ];

        if (input?.category) {
          whereConditions.push(eq(cmsTemplates.category, input.category));
        }

        const templates = await db
          .select()
          .from(cmsTemplates)
          .where(and(...whereConditions));

        return templates;
      }),

    // Create template
    create: protectedProcedure
      .input(
        z.object({
          siteId: z.string().optional(),
          name: z.string(),
          category: z.string(),
          content: z.any().optional(),
          description: z.string().optional(),
        })
      )
      .mutation(async ({ input }) => {
        const db = await getDb();
        if (!db) throw new Error("Database not available");

        const siteId = input.siteId || "1";

        const result = await db.insert(cmsTemplates).values({
          siteId,
          name: input.name,
          category: input.category,
          content: input.content,
          description: input.description,
        });

        return result;
      }),
  }),

  settings: router({
    // Get settings by category
    get: publicProcedure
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
    update: protectedProcedure
      .input(z.object({
        category: z.string(),
        settings: z.record(z.any()),
      }))
      .mutation(async ({ input, ctx }) => {
        if (ctx.user.role !== 'admin') throw new Error('Unauthorized');
        // In a real app, save to database
        return { success: true };
      }),
  }),
});

