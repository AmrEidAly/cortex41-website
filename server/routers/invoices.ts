import { z } from "zod";
import { eq, desc, and, sql } from "drizzle-orm";
import { adminProcedure, protectedProcedure, router } from "../_core/trpc";
import { getDb } from "../db";
import { invoices, orders, users } from "../../drizzle/schema";
import { sendEmail } from "../services/emailSimple";

// Generate invoice number
function generateInvoiceNumber(): string {
  const year = new Date().getFullYear();
  const month = (new Date().getMonth() + 1).toString().padStart(2, "0");
  const random = Math.floor(Math.random() * 10000).toString().padStart(4, "0");
  return `INV-${year}${month}-${random}`;
}

export const invoicesRouter = router({
  // Create invoice for an order
  create: adminProcedure
    .input(
      z.object({
        orderId: z.number(),
        dueDate: z.string().optional(),
        notes: z.string().optional(),
      })
    )
    .mutation(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new Error("Database not available");

      // Get order details
      const order = await db
        .select()
        .from(orders)
        .where(eq(orders.id, input.orderId))
        .limit(1);

      if (!order[0]) throw new Error("Order not found");

      const invoiceNumber = generateInvoiceNumber();

      await db.insert(invoices).values({
        invoiceNumber,
        orderId: input.orderId,
        userId: order[0].userId,
        status: "draft",
        dueDate: input.dueDate ? new Date(input.dueDate) : null,
        subtotal: order[0].subtotal,
        tax: order[0].tax,
        shipping: order[0].shipping,
        total: order[0].total,
        notes: input.notes || null,
      });

      return { success: true, invoiceNumber };
    }),

  // Get all invoices
  list: adminProcedure
    .input(
      z.object({
        status: z.enum(["draft", "sent", "paid", "overdue", "cancelled"]).optional(),
        limit: z.number().min(1).max(100).default(50),
        offset: z.number().min(0).default(0),
      })
    )
    .query(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new Error("Database not available");

      const conditions = [];
      if (input.status) {
        conditions.push(eq(invoices.status, input.status));
      }

      const whereClause = conditions.length > 0 ? and(...conditions) : undefined;

      const invoiceList = await db
        .select()
        .from(invoices)
        .where(whereClause)
        .orderBy(desc(invoices.createdAt))
        .limit(input.limit)
        .offset(input.offset);

      return invoiceList;
    }),

  // Get invoice by ID
  getById: protectedProcedure
    .input(z.object({ id: z.number() }))
    .query(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new Error("Database not available");

      const invoice = await db
        .select()
        .from(invoices)
        .where(eq(invoices.id, input.id))
        .limit(1);

      if (!invoice[0]) throw new Error("Invoice not found");

      // Check if user has permission to view
      if (ctx.user.role !== "admin" && invoice[0].userId !== ctx.user.id) {
        throw new Error("Unauthorized");
      }

      // Get order details
      const order = await db
        .select()
        .from(orders)
        .where(eq(orders.id, invoice[0].orderId))
        .limit(1);

      // Get customer details
      const customer = await db
        .select()
        .from(users)
        .where(eq(users.id, invoice[0].userId))
        .limit(1);

      return {
        ...invoice[0],
        order: order[0] || null,
        customer: customer[0] || null,
      };
    }),

  // Update invoice status
  updateStatus: adminProcedure
    .input(
      z.object({
        id: z.number(),
        status: z.enum(["draft", "sent", "paid", "overdue", "cancelled"]),
        paidDate: z.string().optional(),
      })
    )
    .mutation(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new Error("Database not available");

      const updateData: any = { status: input.status };
      if (input.status === "paid" && input.paidDate) {
        updateData.paidDate = new Date(input.paidDate);
      }

      await db
        .update(invoices)
        .set(updateData)
        .where(eq(invoices.id, input.id));

      return { success: true };
    }),

  // Send invoice to customer
  send: adminProcedure
    .input(z.object({ id: z.number() }))
    .mutation(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new Error("Database not available");

      // Get invoice details
      const invoice = await db
        .select()
        .from(invoices)
        .where(eq(invoices.id, input.id))
        .limit(1);

      if (!invoice[0]) throw new Error("Invoice not found");

      // Get customer details
      const customer = await db
        .select()
        .from(users)
        .where(eq(users.id, invoice[0].userId))
        .limit(1);

      if (!customer[0] || !customer[0].email) {
        throw new Error("Customer email not found");
      }

      // Get order details
      const order = await db
        .select()
        .from(orders)
        .where(eq(orders.id, invoice[0].orderId))
        .limit(1);

      // Send invoice email
      await sendEmail({
        to: customer[0].email,
        subject: `Invoice ${invoice[0].invoiceNumber} from Cortex41`,
        html: `
          <h2>Invoice ${invoice[0].invoiceNumber}</h2>
          <p>Dear ${customer[0].name || "Customer"},</p>
          <p>Please find your invoice details below:</p>
          
          <table style="width: 100%; border-collapse: collapse; margin: 20px 0;">
            <tr>
              <td style="padding: 10px; border: 1px solid #ddd;"><strong>Invoice Number:</strong></td>
              <td style="padding: 10px; border: 1px solid #ddd;">${invoice[0].invoiceNumber}</td>
            </tr>
            <tr>
              <td style="padding: 10px; border: 1px solid #ddd;"><strong>Order Number:</strong></td>
              <td style="padding: 10px; border: 1px solid #ddd;">${order[0]?.orderNumber || "N/A"}</td>
            </tr>
            <tr>
              <td style="padding: 10px; border: 1px solid #ddd;"><strong>Date:</strong></td>
              <td style="padding: 10px; border: 1px solid #ddd;">${new Date(invoice[0].createdAt).toLocaleDateString()}</td>
            </tr>
            ${invoice[0].dueDate ? `
            <tr>
              <td style="padding: 10px; border: 1px solid #ddd;"><strong>Due Date:</strong></td>
              <td style="padding: 10px; border: 1px solid #ddd;">${new Date(invoice[0].dueDate).toLocaleDateString()}</td>
            </tr>
            ` : ""}
          </table>

          <h3>Amount Due</h3>
          <table style="width: 100%; border-collapse: collapse; margin: 20px 0;">
            <tr>
              <td style="padding: 10px; border: 1px solid #ddd;">Subtotal:</td>
              <td style="padding: 10px; border: 1px solid #ddd; text-align: right;">$${(invoice[0].subtotal / 100).toFixed(2)}</td>
            </tr>
            <tr>
              <td style="padding: 10px; border: 1px solid #ddd;">Tax:</td>
              <td style="padding: 10px; border: 1px solid #ddd; text-align: right;">$${(invoice[0].tax / 100).toFixed(2)}</td>
            </tr>
            <tr>
              <td style="padding: 10px; border: 1px solid #ddd;">Shipping:</td>
              <td style="padding: 10px; border: 1px solid #ddd; text-align: right;">$${(invoice[0].shipping / 100).toFixed(2)}</td>
            </tr>
            <tr style="font-weight: bold; background: #f5f5f5;">
              <td style="padding: 10px; border: 1px solid #ddd;">Total:</td>
              <td style="padding: 10px; border: 1px solid #ddd; text-align: right;">$${(invoice[0].total / 100).toFixed(2)}</td>
            </tr>
          </table>

          ${invoice[0].notes ? `
          <p><strong>Notes:</strong></p>
          <p>${invoice[0].notes}</p>
          ` : ""}

          <p>Thank you for your business!</p>
        `,
      });

      // Update invoice status
      await db
        .update(invoices)
        .set({ 
          status: "sent",
          sentAt: new Date(),
        })
        .where(eq(invoices.id, input.id));

      return { success: true };
    }),

  // Get my invoices (for customers)
  myInvoices: protectedProcedure.query(async ({ ctx }) => {
    const db = await getDb();
    if (!db) throw new Error("Database not available");

    return await db
      .select()
      .from(invoices)
      .where(eq(invoices.userId, ctx.user.id))
      .orderBy(desc(invoices.createdAt));
  }),

  // Get invoice statistics
  getStats: adminProcedure.query(async () => {
    const db = await getDb();
    if (!db) throw new Error("Database not available");

    const totalInvoices = await db
      .select({ count: sql<number>`count(*)` })
      .from(invoices);

    const paidInvoices = await db
      .select({ count: sql<number>`count(*)` })
      .from(invoices)
      .where(eq(invoices.status, "paid"));

    const overdueInvoices = await db
      .select({ count: sql<number>`count(*)` })
      .from(invoices)
      .where(eq(invoices.status, "overdue"));

    const totalRevenue = await db
      .select({ sum: sql<number>`sum(${invoices.total})` })
      .from(invoices)
      .where(eq(invoices.status, "paid"));

    const pendingRevenue = await db
      .select({ sum: sql<number>`sum(${invoices.total})` })
      .from(invoices)
      .where(eq(invoices.status, "sent"));

    return {
      total: totalInvoices[0]?.count || 0,
      paid: paidInvoices[0]?.count || 0,
      overdue: overdueInvoices[0]?.count || 0,
      totalRevenue: totalRevenue[0]?.sum || 0,
      pendingRevenue: pendingRevenue[0]?.sum || 0,
    };
  }),

  // Generate PDF invoice (returns HTML for now, can be converted to PDF client-side)
  generatePDF: protectedProcedure
    .input(z.object({ id: z.number() }))
    .query(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new Error("Database not available");

      const invoice = await db
        .select()
        .from(invoices)
        .where(eq(invoices.id, input.id))
        .limit(1);

      if (!invoice[0]) throw new Error("Invoice not found");

      // Check permission
      if (ctx.user.role !== "admin" && invoice[0].userId !== ctx.user.id) {
        throw new Error("Unauthorized");
      }

      const customer = await db
        .select()
        .from(users)
        .where(eq(users.id, invoice[0].userId))
        .limit(1);

      const order = await db
        .select()
        .from(orders)
        .where(eq(orders.id, invoice[0].orderId))
        .limit(1);

      // Return invoice data for PDF generation on client
      return {
        invoice: invoice[0],
        customer: customer[0],
        order: order[0],
      };
    }),
});

