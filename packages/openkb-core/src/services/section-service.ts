import { eq, and } from 'drizzle-orm';
import type { DbInstance } from '../db/connection.js';
import { sections, entries } from '../db/tables.js';
import { trackChange } from './change-tracker.js';
import { indexSection, deindexSection } from './search-service.js';
import { extractText } from '../utils/text-extractor.js';
import { pluginRegistry } from '../plugins/plugin-registry.js';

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
 * Create or update a section.
 * Async because plugin hooks may be async.
 */
export async function upsertSection(
  db: DbInstance,
  kbId: string,
  key: string,
  title: string,
  content: unknown
): Promise<void> {
  const now = new Date();

  // Check if section exists (determines create vs update)
  const existing = db
    .select()
    .from(sections)
    .where(and(eq(sections.kbId, kbId), eq(sections.key, key)))
    .get();

  const hookType = existing ? 'update' : 'create';

  // Execute before hook — allows plugins to transform data
  const beforeCtx = await pluginRegistry.executeHook(
    `section:before-${hookType}` as any,
    { kbId, sectionKey: key, data: content }
  );

  // Use potentially transformed data from plugins
  const finalContent = beforeCtx.data ?? content;
  const contentJson = JSON.stringify(finalContent);

  if (existing) {
    db.update(sections)
      .set({ title, content: contentJson, updatedAt: now })
      .where(eq(sections.id, existing.id))
      .run();

    trackChange(db, kbId, 'update', key, `Updated section: ${title}`);
    indexSection(db, existing.id, kbId, key, title, extractText(finalContent));
  } else {
    const id = crypto.randomUUID();
    db.insert(sections).values({
      id, kbId, key, title,
      content: contentJson,
      sortOrder: 0,
      createdAt: now,
      updatedAt: now,
    }).run();

    trackChange(db, kbId, 'create', key, `Created section: ${title}`);
    indexSection(db, id, kbId, key, title, extractText(finalContent));
  }

  // Execute after hook
  await pluginRegistry.executeHook(
    `section:after-${hookType}` as any,
    { kbId, sectionKey: key, data: finalContent }
  );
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

  if (!section) return null;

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
 * Delete a section and all its entries.
 * Async because plugin hooks may be async.
 */
export async function deleteSection(db: DbInstance, kbId: string, key: string): Promise<void> {
  const section = db
    .select()
    .from(sections)
    .where(and(eq(sections.kbId, kbId), eq(sections.key, key)))
    .get();

  if (!section) return;

  // Before delete hook
  await pluginRegistry.executeHook('section:before-delete', {
    kbId, sectionKey: key, data: section,
  });

  // Deindex from FTS before deleting
  deindexSection(db, section.id);

  db.transaction((tx) => {
    const txDb = tx as unknown as DbInstance;
    tx.delete(entries).where(eq(entries.sectionId, section.id)).run();
    tx.delete(sections).where(eq(sections.id, section.id)).run();
    trackChange(txDb, kbId, 'delete', key, `Deleted section: ${section.title}`);
  });

  // After delete hook
  await pluginRegistry.executeHook('section:after-delete', {
    kbId, sectionKey: key,
  });
}
