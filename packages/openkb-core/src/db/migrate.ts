import type { DbInstance } from './connection.js';

/**
 * Initialize database schema - creates all tables if they don't exist
 * This function is idempotent and safe to call multiple times
 */
export function initDatabase(db: DbInstance): void {
  const sql = db.$client;

  // Create knowledge_bases table
  sql.exec(`
    CREATE TABLE IF NOT EXISTS knowledge_bases (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      schema_version TEXT NOT NULL DEFAULT 'v1',
      created_at INTEGER NOT NULL,
      updated_at INTEGER NOT NULL
    )
  `);

  // Create sections table
  sql.exec(`
    CREATE TABLE IF NOT EXISTS sections (
      id TEXT PRIMARY KEY,
      kb_id TEXT NOT NULL,
      key TEXT NOT NULL,
      title TEXT NOT NULL,
      content TEXT NOT NULL,
      sort_order INTEGER NOT NULL DEFAULT 0,
      created_at INTEGER NOT NULL,
      updated_at INTEGER NOT NULL
    )
  `);

  // Create index on kb_id
  sql.exec(`
    CREATE INDEX IF NOT EXISTS sections_kb_id_idx ON sections(kb_id)
  `);

  // Create entries table
  sql.exec(`
    CREATE TABLE IF NOT EXISTS entries (
      id TEXT PRIMARY KEY,
      section_id TEXT NOT NULL,
      key TEXT NOT NULL,
      value TEXT NOT NULL,
      sort_order INTEGER NOT NULL DEFAULT 0,
      created_at INTEGER NOT NULL,
      updated_at INTEGER NOT NULL
    )
  `);

  // Create index on section_id
  sql.exec(`
    CREATE INDEX IF NOT EXISTS entries_section_id_idx ON entries(section_id)
  `);

  // Create changes table
  sql.exec(`
    CREATE TABLE IF NOT EXISTS changes (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      kb_id TEXT NOT NULL,
      type TEXT NOT NULL,
      section TEXT,
      detail TEXT,
      timestamp INTEGER NOT NULL,
      source TEXT
    )
  `);

  // Create index on kb_id and timestamp
  sql.exec(`
    CREATE INDEX IF NOT EXISTS changes_kb_id_timestamp_idx ON changes(kb_id, timestamp)
  `);

  // Create sources table
  sql.exec(`
    CREATE TABLE IF NOT EXISTS sources (
      id TEXT PRIMARY KEY,
      kb_id TEXT NOT NULL,
      type TEXT NOT NULL,
      path TEXT NOT NULL,
      last_ingested INTEGER,
      status TEXT NOT NULL DEFAULT 'active'
    )
  `);

  // Create users table
  sql.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      email TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      name TEXT,
      role TEXT NOT NULL DEFAULT 'viewer',
      created_at INTEGER NOT NULL,
      updated_at INTEGER NOT NULL
    )
  `);

  // Create sessions table
  sql.exec(`
    CREATE TABLE IF NOT EXISTS sessions (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      token TEXT NOT NULL UNIQUE,
      expires_at INTEGER NOT NULL,
      created_at INTEGER NOT NULL
    )
  `);

  // Create index on session token for fast lookup
  sql.exec(`
    CREATE INDEX IF NOT EXISTS sessions_token_idx ON sessions(token)
  `);

  // Create api_keys table
  sql.exec(`
    CREATE TABLE IF NOT EXISTS api_keys (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      key_hash TEXT NOT NULL,
      key_prefix TEXT NOT NULL,
      name TEXT NOT NULL,
      last_used INTEGER,
      created_at INTEGER NOT NULL
    )
  `);

  // Create index on key_prefix for fast API key lookup
  sql.exec(`
    CREATE INDEX IF NOT EXISTS api_keys_key_prefix_idx ON api_keys(key_prefix)
  `);

  // FTS5 virtual table for full-text search
  sql.exec(`
    CREATE VIRTUAL TABLE IF NOT EXISTS sections_fts USING fts5(
      section_id UNINDEXED,
      kb_id UNINDEXED,
      key,
      title,
      content_text,
      tokenize='unicode61'
    )
  `);
}
