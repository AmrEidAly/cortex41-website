import { Request, Response } from 'express';
import multiparty from 'multiparty';
import { promises as fs } from 'fs';
import path from 'path';
import { storagePut } from './storage';
import { getDb } from './db';
import { mediaLibrary } from '../drizzle/schema';

// Helper to generate random suffix for file keys
function randomSuffix() {
  return Math.random().toString(36).substring(2, 15);
}

// Helper to get file extension
function getFileExtension(filename: string) {
  return path.extname(filename).toLowerCase();
}

// Helper to get image dimensions
async function getImageDimensions(filePath: string): Promise<{ width: number; height: number } | null> {
  try {
    const { default: sizeOf } = await import('image-size');
    const dimensions = sizeOf(filePath);
    return { width: dimensions.width || 0, height: dimensions.height || 0 };
  } catch (error) {
    return null;
  }
}

export async function handleFileUpload(req: any, res: any) {
  const form = new multiparty.Form();

  form.parse(req, async (err, fields, files) => {
    if (err) {
      console.error('[Upload] Parse error:', err);
      return res.status(400).json({ error: 'Failed to parse upload' });
    }

    try {
      const uploadedFiles = files.file;
      if (!uploadedFiles || uploadedFiles.length === 0) {
        return res.status(400).json({ error: 'No file uploaded' });
      }

      const file = uploadedFiles[0];
      const originalFilename = file.originalFilename || 'unnamed';
      const fileExtension = getFileExtension(originalFilename);
      const fileType = file.headers['content-type'] || 'application/octet-stream';
      const fileSize = file.size;

      // Read file buffer
      const fileBuffer = await fs.readFile(file.path);

      // Generate S3 key
      const fileKey = `media/${Date.now()}-${randomSuffix()}${fileExtension}`;

      // Upload to S3
      const { url: fileUrl } = await storagePut(fileKey, fileBuffer, fileType);

      // Get image dimensions if it's an image
      let dimensions = null;
      if (fileType.startsWith('image/')) {
        dimensions = await getImageDimensions(file.path);
      }

      // Clean up temp file
      await fs.unlink(file.path);

      // Get user ID from session (assuming it's attached by auth middleware)
      const userId = (req as any).user?.id || 1; // Fallback to 1 for admin

      // Save to database
      const db = await getDb();
      if (!db) {
        throw new Error('Database connection failed');
      }
      
      const result = await db.insert(mediaLibrary).values({
        filename: path.basename(fileKey),
        originalFilename,
        fileUrl,
        fileType,
        fileSize,
        width: dimensions?.width || 0,
        height: dimensions?.height || 0,
        uploadedBy: userId,
      });
      
      const media = result[0] || { id: Date.now() };

      console.log('[Upload] File uploaded successfully');

      return res.json({
        success: true,
        url: fileUrl,
        filename: originalFilename,
      });
    } catch (error) {
      console.error('[Upload] Error:', error);
      return res.status(500).json({
        error: error instanceof Error ? error.message : 'Upload failed',
      });
    }
  });
}

