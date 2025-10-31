import { router, protectedProcedure } from '../_core/trpc';
import { TRPCError } from '@trpc/server';
import { storagePut } from '../storage';
import { getDb } from '../db';
import { mediaLibrary } from '../../drizzle/schema';
import multiparty from 'multiparty';
import { promises as fs } from 'fs';
import path from 'path';

// Helper to generate random suffix for file keys
function randomSuffix() {
  return Math.random().toString(36).substring(2, 15);
}

// Helper to get file extension
function getFileExtension(filename: string) {
  return path.extname(filename).toLowerCase();
}

export const uploadRouter = router({
  uploadMedia: protectedProcedure
    .mutation(async ({ ctx }) => {
      if (ctx.user.role !== 'admin') {
        throw new TRPCError({ code: 'FORBIDDEN', message: 'Admin access required' });
      }

      // This is a placeholder - actual file upload is handled by the Express route
      // See server/_core/app.ts for the /api/upload endpoint
      return { success: true };
    }),
});

