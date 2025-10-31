import { eq, desc } from "drizzle-orm";
import { getDb } from "./db";
import { 
  videos, 
  contentBlocks, 
  mediaLibrary, 
  siteSettings,
  products,
  InsertVideo,
  InsertContentBlock,
  InsertMedia,
  InsertSiteSetting,
  InsertProduct,
} from "../drizzle/schema";

// ==================== VIDEOS ====================

export async function getAllVideos() {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(videos).orderBy(desc(videos.sortOrder), desc(videos.createdAt));
}

export async function getVideosByType(videoType: string) {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(videos).where(eq(videos.videoType, videoType as any));
}

export async function getVideoByModule(moduleId: string) {
  const db = await getDb();
  if (!db) return null;
  const results = await db.select().from(videos).where(eq(videos.moduleId, moduleId)).limit(1);
  return results.length > 0 ? results[0] : null;
}

export async function createVideo(video: InsertVideo) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.insert(videos).values(video);
  return result;
}

export async function updateVideo(id: number, updates: Partial<InsertVideo>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.update(videos).set(updates).where(eq(videos.id, id));
}

export async function deleteVideo(id: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.delete(videos).where(eq(videos.id, id));
}

// ==================== CONTENT BLOCKS ====================

export async function getContentBlock(blockKey: string) {
  const db = await getDb();
  if (!db) return null;
  const results = await db.select().from(contentBlocks).where(eq(contentBlocks.blockKey, blockKey)).limit(1);
  return results.length > 0 ? results[0] : null;
}

export async function getContentBlocksByPage(page: string) {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(contentBlocks).where(eq(contentBlocks.page, page));
}

export async function upsertContentBlock(block: InsertContentBlock) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  await db.insert(contentBlocks).values(block).onDuplicateKeyUpdate({
    set: {
      content: block.content,
      blockType: block.blockType,
      published: block.published,
      updatedAt: new Date(),
    },
  });
}

export async function deleteContentBlock(blockKey: string) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.delete(contentBlocks).where(eq(contentBlocks.blockKey, blockKey));
}

// ==================== MEDIA LIBRARY ====================

export async function getAllMedia() {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(mediaLibrary).orderBy(desc(mediaLibrary.createdAt));
}

export async function getMediaById(id: number) {
  const db = await getDb();
  if (!db) return null;
  const results = await db.select().from(mediaLibrary).where(eq(mediaLibrary.id, id)).limit(1);
  return results.length > 0 ? results[0] : null;
}

export async function createMedia(media: InsertMedia) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.insert(mediaLibrary).values(media);
  return result;
}

export async function updateMedia(id: number, updates: Partial<InsertMedia>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.update(mediaLibrary).set(updates).where(eq(mediaLibrary.id, id));
}

export async function deleteMedia(id: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.delete(mediaLibrary).where(eq(mediaLibrary.id, id));
}

// ==================== SITE SETTINGS ====================

export async function getSetting(settingKey: string) {
  const db = await getDb();
  if (!db) return null;
  const results = await db.select().from(siteSettings).where(eq(siteSettings.settingKey, settingKey)).limit(1);
  return results.length > 0 ? results[0] : null;
}

export async function getSettingsByCategory(category: string) {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(siteSettings).where(eq(siteSettings.category, category));
}

export async function upsertSetting(setting: InsertSiteSetting) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  await db.insert(siteSettings).values(setting).onDuplicateKeyUpdate({
    set: {
      settingValue: setting.settingValue,
      settingType: setting.settingType,
      updatedAt: new Date(),
    },
  });
}

export async function deleteSetting(settingKey: string) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.delete(siteSettings).where(eq(siteSettings.settingKey, settingKey));
}

// ==================== PRODUCTS ====================

export async function getAllProducts() {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(products).orderBy(desc(products.sortOrder), desc(products.createdAt));
}

export async function getProductById(id: number) {
  const db = await getDb();
  if (!db) return null;
  const results = await db.select().from(products).where(eq(products.id, id)).limit(1);
  return results.length > 0 ? results[0] : null;
}

export async function createProduct(product: InsertProduct) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.insert(products).values(product);
  return result;
}

export async function updateProduct(id: number, updates: Partial<InsertProduct>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.update(products).set(updates).where(eq(products.id, id));
}

export async function deleteProduct(id: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.delete(products).where(eq(products.id, id));
}

