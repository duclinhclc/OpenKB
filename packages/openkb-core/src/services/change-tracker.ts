import { eq, and, gte, desc } from 'drizzle-orm';
import type { DbInstance } from '../db/connection.js';
import { changes } from '../db/tables.js';

export interface Change {
  id: number;
  kbId: string;
  type: string;
  section: string | null;
  detail: string | null;
  timestamp: Date;
  source: string | null;
}

export interface GetChangesOptions {
  since?: Date;
  limit?: number;
  section?: string;
}

/**
 * Track a change to a knowledge base
 */
export function trackChange(
  db: DbInstance,
  kbId: string,
  type: string,
  section: string | null,
  detail: string,
  source?: string
): void {
  db.insert(changes).values({
    kbId,
    type,
    section,
    detail,
    timestamp: new Date(),
    source: source || null,
  }).run();
}

/**
 * Get changes with optional filters
 */
export function getChanges(
  db: DbInstance,
  kbId: string,
  opts?: GetChangesOptions
): Change[] {
  // Build where conditions
  const conditions = [eq(changes.kbId, kbId)];

  if (opts?.since) {
    conditions.push(gte(changes.timestamp, opts.since));
  }

  if (opts?.section) {
    conditions.push(eq(changes.section, opts.section));
  }

  // Build and execute query
  const query = db
    .select()
    .from(changes)
    .where(and(...conditions))
    .orderBy(desc(changes.id))
    .limit(opts?.limit ?? 1000);

  return query.all();
}

/**
 * Get recent changes (convenience function)
 */
export function getRecentChanges(db: DbInstance, kbId: string, limit: number = 20): Change[] {
  return getChanges(db, kbId, { limit });
}
