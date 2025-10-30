import { z } from 'zod';
import { router, publicProcedure, protectedProcedure, adminProcedure } from '../_core/trpc';
import { getDb } from '../db';
import { blogComments } from '../../drizzle/schema';
import { eq, and, desc, isNull } from 'drizzle-orm';

export const commentsRouter = router({
  // Get comments for a blog post
  getComments: publicProcedure
    .input(z.object({
      postId: z.number(),
    }))
    .query(async ({ input }) => {
      const db = await getDb();
      
      // Get all approved comments for the post
      const comments = await db
        .select()
        .from(blogComments)
        .where(and(
          eq(blogComments.postId, input.postId),
          eq(blogComments.approved, true)
        ))
        .orderBy(desc(blogComments.createdAt));

      // Organize comments into threaded structure
      const topLevelComments = comments.filter(c => !c.parentCommentId);
      const replies = comments.filter(c => c.parentCommentId);

      const commentsWithReplies = topLevelComments.map(comment => ({
        ...comment,
        replies: replies.filter(r => r.parentCommentId === comment.id),
      }));

      return commentsWithReplies;
    }),

  // Create a new comment
  createComment: publicProcedure
    .input(z.object({
      postId: z.number(),
      authorName: z.string().min(1).max(255),
      authorEmail: z.string().email().max(320),
      content: z.string().min(1),
      parentCommentId: z.number().optional(),
    }))
    .mutation(async ({ input, ctx }) => {
      const db = await getDb();

      const [comment] = await db.insert(blogComments).values({
        postId: input.postId,
        userId: ctx.user?.id,
        authorName: input.authorName,
        authorEmail: input.authorEmail,
        content: input.content,
        parentCommentId: input.parentCommentId,
        approved: false, // Comments require admin approval
      }).returning();

      return comment;
    }),

  // Admin: Get all comments (including unapproved)
  getAllComments: adminProcedure
    .input(z.object({
      approved: z.boolean().optional(),
      limit: z.number().default(50),
      offset: z.number().default(0),
    }))
    .query(async ({ input }) => {
      const db = await getDb();
      
      let query = db.select().from(blogComments).orderBy(desc(blogComments.createdAt)).limit(input.limit).offset(input.offset);

      if (input.approved !== undefined) {
        query = query.where(eq(blogComments.approved, input.approved)) as any;
      }

      return await query;
    }),

  // Admin: Approve a comment
  approveComment: adminProcedure
    .input(z.object({
      commentId: z.number(),
    }))
    .mutation(async ({ input }) => {
      const db = await getDb();

      const [updated] = await db
        .update(blogComments)
        .set({ approved: true, updatedAt: new Date() })
        .where(eq(blogComments.id, input.commentId))
        .returning();

      return updated;
    }),

  // Admin: Delete a comment
  deleteComment: adminProcedure
    .input(z.object({
      commentId: z.number(),
    }))
    .mutation(async ({ input }) => {
      const db = await getDb();

      await db
        .delete(blogComments)
        .where(eq(blogComments.id, input.commentId));

      return { success: true };
    }),
});

