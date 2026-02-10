import { eq, and } from 'drizzle-orm';
import type { DbInstance } from '../db/connection.js';
import { sections, entries } from '../db/tables.js';
import { trackChange } from './change-tracker.js';

export interface Section {
  id: string;
  kbId: string;
  key: string;
  title: string;
  content: unknown;
  sortOrder: number;
  createdAt: Date;
  updatedAt: Date;
}

/**
 * Create or update a section
 */
export function upsertSection(
  db: DbInstance,
  kbId: string,
  key: string,
  title: string,
  content: unknown
): void {
  const now = new Date();
  const contentJson = JSON.stringify(content);

  // Check if section exists
  const existing = db
    .select()
    .from(sections)
    .where(and(eq(sections.kbId, kbId), eq(sections.key, key)))
    .get();

  if (existing) {
    // Update existing section
    db.update(sections)
      .set({
        title,
        content: contentJson,
        updatedAt: now,
      })
      .where(eq(sections.id, existing.id))
      .run();

    trackChange(db, kbId, 'update', key, `Updated section: ${title}`);
  } else {
    // Create new section
    const id = crypto.randomUUID();
    db.insert(sections).values({
      id,
      kbId,
      key,
      title,
      content: contentJson,
      sortOrder: 0,
      createdAt: now,
      updatedAt: now,
    }).run();

    trackChange(db, kbId, 'create', key, `Created section: ${title}`);
  }
}

/**
 * Get a section by key with parsed content
 */
export function getSection(db: DbInstance, kbId: string, key: string): Section | null {
  const section = db
    .select()
    .from(sections)
    .where(and(eq(sections.kbId, kbId), eq(sections.key, key)))
    .get();

  if (!section) {
    return null;
  }

  let parsedContent: unknown;
  try {
    parsedContent = JSON.parse(section.content);
  } catch {
    parsedContent = section.content;
  }

  return {
    id: section.id,
    kbId: section.kbId,
    key: section.key,
    title: section.title,
    content: parsedContent,
    sortOrder: section.sortOrder,
    createdAt: section.createdAt,
    updatedAt: section.updatedAt,
  };
}

/**
 * Delete a section and all its entries
 * Wrapped in a transaction for atomicity
 */
export function deleteSection(db: DbInstance, kbId: string, key: string): void {
  const section = db
    .select()
    .from(sections)
    .where(and(eq(sections.kbId, kbId), eq(sections.key, key)))
    .get();

  if (!section) {
    return;
  }

  db.transaction((tx) => {
    // tx has same query interface as db, safe cast for trackChange
    const txDb = tx as unknown as DbInstance;
    tx.delete(entries).where(eq(entries.sectionId, section.id)).run();
    tx.delete(sections).where(eq(sections.id, section.id)).run();
    trackChange(txDb, kbId, 'delete', key, `Deleted section: ${section.title}`);
  });
}
