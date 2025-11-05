import { eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import { sendWelcomeEmail } from './services/emailSimple';
import {
  InsertUser,
  users,
  newsletterSubscribers,
  InsertNewsletterSubscriber,
  useCases,
  InsertUseCase,
  products,
  InsertProduct,
  blogPosts,
  InsertBlogPost,
  orders,
  InsertOrder,
  orderItems,
  InsertOrderItem,
  subscriptions,
  InsertSubscription,
  contactSubmissions,
  InsertContactSubmission,
  cartItems,
  InsertCartItem,
} from "../drizzle/schema";
import { ENV } from './_core/env';

let _db: ReturnType<typeof drizzle> | null = null;

// Lazily create the drizzle instance so local tooling can run without a DB.
export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) {
    throw new Error("User openId is required for upsert");
  }

  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot upsert user: database not available");
    return;
  }

  try {
    const values: InsertUser = {
      openId: user.openId,
    };
    const updateSet: Record<string, unknown> = {};

    const textFields = ["name", "email", "loginMethod", "phone", "company"] as const;
    type TextField = (typeof textFields)[number];

    const assignNullable = (field: TextField) => {
      const value = user[field];
      if (value === undefined) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    };

    textFields.forEach(assignNullable);

    if (user.lastSignedIn !== undefined) {
      values.lastSignedIn = user.lastSignedIn;
      updateSet.lastSignedIn = user.lastSignedIn;
    }
    if (user.role !== undefined) {
      values.role = user.role;
      updateSet.role = user.role;
    } else if (user.openId === ENV.ownerOpenId) {
      values.role = 'admin';
      updateSet.role = 'admin';
    }

    if (!values.lastSignedIn) {
      values.lastSignedIn = new Date();
    }

    if (Object.keys(updateSet).length === 0) {
      updateSet.lastSignedIn = new Date();
    }

    // Check if this is a new user (for welcome email)
    const existingUser = await db.select().from(users).where(eq(users.openId, user.openId)).limit(1);
    const isNewUser = existingUser.length === 0;

    await db.insert(users).values(values).onDuplicateKeyUpdate({
      set: updateSet,
    });

    // Send welcome email to new users
    if (isNewUser && user.email && user.name) {
      await sendWelcomeEmail({
        customerName: user.name,
        customerEmail: user.email,
      });
    }
  } catch (error) {
    console.error("[Database] Failed to upsert user:", error);
    throw error;
  }
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get user: database not available");
    return undefined;
  }

  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);

  return result.length > 0 ? result[0] : undefined;
}

// Newsletter Subscribers
export async function subscribeToNewsletter(data: InsertNewsletterSubscriber) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db.insert(newsletterSubscribers).values(data).onDuplicateKeyUpdate({
    set: { status: "subscribed", subscribedAt: new Date() },
  });
}

// Use Cases
export async function getAllUseCases() {
  const db = await getDb();
  if (!db) return [];

  return db.select().from(useCases).where(eq(useCases.published, true)).orderBy(useCases.sortOrder);
}

export async function getUseCaseBySlug(slug: string) {
  const db = await getDb();
  if (!db) return undefined;

  const result = await db.select().from(useCases).where(eq(useCases.slug, slug)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function createUseCase(data: InsertUseCase) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db.insert(useCases).values(data);
}

// Products
export async function getAllProducts() {
  const db = await getDb();
  if (!db) return [];

  return db.select().from(products).where(eq(products.published, true)).orderBy(products.sortOrder);
}

export async function getProductBySlug(slug: string) {
  const db = await getDb();
  if (!db) return undefined;

  const result = await db.select().from(products).where(eq(products.slug, slug)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function getProductById(id: number) {
  const db = await getDb();
  if (!db) return undefined;

  const result = await db.select().from(products).where(eq(products.id, id)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function createProduct(data: InsertProduct) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db.insert(products).values(data);
}

// Blog Posts
export async function getAllBlogPosts(limit?: number) {
  const db = await getDb();
  if (!db) return [];

  let query = db.select().from(blogPosts).where(eq(blogPosts.published, true)).orderBy(desc(blogPosts.publishedAt));
  
  if (limit) {
    query = query.limit(limit) as any;
  }

  return query;
}

export async function getBlogPostBySlug(slug: string) {
  const db = await getDb();
  if (!db) return undefined;

  const result = await db.select().from(blogPosts).where(eq(blogPosts.slug, slug)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function createBlogPost(data: InsertBlogPost) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db.insert(blogPosts).values(data);
}

export async function updateBlogPost(id: number, data: Partial<InsertBlogPost>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db.update(blogPosts)
    .set(data)
    .where(eq(blogPosts.id, id));
}

export async function deleteBlogPost(id: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db.delete(blogPosts).where(eq(blogPosts.id, id));
}

// Contact Submissions
export async function createContactSubmission(data: InsertContactSubmission) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const result = await db.insert(contactSubmissions).values(data);
  return { id: Number(result.insertId), ...data };
}

export async function getAllContactSubmissions() {
  const db = await getDb();
  if (!db) return [];

  return db.select().from(contactSubmissions).orderBy(desc(contactSubmissions.createdAt));
}

export async function updateContactSubmissionStatus(id: number, status: 'new' | 'read' | 'responded' | 'archived') {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db.update(contactSubmissions)
    .set({ status })
    .where(eq(contactSubmissions.id, id));
}

export async function updateContactSubmissionWebhookStatus(id: number, sent: boolean, response: string) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db.update(contactSubmissions)
    .set({ 
      webhookSent: sent,
      webhookResponse: response 
    })
    .where(eq(contactSubmissions.id, id));
}

// Cart Items
export async function getCartItems(userId?: number, sessionId?: string) {
  const db = await getDb();
  if (!db) return [];

  const condition = userId 
    ? eq(cartItems.userId, userId)
    : sessionId 
      ? eq(cartItems.sessionId, sessionId)
      : undefined;

  if (!condition) return [];

  return db.select().from(cartItems).where(condition);
}

export async function addToCart(data: InsertCartItem) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db.insert(cartItems).values(data);
}

export async function removeFromCart(id: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db.delete(cartItems).where(eq(cartItems.id, id));
}

export async function clearCart(userId?: number, sessionId?: string) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const condition = userId 
    ? eq(cartItems.userId, userId)
    : sessionId 
      ? eq(cartItems.sessionId, sessionId)
      : undefined;

  if (!condition) return;

  await db.delete(cartItems).where(condition);
}

