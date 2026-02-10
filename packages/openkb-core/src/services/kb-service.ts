import { eq } from 'drizzle-orm';
import type { DbInstance } from '../db/connection.js';
import { knowledgeBases, sections, entries, changes, sources } from '../db/tables.js';
import { trackChange } from './change-tracker.js';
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
 */
export function deleteKB(db: DbInstance, id: string): void {
  // Track deletion before removing data
  trackChange(db, id, 'delete', null, `Deleted KB: ${id}`);

  // Get all sections for this KB
  const kbSections = db.select().from(sections).where(eq(sections.kbId, id)).all();

  // Delete all entries for each section
  for (const section of kbSections) {
    db.delete(entries).where(eq(entries.sectionId, section.id)).run();
  }

  // Delete all sections
  db.delete(sections).where(eq(sections.kbId, id)).run();

  // Delete all changes (including the one we just tracked)
  db.delete(changes).where(eq(changes.kbId, id)).run();

  // Delete all sources
  db.delete(sources).where(eq(sources.kbId, id)).run();

  // Delete the KB itself
  db.delete(knowledgeBases).where(eq(knowledgeBases.id, id)).run();
}
