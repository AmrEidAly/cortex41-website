import { int, mysqlEnum, mysqlTable, text, timestamp, varchar, boolean, decimal } from "drizzle-orm/mysql-core";

/**
 * Core user table backing auth flow.
 */
export const users = mysqlTable("users", {
  id: int("id").autoincrement().primaryKey(),
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
  phone: varchar("phone", { length: 50 }),
  company: varchar("company", { length: 255 }),
  tags: text("tags"), // JSON array of customer tags
  segment: varchar("segment", { length: 100 }), // Customer segment (VIP, Regular, New, etc.)
  notes: text("notes"), // Internal notes about customer
  lifetimeValue: int("lifetimeValue").default(0).notNull(), // Total spent in cents
  totalOrders: int("totalOrders").default(0).notNull(),
  averageOrderValue: int("averageOrderValue").default(0).notNull(), // In cents
  lastOrderDate: timestamp("lastOrderDate"),
  source: varchar("source", { length: 100 }), // How they found us (Google, Social, Referral, etc.)
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

// Import customer management tables
export * from './customer_tables';

/**
 * Use Cases - Custom Post Type for different industry solutions
 */
export const useCases = mysqlTable("use_cases", {
  id: int("id").autoincrement().primaryKey(),
  slug: varchar("slug", { length: 255 }).notNull().unique(),
  title: varchar("title", { length: 255 }).notNull(),
  description: text("description").notNull(),
  industry: varchar("industry", { length: 100 }).notNull(), // Office, Retail, Hotels, Factories, Construction
  keyFeatures: text("keyFeatures").notNull(), // JSON array of features
  benefits: text("benefits").notNull(), // JSON array of benefits
  imageUrl: varchar("imageUrl", { length: 500 }),
  published: boolean("published").default(true).notNull(),
  sortOrder: int("sortOrder").default(0).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type UseCase = typeof useCases.$inferSelect;
export type InsertUseCase = typeof useCases.$inferInsert;

/**
 * Products - Starter Kits and other offerings
 */
export const products = mysqlTable("products", {
  id: int("id").autoincrement().primaryKey(),
  slug: varchar("slug", { length: 255 }).notNull().unique(),
  name: varchar("name", { length: 255 }).notNull(),
  description: text("description").notNull(),
  shortDescription: text("shortDescription"),
  price: int("price").notNull(), // Price in cents
  compareAtPrice: int("compareAtPrice"), // Original price for discount display
  licenseCount: int("licenseCount").notNull(), // 5 or 10 licenses
  maintenanceFeeYearly: int("maintenanceFeeYearly").notNull(), // Yearly maintenance in cents
  features: text("features").notNull(), // JSON array of features
  imageUrl: varchar("imageUrl", { length: 500 }),
  videoUrl: varchar("videoUrl", { length: 500 }), // Looping product video URL
  galleryImages: text("galleryImages"), // JSON array of image URLs
  stockQuantity: int("stockQuantity").default(0),
  published: boolean("published").default(true).notNull(),
  featured: boolean("featured").default(false).notNull(),
  sortOrder: int("sortOrder").default(0).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Product = typeof products.$inferSelect;
export type InsertProduct = typeof products.$inferInsert;

/**
 * Blog Posts
 */
export const blogPosts = mysqlTable("blog_posts", {
  id: int("id").autoincrement().primaryKey(),
  slug: varchar("slug", { length: 255 }).notNull().unique(),
  title: varchar("title", { length: 255 }).notNull(),
  excerpt: text("excerpt"),
  content: text("content").notNull(),
  featuredImageUrl: varchar("featuredImageUrl", { length: 500 }),
  authorId: int("authorId").notNull(),
  category: varchar("category", { length: 100 }),
  tags: text("tags"), // JSON array of tags
  published: boolean("published").default(false).notNull(),
  publishedAt: timestamp("publishedAt"),
  viewCount: int("viewCount").default(0).notNull(),
  // Social media auto-posting
  autoPostToSocial: boolean("autoPostToSocial").default(false).notNull(),
  socialPostStatus: text("socialPostStatus"), // JSON object with platform statuses
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type BlogPost = typeof blogPosts.$inferSelect;
export type InsertBlogPost = typeof blogPosts.$inferInsert;

/**
 * Blog Comments - User comments on blog posts
 */
export const blogComments = mysqlTable("blog_comments", {
  id: int("id").autoincrement().primaryKey(),
  postId: int("postId").notNull(),
  userId: int("userId"),
  authorName: varchar("authorName", { length: 255 }).notNull(),
  authorEmail: varchar("authorEmail", { length: 320 }).notNull(),
  content: text("content").notNull(),
  approved: boolean("approved").default(false).notNull(),
  parentCommentId: int("parentCommentId"), // For threaded replies
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type BlogComment = typeof blogComments.$inferSelect;
export type InsertBlogComment = typeof blogComments.$inferInsert;

/**
 * Orders - E-commerce orders
 */
export const orders = mysqlTable("orders", {
  id: int("id").autoincrement().primaryKey(),
  orderNumber: varchar("orderNumber", { length: 50 }).notNull().unique(),
  userId: int("userId").notNull(),
  status: mysqlEnum("status", ["pending", "processing", "shipped", "delivered", "completed", "cancelled", "refunded"]).default("pending").notNull(),
  subtotal: int("subtotal").notNull(), // Amount in cents
  tax: int("tax").default(0).notNull(),
  shipping: int("shipping").default(0).notNull(),
  total: int("total").notNull(),
  currency: varchar("currency", { length: 3 }).default("USD").notNull(),
  paymentMethod: varchar("paymentMethod", { length: 50 }),
  paymentStatus: mysqlEnum("paymentStatus", ["pending", "paid", "failed", "refunded"]).default("pending").notNull(),
  stripePaymentIntentId: varchar("stripePaymentIntentId", { length: 255 }),
  shippingAddress: text("shippingAddress"), // JSON object
  billingAddress: text("billingAddress"), // JSON object
  customerNotes: text("customerNotes"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Order = typeof orders.$inferSelect;
export type InsertOrder = typeof orders.$inferInsert;

/**
 * Order Items - Line items for each order
 */
export const orderItems = mysqlTable("order_items", {
  id: int("id").autoincrement().primaryKey(),
  orderId: int("orderId").notNull(),
  productId: int("productId").notNull(),
  productName: varchar("productName", { length: 255 }).notNull(),
  quantity: int("quantity").notNull(),
  price: int("price").notNull(), // Price per unit in cents
  total: int("total").notNull(), // Total for this line item in cents
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type OrderItem = typeof orderItems.$inferSelect;
export type InsertOrderItem = typeof orderItems.$inferInsert;

/**
 * Subscriptions - For maintenance fees
 */
export const subscriptions = mysqlTable("subscriptions", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  productId: int("productId").notNull(),
  orderId: int("orderId"), // Original order that created this subscription
  status: mysqlEnum("status", ["active", "cancelled", "expired", "past_due"]).default("active").notNull(),
  stripeSubscriptionId: varchar("stripeSubscriptionId", { length: 255 }),
  currentPeriodStart: timestamp("currentPeriodStart").notNull(),
  currentPeriodEnd: timestamp("currentPeriodEnd").notNull(),
  cancelAtPeriodEnd: boolean("cancelAtPeriodEnd").default(false).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Subscription = typeof subscriptions.$inferSelect;
export type InsertSubscription = typeof subscriptions.$inferInsert;

/**
 * Newsletter Subscribers
 */
export const newsletterSubscribers = mysqlTable("newsletter_subscribers", {
  id: int("id").autoincrement().primaryKey(),
  email: varchar("email", { length: 320 }).notNull().unique(),
  name: varchar("name", { length: 255 }),
  status: mysqlEnum("status", ["subscribed", "unsubscribed"]).default("subscribed").notNull(),
  subscribedAt: timestamp("subscribedAt").defaultNow().notNull(),
  unsubscribedAt: timestamp("unsubscribedAt"),
});

export type NewsletterSubscriber = typeof newsletterSubscribers.$inferSelect;
export type InsertNewsletterSubscriber = typeof newsletterSubscribers.$inferInsert;

/**
 * Contact Form Submissions
 */
export const contactSubmissions = mysqlTable("contact_submissions", {
  id: int("id").autoincrement().primaryKey(),
  name: varchar("name", { length: 255 }).notNull(),
  email: varchar("email", { length: 320 }).notNull(),
  phone: varchar("phone", { length: 50 }),
  company: varchar("company", { length: 255 }),
  inquiryType: varchar("inquiryType", { length: 100 }), // General, Demo, Pricing, Support
  module: varchar("module", { length: 100 }), // Which product/module they're interested in
  message: text("message").notNull(),
  submissionType: varchar("submissionType", { length: 50 }).notNull(), // "contact", "booking", "get-started"
  status: mysqlEnum("status", ["new", "read", "responded", "archived"]).default("new").notNull(),
  webhookSent: boolean("webhookSent").default(false).notNull(),
  webhookResponse: text("webhookResponse"), // Store webhook response for debugging
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type ContactSubmission = typeof contactSubmissions.$inferSelect;
export type InsertContactSubmission = typeof contactSubmissions.$inferInsert;

/**
 * Shopping Cart
 */
export const cartItems = mysqlTable("cart_items", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId"),
  sessionId: varchar("sessionId", { length: 255 }), // For guest users
  productId: int("productId").notNull(),
  quantity: int("quantity").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type CartItem = typeof cartItems.$inferSelect;
export type InsertCartItem = typeof cartItems.$inferInsert;

/**
 * Videos - Manage all video content across the site
 */
export const videos = mysqlTable("videos", {
  id: int("id").autoincrement().primaryKey(),
  title: varchar("title", { length: 255 }).notNull(),
  description: text("description"),
  videoUrl: varchar("videoUrl", { length: 500 }).notNull(),
  thumbnailUrl: varchar("thumbnailUrl", { length: 500 }),
  videoType: mysqlEnum("videoType", ["hero", "module", "testimonial", "case_study", "other"]).default("other").notNull(),
  moduleId: varchar("moduleId", { length: 100 }), // workplace, clinic, access, retail
  duration: int("duration"), // Duration in seconds
  tags: text("tags"), // JSON array of AI-generated and manual tags
  published: boolean("published").default(true).notNull(),
  sortOrder: int("sortOrder").default(0).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Video = typeof videos.$inferSelect;
export type InsertVideo = typeof videos.$inferInsert;

/**
 * Content Blocks - Editable text sections throughout the site
 */
export const contentBlocks = mysqlTable("content_blocks", {
  id: int("id").autoincrement().primaryKey(),
  blockKey: varchar("blockKey", { length: 255 }).notNull().unique(), // e.g., "hero_title", "hero_subtitle"
  blockType: mysqlEnum("blockType", ["text", "html", "markdown"]).default("text").notNull(),
  content: text("content").notNull(),
  page: varchar("page", { length: 100 }).notNull(), // home, about, contact, etc.
  section: varchar("section", { length: 100 }), // hero, stats, cta, etc.
  published: boolean("published").default(true).notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type ContentBlock = typeof contentBlocks.$inferSelect;
export type InsertContentBlock = typeof contentBlocks.$inferInsert;

/**
 * Media Library - All uploaded images and files
 */
export const mediaLibrary = mysqlTable("media_library", {
  id: int("id").autoincrement().primaryKey(),
  filename: varchar("filename", { length: 255 }).notNull(),
  originalFilename: varchar("originalFilename", { length: 255 }).notNull(),
  fileUrl: varchar("fileUrl", { length: 500 }).notNull(),
  fileType: varchar("fileType", { length: 50 }).notNull(), // image/jpeg, video/mp4, etc.
  fileSize: int("fileSize").notNull(), // Size in bytes
  width: int("width"),
  height: int("height"),
  uploadedBy: int("uploadedBy").notNull(),
  alt: text("alt"),
  caption: text("caption"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type Media = typeof mediaLibrary.$inferSelect;
export type InsertMedia = typeof mediaLibrary.$inferInsert;

/**
 * Site Settings - Global configuration
 */
export const siteSettings = mysqlTable("site_settings", {
  id: int("id").autoincrement().primaryKey(),
  settingKey: varchar("settingKey", { length: 255 }).notNull().unique(),
  settingValue: text("settingValue").notNull(),
  settingType: mysqlEnum("settingType", ["string", "number", "boolean", "json"]).default("string").notNull(),
  category: varchar("category", { length: 100 }).notNull(), // branding, colors, social, contact
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type SiteSetting = typeof siteSettings.$inferSelect;
export type InsertSiteSetting = typeof siteSettings.$inferInsert;

/**
 * API Settings - Store API keys and credentials securely
 */
export const apiSettings = mysqlTable("api_settings", {
  id: int("id").autoincrement().primaryKey(),
  apiProvider: varchar("apiProvider", { length: 100 }).notNull(), // google, stripe, sendgrid, etc.
  apiKey: text("apiKey").notNull(), // Encrypted API key
  apiSecret: text("apiSecret"), // Optional secret key
  isActive: boolean("isActive").default(true).notNull(),
  lastValidated: timestamp("lastValidated"),
  validationStatus: mysqlEnum("validationStatus", ["valid", "invalid", "expired", "unknown"]).default("unknown").notNull(),
  metadata: text("metadata"), // JSON object for additional settings
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type APISetting = typeof apiSettings.$inferSelect;
export type InsertAPISetting = typeof apiSettings.$inferInsert;

// Import CMS tables - Reusable Content Management System
export * from './cms_schema';
export type { CMSPage, InsertCMSPage, CMSContentBlock, InsertCMSContentBlock, CMSTemplate, InsertCMSTemplate, CMSSite, InsertCMSSite, CMSMediaAsset, InsertCMSMediaAsset, CMSRevision, InsertCMSRevision, Translation, InsertTranslation, SupportedLanguage, InsertSupportedLanguage, TranslationStat, InsertTranslationStat } from './cms_schema';

