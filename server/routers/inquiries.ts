import { z } from "zod";
import { eq, desc, like, or, and, sql } from "drizzle-orm";
import { adminProcedure, publicProcedure, protectedProcedure, router } from "../_core/trpc";
import { getDb } from "../db";
import { customerInquiries, users, customerActivityLog } from "../../drizzle/schema";
import { sendEmail } from "../services/emailSimple";

// Generate inquiry number
function generateInquiryNumber(): string {
  const timestamp = Date.now().toString(36).toUpperCase();
  const random = Math.random().toString(36).substring(2, 6).toUpperCase();
  return `INQ-${timestamp}-${random}`;
}

export const inquiriesRouter = router({
  // Submit new inquiry (public - anyone can submit)
  submit: publicProcedure
    .input(
      z.object({
        customerName: z.string().min(1),
        customerEmail: z.string().email(),
        customerPhone: z.string().optional(),
        subject: z.string().min(1),
        message: z.string().min(10),
        category: z.string().optional(),
        orderId: z.number().optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new Error("Database not available");

      const inquiryNumber = generateInquiryNumber();

      const [inquiry] = await db.insert(customerInquiries).values({
        inquiryNumber,
        userId: ctx.user?.id || null,
        customerName: input.customerName,
        customerEmail: input.customerEmail,
        customerPhone: input.customerPhone || null,
        subject: input.subject,
        message: input.message,
        category: input.category || "General",
        orderId: input.orderId || null,
        status: "new",
        priority: "medium",
      });

      // Send confirmation email to customer
      await sendEmail({
        to: input.customerEmail,
        subject: `Inquiry Received - ${inquiryNumber}`,
        html: `
          <h2>Thank you for contacting us!</h2>
          <p>We've received your inquiry and will respond as soon as possible.</p>
          <p><strong>Inquiry Number:</strong> ${inquiryNumber}</p>
          <p><strong>Subject:</strong> ${input.subject}</p>
          <p><strong>Your Message:</strong></p>
          <p>${input.message}</p>
          <p>You can reference this inquiry number in future communications.</p>
        `,
      });

      // Send notification to admin
      await sendEmail({
        to: process.env.ADMIN_EMAIL || "admin@example.com",
        subject: `New Inquiry: ${input.subject}`,
        html: `
          <h2>New Customer Inquiry</h2>
          <p><strong>Inquiry Number:</strong> ${inquiryNumber}</p>
          <p><strong>From:</strong> ${input.customerName} (${input.customerEmail})</p>
          <p><strong>Subject:</strong> ${input.subject}</p>
          <p><strong>Category:</strong> ${input.category || "General"}</p>
          <p><strong>Message:</strong></p>
          <p>${input.message}</p>
          <p><a href="${process.env.VITE_APP_URL || "http://localhost:3000"}/admin/inquiries">View in Admin Dashboard</a></p>
        `,
      });

      // Log activity if user is logged in
      if (ctx.user) {
        await db.insert(customerActivityLog).values({
          userId: ctx.user.id,
          activityType: "inquiry_submitted",
          activityDescription: `Submitted inquiry: ${input.subject}`,
          metadata: JSON.stringify({ inquiryNumber, category: input.category }),
        });
      }

      return { success: true, inquiryNumber };
    }),

  // Get all inquiries (admin only)
  list: adminProcedure
    .input(
      z.object({
        status: z.enum(["new", "pending", "answered", "closed"]).optional(),
        priority: z.enum(["low", "medium", "high", "urgent"]).optional(),
        category: z.string().optional(),
        search: z.string().optional(),
        limit: z.number().min(1).max(100).default(50),
        offset: z.number().min(0).default(0),
      })
    )
    .query(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new Error("Database not available");

      const conditions = [];
      
      if (input.status) {
        conditions.push(eq(customerInquiries.status, input.status));
      }

      if (input.priority) {
        conditions.push(eq(customerInquiries.priority, input.priority));
      }

      if (input.category) {
        conditions.push(eq(customerInquiries.category, input.category));
      }

      if (input.search) {
        conditions.push(
          or(
            like(customerInquiries.inquiryNumber, `%${input.search}%`),
            like(customerInquiries.customerName, `%${input.search}%`),
            like(customerInquiries.customerEmail, `%${input.search}%`),
            like(customerInquiries.subject, `%${input.search}%`)
          )
        );
      }

      const whereClause = conditions.length > 0 ? and(...conditions) : undefined;

      const inquiries = await db
        .select()
        .from(customerInquiries)
        .where(whereClause)
        .orderBy(desc(customerInquiries.createdAt))
        .limit(input.limit)
        .offset(input.offset);

      const totalCount = await db
        .select({ count: sql<number>`count(*)` })
        .from(customerInquiries)
        .where(whereClause);

      return {
        inquiries,
        total: totalCount[0]?.count || 0,
        hasMore: input.offset + input.limit < (totalCount[0]?.count || 0),
      };
    }),

  // Get inquiry by ID
  getById: adminProcedure
    .input(z.object({ id: z.number() }))
    .query(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new Error("Database not available");

      const inquiry = await db
        .select()
        .from(customerInquiries)
        .where(eq(customerInquiries.id, input.id))
        .limit(1);

      if (!inquiry[0]) throw new Error("Inquiry not found");

      // Get customer info if userId exists
      let customer = null;
      if (inquiry[0].userId) {
        const customerData = await db
          .select()
          .from(users)
          .where(eq(users.id, inquiry[0].userId))
          .limit(1);
        customer = customerData[0] || null;
      }

      return {
        ...inquiry[0],
        customer,
      };
    }),

  // Update inquiry status
  updateStatus: adminProcedure
    .input(
      z.object({
        id: z.number(),
        status: z.enum(["new", "pending", "answered", "closed"]),
        priority: z.enum(["low", "medium", "high", "urgent"]).optional(),
        assignedTo: z.number().optional(),
        internalNotes: z.string().optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new Error("Database not available");

      const updateData: any = { status: input.status };
      if (input.priority !== undefined) updateData.priority = input.priority;
      if (input.assignedTo !== undefined) updateData.assignedTo = input.assignedTo;
      if (input.internalNotes !== undefined) updateData.internalNotes = input.internalNotes;

      await db
        .update(customerInquiries)
        .set(updateData)
        .where(eq(customerInquiries.id, input.id));

      return { success: true };
    }),

  // Respond to inquiry
  respond: adminProcedure
    .input(
      z.object({
        id: z.number(),
        response: z.string().min(1),
        status: z.enum(["pending", "answered", "closed"]).default("answered"),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new Error("Database not available");

      // Get inquiry details
      const inquiry = await db
        .select()
        .from(customerInquiries)
        .where(eq(customerInquiries.id, input.id))
        .limit(1);

      if (!inquiry[0]) throw new Error("Inquiry not found");

      // Update inquiry with response
      await db
        .update(customerInquiries)
        .set({
          response: input.response,
          status: input.status,
          respondedAt: new Date(),
          respondedBy: ctx.user.id,
        })
        .where(eq(customerInquiries.id, input.id));

      // Send response email to customer
      await sendEmail({
        to: inquiry[0].customerEmail,
        subject: `Re: ${inquiry[0].subject} - ${inquiry[0].inquiryNumber}`,
        html: `
          <h2>Response to Your Inquiry</h2>
          <p>Hello ${inquiry[0].customerName},</p>
          <p>Thank you for your patience. Here's our response to your inquiry:</p>
          <p><strong>Inquiry Number:</strong> ${inquiry[0].inquiryNumber}</p>
          <p><strong>Your Question:</strong></p>
          <p>${inquiry[0].message}</p>
          <p><strong>Our Response:</strong></p>
          <p>${input.response}</p>
          <p>If you have any further questions, please don't hesitate to contact us.</p>
        `,
      });

      // Log activity if customer is registered
      if (inquiry[0].userId) {
        await db.insert(customerActivityLog).values({
          userId: inquiry[0].userId,
          activityType: "inquiry_responded",
          activityDescription: `Inquiry ${inquiry[0].inquiryNumber} was responded to`,
          metadata: JSON.stringify({ inquiryId: input.id }),
        });
      }

      return { success: true };
    }),

  // Get inquiry statistics
  getStats: adminProcedure.query(async () => {
    const db = await getDb();
    if (!db) throw new Error("Database not available");

    const totalInquiries = await db
      .select({ count: sql<number>`count(*)` })
      .from(customerInquiries);

    const newInquiries = await db
      .select({ count: sql<number>`count(*)` })
      .from(customerInquiries)
      .where(eq(customerInquiries.status, "new"));

    const pendingInquiries = await db
      .select({ count: sql<number>`count(*)` })
      .from(customerInquiries)
      .where(eq(customerInquiries.status, "pending"));

    const answeredInquiries = await db
      .select({ count: sql<number>`count(*)` })
      .from(customerInquiries)
      .where(eq(customerInquiries.status, "answered"));

    const closedInquiries = await db
      .select({ count: sql<number>`count(*)` })
      .from(customerInquiries)
      .where(eq(customerInquiries.status, "closed"));

    const avgResponseTime = await db
      .select({ 
        avg: sql<number>`AVG(TIMESTAMPDIFF(HOUR, ${customerInquiries.createdAt}, ${customerInquiries.respondedAt}))` 
      })
      .from(customerInquiries)
      .where(sql`${customerInquiries.respondedAt} IS NOT NULL`);

    return {
      total: totalInquiries[0]?.count || 0,
      new: newInquiries[0]?.count || 0,
      pending: pendingInquiries[0]?.count || 0,
      answered: answeredInquiries[0]?.count || 0,
      closed: closedInquiries[0]?.count || 0,
      avgResponseTimeHours: avgResponseTime[0]?.avg || 0,
    };
  }),

  // Get my inquiries (for logged-in customers)
  myInquiries: protectedProcedure.query(async ({ ctx }) => {
    const db = await getDb();
    if (!db) throw new Error("Database not available");

    const inquiries = await db
      .select()
      .from(customerInquiries)
      .where(eq(customerInquiries.userId, ctx.user.id))
      .orderBy(desc(customerInquiries.createdAt));

    return inquiries;
  }),
});

