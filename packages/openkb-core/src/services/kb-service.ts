import { eq } from 'drizzle-orm';
import type { DbInstance } from '../db/connection.js';
import { knowledgeBases, sections, entries, changes, sources } from '../db/tables.js';
import { trackChange } from './change-tracker.js';
import { deindexKB } from './search-service.js';
import type { KBDataV1 } from '../schema/kb-schema-v1.js';
import { SCHEMA_VERSION } from '../schema/kb-schema-v1.js';

export interface KBMetadata {
  id: string;
  name: string;
  schemaVersion: string;
  createdAt: Date;
  updatedAt: Date;
}

/**
 * Create a new knowledge base
 */
export function createKB(db: DbInstance, id: string, name: string): void {
  const now = new Date();

  db.insert(knowledgeBases).values({
    id,
    name,
    schemaVersion: SCHEMA_VERSION,
    createdAt: now,
    updatedAt: now,
  }).run();

  trackChange(db, id, 'create', null, `Created KB: ${name}`);
}

/**
 * Get a knowledge base with all sections assembled into Schema v1 shape
 */
export function getKB(db: DbInstance, id: string): KBDataV1 | null {
  const kb = db.select().from(knowledgeBases).where(eq(knowledgeBases.id, id)).get();

  if (!kb) {
    return null;
  }

  const kbSections = db.select().from(sections).where(eq(sections.kbId, id)).all();

  const data: Record<string, unknown> = {};

  for (const section of kbSections) {
    try {
      data[section.key] = JSON.parse(section.content);
    } catch {
      data[section.key] = section.content;
    }
  }

  return data as KBDataV1;
}

/**
 * Get knowledge base metadata only (without full content)
 */
export function getKBMeta(db: DbInstance, id: string): KBMetadata | null {
  const kb = db.select().from(knowledgeBases).where(eq(knowledgeBases.id, id)).get();

  if (!kb) {
    return null;
  }

  return {
    id: kb.id,
    name: kb.name,
    schemaVersion: kb.schemaVersion,
    createdAt: kb.createdAt,
    updatedAt: kb.updatedAt,
  };
}

/**
 * Delete a knowledge base and all related records (cascade)
 * Wrapped in a transaction for atomicity
 */
export function deleteKB(db: DbInstance, id: string): void {
  // Deindex FTS before transaction
  deindexKB(db, id);

  db.transaction((tx) => {
    // tx has same query interface as db, safe cast for trackChange
    const txDb = tx as unknown as DbInstance;

    const kbSections = tx.select().from(sections).where(eq(sections.kbId, id)).all();

    for (const section of kbSections) {
      tx.delete(entries).where(eq(entries.sectionId, section.id)).run();
    }

    tx.delete(sections).where(eq(sections.kbId, id)).run();
    tx.delete(changes).where(eq(changes.kbId, id)).run();
    tx.delete(sources).where(eq(sources.kbId, id)).run();
    tx.delete(knowledgeBases).where(eq(knowledgeBases.id, id)).run();

    // Track after deleting old changes so the audit entry survives
    trackChange(txDb, id, 'delete', null, `Deleted KB: ${id}`);
  });
}
