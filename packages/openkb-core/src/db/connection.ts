import Database from 'better-sqlite3';
import { drizzle } from 'drizzle-orm/better-sqlite3';
import * as schema from './tables.js';

export type DbInstance = ReturnType<typeof drizzle<typeof schema>>;

/**
 * Create a SQLite database connection with Drizzle ORM
 * @param dbPath Path to SQLite database file (default: ./data/openkb.db)
 */
export function createDb(dbPath: string = './data/openkb.db'): DbInstance {
  const sqlite = new Database(dbPath);

  // Enable WAL mode for better concurrency
  sqlite.pragma('journal_mode = WAL');

  // Set synchronous mode to NORMAL for better performance
  sqlite.pragma('synchronous = NORMAL');

  return drizzle(sqlite, { schema });
}

/**
 * Create an in-memory SQLite database (useful for tests)
 */
export function createInMemoryDb(): DbInstance {
  const sqlite = new Database(':memory:');

  sqlite.pragma('journal_mode = MEMORY');
  sqlite.pragma('synchronous = OFF');

  return drizzle(sqlite, { schema });
}
