import { z } from "zod";
import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, protectedProcedure, router } from "./_core/trpc";
import * as db from "./db";

export const appRouter = router({
  system: systemRouter,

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
  }),

  contact: router({
    submit: publicProcedure
      .input(z.object({
        name: z.string(),
        email: z.string().email(),
        phone: z.string().optional(),
        company: z.string().optional(),
        message: z.string(),
        submissionType: z.enum(["contact", "booking", "get-started"]),
      }))
      .mutation(async ({ input }) => {
        await db.createContactSubmission(input);
        return { success: true };
      }),
  }),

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

