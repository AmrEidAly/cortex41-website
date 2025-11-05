import { z } from "zod";
import { eq, desc, like, or, and, sql } from "drizzle-orm";
import { adminProcedure, protectedProcedure, router } from "../_core/trpc";
import { getDb } from "../db";
import { users, customerActivityLog, customerInquiries } from "../../drizzle/schema";

export const customersRouter = router({
  // Get all customers with filtering and pagination
  list: adminProcedure
    .input(
      z.object({
        search: z.string().optional(),
        segment: z.string().optional(),
        limit: z.number().min(1).max(100).default(50),
        offset: z.number().min(0).default(0),
        sortBy: z.enum(["createdAt", "lastOrderDate", "lifetimeValue", "totalOrders"]).default("createdAt"),
        sortOrder: z.enum(["asc", "desc"]).default("desc"),
      })
    )
    .query(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new Error("Database not available");

      const conditions = [];
      
      if (input.search) {
        conditions.push(
          or(
            like(users.name, `%${input.search}%`),
            like(users.email, `%${input.search}%`),
            like(users.company, `%${input.search}%`)
          )
        );
      }

      if (input.segment) {
        conditions.push(eq(users.segment, input.segment));
      }

      const whereClause = conditions.length > 0 ? and(...conditions) : undefined;

      const orderByColumn = {
        createdAt: users.createdAt,
        lastOrderDate: users.lastOrderDate,
        lifetimeValue: users.lifetimeValue,
        totalOrders: users.totalOrders,
      }[input.sortBy];

      const orderBy = input.sortOrder === "desc" ? desc(orderByColumn) : orderByColumn;

      const customers = await db
        .select()
        .from(users)
        .where(whereClause)
        .orderBy(orderBy)
        .limit(input.limit)
        .offset(input.offset);

      const totalCount = await db
        .select({ count: sql<number>`count(*)` })
        .from(users)
        .where(whereClause);

      return {
        customers,
        total: totalCount[0]?.count || 0,
        hasMore: input.offset + input.limit < (totalCount[0]?.count || 0),
      };
    }),

  // Get customer by ID with full details
  getById: adminProcedure
    .input(z.object({ id: z.number() }))
    .query(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new Error("Database not available");

      const customer = await db
        .select()
        .from(users)
        .where(eq(users.id, input.id))
        .limit(1);

      if (!customer[0]) throw new Error("Customer not found");

      // Get activity log
      const activities = await db
        .select()
        .from(customerActivityLog)
        .where(eq(customerActivityLog.userId, input.id))
        .orderBy(desc(customerActivityLog.createdAt))
        .limit(50);

      // Get inquiries
      const inquiries = await db
        .select()
        .from(customerInquiries)
        .where(eq(customerInquiries.userId, input.id))
        .orderBy(desc(customerInquiries.createdAt))
        .limit(20);

      return {
        ...customer[0],
        activities,
        inquiries,
      };
    }),

  // Update customer information
  update: adminProcedure
    .input(
      z.object({
        id: z.number(),
        name: z.string().optional(),
        email: z.string().email().optional(),
        phone: z.string().optional(),
        company: z.string().optional(),
        tags: z.array(z.string()).optional(),
        segment: z.string().optional(),
        notes: z.string().optional(),
        source: z.string().optional(),
      })
    )
    .mutation(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new Error("Database not available");

      const updateData: any = {};
      if (input.name !== undefined) updateData.name = input.name;
      if (input.email !== undefined) updateData.email = input.email;
      if (input.phone !== undefined) updateData.phone = input.phone;
      if (input.company !== undefined) updateData.company = input.company;
      if (input.tags !== undefined) updateData.tags = JSON.stringify(input.tags);
      if (input.segment !== undefined) updateData.segment = input.segment;
      if (input.notes !== undefined) updateData.notes = input.notes;
      if (input.source !== undefined) updateData.source = input.source;

      await db
        .update(users)
        .set(updateData)
        .where(eq(users.id, input.id));

      // Log activity
      await db.insert(customerActivityLog).values({
        userId: input.id,
        activityType: "profile_updated",
        activityDescription: "Customer profile updated by admin",
        metadata: JSON.stringify(updateData),
      });

      return { success: true };
    }),

  // Add customer note
  addNote: adminProcedure
    .input(
      z.object({
        id: z.number(),
        note: z.string(),
      })
    )
    .mutation(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new Error("Database not available");

      const customer = await db
        .select()
        .from(users)
        .where(eq(users.id, input.id))
        .limit(1);

      if (!customer[0]) throw new Error("Customer not found");

      const existingNotes = customer[0].notes || "";
      const timestamp = new Date().toISOString();
      const newNote = `[${timestamp}] ${input.note}`;
      const updatedNotes = existingNotes ? `${existingNotes}\n\n${newNote}` : newNote;

      await db
        .update(users)
        .set({ notes: updatedNotes })
        .where(eq(users.id, input.id));

      // Log activity
      await db.insert(customerActivityLog).values({
        userId: input.id,
        activityType: "note_added",
        activityDescription: "Admin added a note",
        metadata: JSON.stringify({ note: input.note }),
      });

      return { success: true };
    }),

  // Get customer statistics
  getStats: adminProcedure.query(async () => {
    const db = await getDb();
    if (!db) throw new Error("Database not available");

    const totalCustomers = await db
      .select({ count: sql<number>`count(*)` })
      .from(users);

    const newThisMonth = await db
      .select({ count: sql<number>`count(*)` })
      .from(users)
      .where(sql`${users.createdAt} >= DATE_SUB(NOW(), INTERVAL 30 DAY)`);

    const withOrders = await db
      .select({ count: sql<number>`count(*)` })
      .from(users)
      .where(sql`${users.totalOrders} > 0`);

    const totalLTV = await db
      .select({ sum: sql<number>`sum(${users.lifetimeValue})` })
      .from(users);

    const avgLTV = await db
      .select({ avg: sql<number>`avg(${users.lifetimeValue})` })
      .from(users)
      .where(sql`${users.totalOrders} > 0`);

    return {
      totalCustomers: totalCustomers[0]?.count || 0,
      newThisMonth: newThisMonth[0]?.count || 0,
      withOrders: withOrders[0]?.count || 0,
      totalRevenue: totalLTV[0]?.sum || 0,
      averageLTV: avgLTV[0]?.avg || 0,
    };
  }),

  // Get customer segments
  getSegments: adminProcedure.query(async () => {
    const db = await getDb();
    if (!db) throw new Error("Database not available");

    const segments = await db
      .select({
        segment: users.segment,
        count: sql<number>`count(*)`,
      })
      .from(users)
      .where(sql`${users.segment} IS NOT NULL`)
      .groupBy(users.segment);

    return segments;
  }),

  // Log customer activity
  logActivity: protectedProcedure
    .input(
      z.object({
        activityType: z.string(),
        activityDescription: z.string(),
        metadata: z.record(z.any()).optional(),
        ipAddress: z.string().optional(),
        userAgent: z.string().optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new Error("Database not available");

      await db.insert(customerActivityLog).values({
        userId: ctx.user.id,
        activityType: input.activityType,
        activityDescription: input.activityDescription,
        metadata: input.metadata ? JSON.stringify(input.metadata) : null,
        ipAddress: input.ipAddress || null,
        userAgent: input.userAgent || null,
      });

      return { success: true };
    }),

  // Export customers to CSV
  export: adminProcedure
    .input(
      z.object({
        format: z.enum(["csv", "excel"]),
        segment: z.string().optional(),
        dateFrom: z.string().optional(),
        dateTo: z.string().optional(),
      })
    )
    .mutation(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new Error("Database not available");

      const conditions = [];
      
      if (input.segment) {
        conditions.push(eq(users.segment, input.segment));
      }

      if (input.dateFrom) {
        conditions.push(sql`${users.createdAt} >= ${input.dateFrom}`);
      }

      if (input.dateTo) {
        conditions.push(sql`${users.createdAt} <= ${input.dateTo}`);
      }

      const whereClause = conditions.length > 0 ? and(...conditions) : undefined;

      const customers = await db
        .select()
        .from(users)
        .where(whereClause)
        .orderBy(desc(users.createdAt));

      // Return customer data for client-side export
      return {
        customers: customers.map(c => ({
          id: c.id,
          name: c.name || "",
          email: c.email || "",
          phone: c.phone || "",
          company: c.company || "",
          segment: c.segment || "",
          totalOrders: c.totalOrders,
          lifetimeValue: (c.lifetimeValue / 100).toFixed(2),
          averageOrderValue: (c.averageOrderValue / 100).toFixed(2),
          lastOrderDate: c.lastOrderDate?.toISOString() || "",
          source: c.source || "",
          createdAt: c.createdAt.toISOString(),
        })),
      };
    }),
});

