import type { DbInstance } from '../db/connection.js';
import { createKB, getKBMeta } from '../services/kb-service.js';
import { importKB } from '../services/import-service.js';
import { demoKBData } from './demo-kb-data.js';

/**
 * Seed database with demo knowledge base
 * Idempotent - skips if "default" KB already exists
 */
export async function seedDemoKB(db: DbInstance): Promise<void> {
  const kbId = 'default';

  // Check if KB already exists
  const existing = getKBMeta(db, kbId);
  if (existing) {
    console.log('Demo KB "default" already exists, skipping seed');
    return;
  }

  // Create KB
  createKB(db, kbId, 'AcmeTech Knowledge Base');

  // Import demo data
  await importKB(db, kbId, demoKBData, 'json');

  console.log('Demo KB "default" seeded successfully');
}
