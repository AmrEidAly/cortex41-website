import { z } from "zod";
import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { cmsRouter } from "./routers/cms";
import { publicProcedure, protectedProcedure, router } from "./_core/trpc";
import * as db from "./db";
import * as cms from "./cms";
import { TRPCError } from "@trpc/server";
import { ordersRouter } from "./routers/orders";
import { commentsRouter } from "./routers/comments";
import { customersRouter } from "./routers/customers";
import { inquiriesRouter } from "./routers/inquiries";
import { emailAutomationRouter } from "./routers/emailAutomation";
import { translationRouter } from "./routers/translation";
import { translationDbRouter } from "./routers/translationDb";
import { invoicesRouter } from "./routers/invoices";
import { apiSettingsRouter } from "./routers/apiSettings";

export const appRouter = router({
  system: systemRouter,
  translation: translationRouter,
  translationDb: translationDbRouter,
  apiSettings: apiSettingsRouter,

  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return {
        success: true,
      } as const;
    }),
  }),

  newsletter: router({
    subscribe: publicProcedure
      .input(z.object({
        email: z.string().email(),
        name: z.string().optional(),
      }))
      .mutation(async ({ input }) => {
        await db.subscribeToNewsletter({
          email: input.email,
          name: input.name,
        });
        return { success: true };
      }),
  }),

  useCases: router({
    list: publicProcedure.query(async () => {
      return db.getAllUseCases();
    }),
    getBySlug: publicProcedure
      .input(z.object({ slug: z.string() }))
      .query(async ({ input }) => {
        return db.getUseCaseBySlug(input.slug);
      }),
  }),

  products: router({
    list: publicProcedure.query(async () => {
      return db.getAllProducts();
    }),
    getBySlug: publicProcedure
      .input(z.object({ slug: z.string() }))
      .query(async ({ input }) => {
        return db.getProductBySlug(input.slug);
      }),
    getById: publicProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ input }) => {
        return db.getProductById(input.id);
      }),
  }),

  blog: router({
    list: publicProcedure
      .input(z.object({ limit: z.number().optional() }).optional())
      .query(async ({ input }) => {
        return db.getAllBlogPosts(input?.limit);
      }),
    getBySlug: publicProcedure
      .input(z.object({ slug: z.string() }))
      .query(async ({ input }) => {
        return db.getBlogPostBySlug(input.slug);
      }),
    
    // Admin-only blog management
    create: protectedProcedure
      .input(z.object({
        title: z.string(),
        slug: z.string(),
        excerpt: z.string().optional(),
        content: z.string(),
        featuredImage: z.string().optional(),
        category: z.string().optional(),
        tags: z.string().optional(),
        author: z.string(),
        published: z.boolean().default(false),
        autoPostToSocial: z.boolean().default(false),
      }))
      .mutation(async ({ input, ctx }) => {
        if (ctx.user.role !== 'admin') throw new TRPCError({ code: 'FORBIDDEN' });
        const post = await db.createBlogPost(input);
        
        // Trigger social media posting if enabled and published
        if (input.autoPostToSocial && input.published && post) {
          const { postToAllPlatforms, updateBlogPostSocialStatus } = await import('./services/socialMedia');
          const siteUrl = process.env.VITE_APP_URL || 'https://cortex41.com';
          const results = await postToAllPlatforms({
            title: input.title,
            excerpt: input.excerpt || '',
            url: `${siteUrl}/blog/${input.slug}`,
            imageUrl: input.featuredImage,
            tags: input.tags ? input.tags.split(',') : [],
          });
          await updateBlogPostSocialStatus(post.id, results);
        }
        
        return { success: true };
      }),
    
    update: protectedProcedure
      .input(z.object({
        id: z.number(),
        title: z.string().optional(),
        slug: z.string().optional(),
        excerpt: z.string().optional(),
        content: z.string().optional(),
        featuredImage: z.string().optional(),
        category: z.string().optional(),
        tags: z.string().optional(),
        author: z.string().optional(),
        published: z.boolean().optional(),
      }))
      .mutation(async ({ input, ctx }) => {
        if (ctx.user.role !== 'admin') throw new TRPCError({ code: 'FORBIDDEN' });
        const { id, ...updates } = input;
        await db.updateBlogPost(id, updates);
        return { success: true };
      }),
    
    delete: protectedProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input, ctx }) => {
        if (ctx.user.role !== 'admin') throw new TRPCError({ code: 'FORBIDDEN' });
        await db.deleteBlogPost(input.id);
        return { success: true };
      }),
  }),

  contact: router({
    submit: publicProcedure
      .input(z.object({
        name: z.string(),
        email: z.string().email(),
        phone: z.string().optional(),
        company: z.string().optional(),
        inquiryType: z.string().optional(),
        module: z.string().optional(),
        message: z.string(),
        submissionType: z.enum(["contact", "booking", "get-started"]),
      }))
      .mutation(async ({ input }) => {
        const submission = await db.createContactSubmission(input);
        
        // Trigger webhook if configured
        const webhookUrl = process.env.CONTACT_WEBHOOK_URL;
        if (webhookUrl) {
          try {
            const response = await fetch(webhookUrl, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                ...input,
                submittedAt: new Date().toISOString(),
                source: 'cortex41_website',
              }),
            });
            
            await db.updateContactSubmissionWebhookStatus(
              submission.id,
              true,
              await response.text()
            );
          } catch (error) {
            console.error('Webhook failed:', error);
            await db.updateContactSubmissionWebhookStatus(
              submission.id,
              false,
              error instanceof Error ? error.message : 'Unknown error'
            );
          }
        }
        
        return { success: true };
      }),
    
    list: protectedProcedure
      .query(async ({ ctx }) => {
        if (ctx.user.role !== 'admin') throw new TRPCError({ code: 'FORBIDDEN' });
        return db.getAllContactSubmissions();
      }),
    
    updateStatus: protectedProcedure
      .input(z.object({
        id: z.number(),
        status: z.enum(["new", "read", "responded", "archived"]),
      }))
      .mutation(async ({ input, ctx }) => {
        if (ctx.user.role !== 'admin') throw new TRPCError({ code: 'FORBIDDEN' });
        await db.updateContactSubmissionStatus(input.id, input.status);
        return { success: true };
      }),
  }),

  cms: router({
    // Admin-only procedures for content management
    videos: router({
      list: protectedProcedure.query(async ({ ctx }) => {
        if (ctx.user.role !== 'admin') throw new TRPCError({ code: 'FORBIDDEN' });
        return cms.getAllVideos();
      }),
      getByModule: protectedProcedure
        .input(z.object({ moduleId: z.string() }))
        .query(async ({ input, ctx }) => {
          if (ctx.user.role !== 'admin') throw new TRPCError({ code: 'FORBIDDEN' });
          return cms.getVideoByModule(input.moduleId);
        }),
      create: protectedProcedure
        .input(z.object({
          title: z.string(),
          description: z.string().optional(),
          videoUrl: z.string(),
          thumbnailUrl: z.string().optional(),
          videoType: z.enum(["hero", "module", "testimonial", "case_study", "other"]),
          moduleId: z.string().optional(),
          duration: z.number().optional(),
          published: z.boolean().default(true),
          sortOrder: z.number().default(0),
        }))
        .mutation(async ({ input, ctx }) => {
          if (ctx.user.role !== 'admin') throw new TRPCError({ code: 'FORBIDDEN' });
          await cms.createVideo(input);
          return { success: true };
        }),
      update: protectedProcedure
        .input(z.object({
          id: z.number(),
          title: z.string().optional(),
          description: z.string().optional(),
          videoUrl: z.string().optional(),
          thumbnailUrl: z.string().optional(),
          videoType: z.enum(["hero", "module", "testimonial", "case_study", "other"]).optional(),
          moduleId: z.string().optional(),
          duration: z.number().optional(),
          published: z.boolean().optional(),
          sortOrder: z.number().optional(),
        }))
        .mutation(async ({ input, ctx }) => {
          if (ctx.user.role !== 'admin') throw new TRPCError({ code: 'FORBIDDEN' });
          const { id, ...updates } = input;
          await cms.updateVideo(id, updates);
          return { success: true };
        }),
      delete: protectedProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input, ctx }) => {
        if (ctx.user.role !== "admin") {
          throw new TRPCError({ code: "FORBIDDEN", message: "Admin access required" });
        }
        await cms.deleteVideo(input.id);
        return { success: true };
      }),

    generateTags: protectedProcedure
      .input(z.object({
        title: z.string(),
        description: z.string().optional(),
        videoType: z.string().optional(),
        moduleId: z.string().optional(),
      }))
      .mutation(async ({ input, ctx }) => {
        if (ctx.user.role !== "admin") {
          throw new TRPCError({ code: "FORBIDDEN", message: "Admin access required" });
        }

        const { invokeLLM } = await import("./_core/llm");

        const prompt = `Generate 5-8 relevant, concise tags for a video with the following details:

Title: ${input.title}
${input.description ? `Description: ${input.description}` : ""}
${input.videoType ? `Type: ${input.videoType}` : ""}
${input.moduleId ? `Module: ${input.moduleId}` : ""}

Tags should be:
- Single words or short phrases (2-3 words max)
- Relevant to computer vision, AI, and business analytics
- Useful for search and categorization
- Lowercase

Return ONLY a JSON array of tag strings, nothing else.`;

        const response = await invokeLLM({
          messages: [
            { role: "system", content: "You are a helpful assistant that generates relevant tags for video content. Always respond with valid JSON arrays." },
            { role: "user", content: prompt },
          ],
        });

        const messageContent = response.choices[0]?.message?.content;
        const content = typeof messageContent === 'string' ? messageContent : '[]';
        let tags: string[];
        try {
          // Try to parse the response as JSON
          tags = JSON.parse(content);
        } catch {
          // If parsing fails, extract tags from text
          const matches = content.match(/"([^"]+)"/g);
          tags = matches ? matches.map((m: string) => m.replace(/"/g, "")) : [];
        }

        return { tags };
      }),
  }),
    contentBlocks: router({
      getByPage: protectedProcedure
        .input(z.object({ page: z.string() }))
        .query(async ({ input, ctx }) => {
          if (ctx.user.role !== 'admin') throw new TRPCError({ code: 'FORBIDDEN' });
          return cms.getContentBlocksByPage(input.page);
        }),
      upsert: protectedProcedure
        .input(z.object({
          blockKey: z.string(),
          blockType: z.enum(["text", "html", "markdown"]),
          content: z.string(),
          page: z.string(),
          section: z.string().optional(),
          published: z.boolean().default(true),
        }))
        .mutation(async ({ input, ctx }) => {
          if (ctx.user.role !== 'admin') throw new TRPCError({ code: 'FORBIDDEN' });
          await cms.upsertContentBlock(input);
          return { success: true };
        }),
      delete: protectedProcedure
        .input(z.object({ blockKey: z.string() }))
        .mutation(async ({ input, ctx }) => {
          if (ctx.user.role !== 'admin') throw new TRPCError({ code: 'FORBIDDEN' });
          await cms.deleteContentBlock(input.blockKey);
          return { success: true };
        }),
    }),
    media: router({
      list: protectedProcedure.query(async ({ ctx }) => {
        if (ctx.user.role !== 'admin') throw new TRPCError({ code: 'FORBIDDEN' });
        return cms.getAllMedia();
      }),
      getById: protectedProcedure
        .input(z.object({ id: z.number() }))
        .query(async ({ input, ctx }) => {
          if (ctx.user.role !== 'admin') throw new TRPCError({ code: 'FORBIDDEN' });
          return cms.getMediaById(input.id);
        }),
      update: protectedProcedure
        .input(z.object({
          id: z.number(),
          alt: z.string().nullable().optional(),
          caption: z.string().nullable().optional(),
        }))
        .mutation(async ({ input, ctx }) => {
          if (ctx.user.role !== 'admin') throw new TRPCError({ code: 'FORBIDDEN' });
          const { id, ...updates } = input;
          await cms.updateMedia(id, updates);
          return { success: true };
        }),
      delete: protectedProcedure
        .input(z.object({ id: z.number() }))
        .mutation(async ({ input, ctx }) => {
          if (ctx.user.role !== 'admin') throw new TRPCError({ code: 'FORBIDDEN' });
          await cms.deleteMedia(input.id);
          return { success: true };
        }),
    }),
    products: router({
      list: protectedProcedure.query(async ({ ctx }) => {
        if (ctx.user.role !== 'admin') throw new TRPCError({ code: 'FORBIDDEN' });
        return cms.getAllProducts();
      }),
      create: protectedProcedure
        .input(z.object({
          name: z.string(),
          slug: z.string(),
          description: z.string(),
          shortDescription: z.string().optional(),
          price: z.number(),
          compareAtPrice: z.number().optional(),
          licenseCount: z.number(),
          maintenanceFeeYearly: z.number(),
          features: z.string(),
          imageUrl: z.string().optional(),
          stockQuantity: z.number().default(0),
          published: z.boolean().default(true),
          featured: z.boolean().default(false),
        }))
        .mutation(async ({ input, ctx }) => {
          if (ctx.user.role !== 'admin') throw new TRPCError({ code: 'FORBIDDEN' });
          await cms.createProduct(input);
          return { success: true };
        }),
      update: protectedProcedure
        .input(z.object({
          id: z.number(),
          name: z.string().optional(),
          slug: z.string().optional(),
          description: z.string().optional(),
          shortDescription: z.string().optional(),
          price: z.number().optional(),
          compareAtPrice: z.number().optional(),
          licenseCount: z.number().optional(),
          maintenanceFeeYearly: z.number().optional(),
          features: z.string().optional(),
          imageUrl: z.string().optional(),
          stockQuantity: z.number().optional(),
          published: z.boolean().optional(),
          featured: z.boolean().optional(),
        }))
        .mutation(async ({ input, ctx }) => {
          if (ctx.user.role !== 'admin') throw new TRPCError({ code: 'FORBIDDEN' });
          const { id, ...updates } = input;
          await cms.updateProduct(id, updates);
          return { success: true };
        }),
      delete: protectedProcedure
        .input(z.object({ id: z.number() }))
        .mutation(async ({ input, ctx }) => {
          if (ctx.user.role !== 'admin') throw new TRPCError({ code: 'FORBIDDEN' });
          await cms.deleteProduct(input.id);
          return { success: true };
        }),
    }),
    settings: router({
      getByCategory: protectedProcedure
        .input(z.object({ category: z.string() }))
        .query(async ({ input, ctx }) => {
          if (ctx.user.role !== 'admin') throw new TRPCError({ code: 'FORBIDDEN' });
          return cms.getSettingsByCategory(input.category);
        }),
      upsert: protectedProcedure
        .input(z.object({
          settingKey: z.string(),
          settingValue: z.string(),
          settingType: z.enum(["string", "number", "boolean", "json"]),
          category: z.string(),
        }))
        .mutation(async ({ input, ctx }) => {
          if (ctx.user.role !== 'admin') throw new TRPCError({ code: 'FORBIDDEN' });
          await cms.upsertSetting(input);
          return { success: true };
        }),
    }),
  }),

  orders: ordersRouter,

  comments: commentsRouter,

  customers: customersRouter,

  inquiries: inquiriesRouter,

  emailAutomation: emailAutomationRouter,

  invoices: invoicesRouter,

  cart: router({
    list: publicProcedure
      .input(z.object({
        sessionId: z.string().optional(),
      }).optional())
      .query(async ({ input, ctx }) => {
        return db.getCartItems(ctx.user?.id, input?.sessionId);
      }),
    add: publicProcedure
      .input(z.object({
        productId: z.number(),
        quantity: z.number(),
        sessionId: z.string().optional(),
      }))
      .mutation(async ({ input, ctx }) => {
        await db.addToCart({
          userId: ctx.user?.id,
          sessionId: input.sessionId,
          productId: input.productId,
          quantity: input.quantity,
        });
        return { success: true };
      }),
    remove: publicProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input }) => {
        await db.removeFromCart(input.id);
        return { success: true };
      }),
    clear: publicProcedure
      .input(z.object({
        sessionId: z.string().optional(),
      }).optional())
      .mutation(async ({ input, ctx }) => {
        await db.clearCart(ctx.user?.id, input?.sessionId);
        return { success: true };
      }),
  }),
});

export type AppRouter = typeof appRouter;

