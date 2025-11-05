import { z } from "zod";
import { eq, desc, and, sql, lte } from "drizzle-orm";
import { adminProcedure, router } from "../_core/trpc";
import { getDb } from "../db";
import { emailTemplates, emailCampaigns, emailQueue, users } from "../../drizzle/schema";
import { sendEmail } from "../services/emailSimple";

export const emailAutomationRouter = router({
  // Email Templates Management
  templates: router({
    list: adminProcedure.query(async () => {
      const db = await getDb();
      if (!db) throw new Error("Database not available");

      return await db
        .select()
        .from(emailTemplates)
        .orderBy(desc(emailTemplates.createdAt));
    }),

    create: adminProcedure
      .input(
        z.object({
          name: z.string().min(1),
          description: z.string().optional(),
          category: z.string(),
          subject: z.string().min(1),
          htmlContent: z.string().min(1),
          textContent: z.string().optional(),
          variables: z.array(z.string()).optional(),
          isDefault: z.boolean().default(false),
        })
      )
      .mutation(async ({ input }) => {
        const db = await getDb();
        if (!db) throw new Error("Database not available");

        await db.insert(emailTemplates).values({
          name: input.name,
          description: input.description || null,
          category: input.category,
          subject: input.subject,
          htmlContent: input.htmlContent,
          textContent: input.textContent || null,
          variables: input.variables ? JSON.stringify(input.variables) : null,
          isDefault: input.isDefault,
        });

        return { success: true };
      }),

    update: adminProcedure
      .input(
        z.object({
          id: z.number(),
          name: z.string().optional(),
          description: z.string().optional(),
          subject: z.string().optional(),
          htmlContent: z.string().optional(),
          textContent: z.string().optional(),
          variables: z.array(z.string()).optional(),
          isDefault: z.boolean().optional(),
        })
      )
      .mutation(async ({ input }) => {
        const db = await getDb();
        if (!db) throw new Error("Database not available");

        const updateData: any = {};
        if (input.name) updateData.name = input.name;
        if (input.description !== undefined) updateData.description = input.description;
        if (input.subject) updateData.subject = input.subject;
        if (input.htmlContent) updateData.htmlContent = input.htmlContent;
        if (input.textContent !== undefined) updateData.textContent = input.textContent;
        if (input.variables) updateData.variables = JSON.stringify(input.variables);
        if (input.isDefault !== undefined) updateData.isDefault = input.isDefault;

        await db
          .update(emailTemplates)
          .set(updateData)
          .where(eq(emailTemplates.id, input.id));

        return { success: true };
      }),

    delete: adminProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input }) => {
        const db = await getDb();
        if (!db) throw new Error("Database not available");

        await db
          .delete(emailTemplates)
          .where(eq(emailTemplates.id, input.id));

        return { success: true };
      }),
  }),

  // Email Campaigns Management
  campaigns: router({
    list: adminProcedure.query(async () => {
      const db = await getDb();
      if (!db) throw new Error("Database not available");

      return await db
        .select()
        .from(emailCampaigns)
        .orderBy(desc(emailCampaigns.createdAt));
    }),

    create: adminProcedure
      .input(
        z.object({
          name: z.string().min(1),
          subject: z.string().min(1),
          fromName: z.string().min(1),
          fromEmail: z.string().email(),
          replyTo: z.string().email().optional(),
          htmlContent: z.string().min(1),
          textContent: z.string().optional(),
          campaignType: z.enum(["one-time", "automated", "drip"]),
          targetSegment: z.string().optional(),
          scheduledAt: z.string().optional(),
        })
      )
      .mutation(async ({ ctx, input }) => {
        const db = await getDb();
        if (!db) throw new Error("Database not available");

        await db.insert(emailCampaigns).values({
          name: input.name,
          subject: input.subject,
          fromName: input.fromName,
          fromEmail: input.fromEmail,
          replyTo: input.replyTo || null,
          htmlContent: input.htmlContent,
          textContent: input.textContent || null,
          campaignType: input.campaignType,
          targetSegment: input.targetSegment || null,
          scheduledAt: input.scheduledAt ? new Date(input.scheduledAt) : null,
          status: input.scheduledAt ? "scheduled" : "draft",
          createdBy: ctx.user.id,
        });

        return { success: true };
      }),

    send: adminProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input }) => {
        const db = await getDb();
        if (!db) throw new Error("Database not available");

        // Get campaign details
        const campaign = await db
          .select()
          .from(emailCampaigns)
          .where(eq(emailCampaigns.id, input.id))
          .limit(1);

        if (!campaign[0]) throw new Error("Campaign not found");

        // Get target recipients
        let recipients;
        if (campaign[0].targetSegment) {
          recipients = await db
            .select()
            .from(users)
            .where(eq(users.segment, campaign[0].targetSegment));
        } else {
          recipients = await db.select().from(users);
        }

        // Update campaign status
        await db
          .update(emailCampaigns)
          .set({ 
            status: "sending",
            totalRecipients: recipients.length,
          })
          .where(eq(emailCampaigns.id, input.id));

        // Queue emails for each recipient
        for (const recipient of recipients) {
          if (!recipient.email) continue;

          // Replace variables in content
          let htmlContent = campaign[0].htmlContent;
          let subject = campaign[0].subject;
          
          htmlContent = htmlContent.replace(/\{\{name\}\}/g, recipient.name || "Customer");
          htmlContent = htmlContent.replace(/\{\{email\}\}/g, recipient.email);
          subject = subject.replace(/\{\{name\}\}/g, recipient.name || "Customer");

          await db.insert(emailQueue).values({
            recipientEmail: recipient.email,
            recipientName: recipient.name || null,
            subject,
            htmlContent,
            textContent: campaign[0].textContent || null,
            emailType: "campaign",
            status: "pending",
            scheduledFor: new Date(),
            metadata: JSON.stringify({ campaignId: input.id, userId: recipient.id }),
          });
        }

        // Update campaign status
        await db
          .update(emailCampaigns)
          .set({ 
            status: "sent",
            sentAt: new Date(),
            totalSent: recipients.length,
          })
          .where(eq(emailCampaigns.id, input.id));

        return { success: true, recipientCount: recipients.length };
      }),

    getStats: adminProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ input }) => {
        const db = await getDb();
        if (!db) throw new Error("Database not available");

        const campaign = await db
          .select()
          .from(emailCampaigns)
          .where(eq(emailCampaigns.id, input.id))
          .limit(1);

        if (!campaign[0]) throw new Error("Campaign not found");

        return {
          ...campaign[0],
          openRate: campaign[0].totalSent > 0 
            ? ((campaign[0].totalOpened / campaign[0].totalSent) * 100).toFixed(2) 
            : "0",
          clickRate: campaign[0].totalSent > 0 
            ? ((campaign[0].totalClicked / campaign[0].totalSent) * 100).toFixed(2) 
            : "0",
          bounceRate: campaign[0].totalSent > 0 
            ? ((campaign[0].totalBounced / campaign[0].totalSent) * 100).toFixed(2) 
            : "0",
        };
      }),
  }),

  // Email Queue Management
  queue: router({
    list: adminProcedure
      .input(
        z.object({
          status: z.enum(["pending", "sent", "failed", "bounced"]).optional(),
          limit: z.number().min(1).max(100).default(50),
        })
      )
      .query(async ({ input }) => {
        const db = await getDb();
        if (!db) throw new Error("Database not available");

        const conditions = [];
        if (input.status) {
          conditions.push(eq(emailQueue.status, input.status));
        }

        const whereClause = conditions.length > 0 ? and(...conditions) : undefined;

        return await db
          .select()
          .from(emailQueue)
          .where(whereClause)
          .orderBy(desc(emailQueue.createdAt))
          .limit(input.limit);
      }),

    process: adminProcedure.mutation(async () => {
      const db = await getDb();
      if (!db) throw new Error("Database not available");

      // Get pending emails that are due to be sent
      const pendingEmails = await db
        .select()
        .from(emailQueue)
        .where(
          and(
            eq(emailQueue.status, "pending"),
            lte(emailQueue.scheduledFor, new Date())
          )
        )
        .limit(10); // Process 10 at a time

      let sent = 0;
      let failed = 0;

      for (const email of pendingEmails) {
        try {
          await sendEmail({
            to: email.recipientEmail,
            subject: email.subject,
            html: email.htmlContent,
            text: email.textContent || undefined,
          });

          await db
            .update(emailQueue)
            .set({ 
              status: "sent",
              sentAt: new Date(),
            })
            .where(eq(emailQueue.id, email.id));

          sent++;
        } catch (error) {
          await db
            .update(emailQueue)
            .set({ 
              status: "failed",
              errorMessage: error instanceof Error ? error.message : "Unknown error",
              attempts: email.attempts + 1,
            })
            .where(eq(emailQueue.id, email.id));

          failed++;
        }
      }

      return { sent, failed, total: pendingEmails.length };
    }),

    retry: adminProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input }) => {
        const db = await getDb();
        if (!db) throw new Error("Database not available");

        await db
          .update(emailQueue)
          .set({ 
            status: "pending",
            scheduledFor: new Date(),
          })
          .where(eq(emailQueue.id, input.id));

        return { success: true };
      }),
  }),

  // Send welcome email sequence
  sendWelcomeSequence: adminProcedure
    .input(z.object({ userId: z.number() }))
    .mutation(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new Error("Database not available");

      const user = await db
        .select()
        .from(users)
        .where(eq(users.id, input.userId))
        .limit(1);

      if (!user[0] || !user[0].email) {
        throw new Error("User not found or no email");
      }

      // Day 1: Welcome email (immediate)
      await db.insert(emailQueue).values({
        recipientEmail: user[0].email,
        recipientName: user[0].name || null,
        subject: "Welcome to Cortex41! 🎉",
        htmlContent: `
          <h2>Welcome ${user[0].name || ""}!</h2>
          <p>We're thrilled to have you join us. Here's what you can do next:</p>
          <ul>
            <li>Explore our products</li>
            <li>Read our blog for insights</li>
            <li>Contact us if you have questions</li>
          </ul>
        `,
        emailType: "welcome_day1",
        status: "pending",
        scheduledFor: new Date(),
        metadata: JSON.stringify({ userId: input.userId, sequence: "welcome", day: 1 }),
      });

      // Day 3: Getting started tips
      const day3 = new Date();
      day3.setDate(day3.getDate() + 3);
      await db.insert(emailQueue).values({
        recipientEmail: user[0].email,
        recipientName: user[0].name || null,
        subject: "Getting Started with Cortex41",
        htmlContent: `
          <h2>Hi ${user[0].name || ""}!</h2>
          <p>Here are some tips to get the most out of Cortex41:</p>
          <ul>
            <li>Check out our use cases</li>
            <li>Watch our demo videos</li>
            <li>Join our community</li>
          </ul>
        `,
        emailType: "welcome_day3",
        status: "pending",
        scheduledFor: day3,
        metadata: JSON.stringify({ userId: input.userId, sequence: "welcome", day: 3 }),
      });

      // Day 7: Special offer
      const day7 = new Date();
      day7.setDate(day7.getDate() + 7);
      await db.insert(emailQueue).values({
        recipientEmail: user[0].email,
        recipientName: user[0].name || null,
        subject: "Special Offer Just for You! 🎁",
        htmlContent: `
          <h2>Thanks for being with us, ${user[0].name || ""}!</h2>
          <p>As a thank you, here's a special offer:</p>
          <p><strong>Get 10% off your first order with code: WELCOME10</strong></p>
          <p>Browse our products and start saving today!</p>
        `,
        emailType: "welcome_day7",
        status: "pending",
        scheduledFor: day7,
        metadata: JSON.stringify({ userId: input.userId, sequence: "welcome", day: 7 }),
      });

      return { success: true, emailsScheduled: 3 };
    }),
});

