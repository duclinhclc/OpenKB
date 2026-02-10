import { sqliteTable, text, integer, index } from 'drizzle-orm/sqlite-core';

/**
 * Knowledge bases table
 */
export const knowledgeBases = sqliteTable('knowledge_bases', {
  id: text('id').primaryKey(),
  name: text('name').notNull(),
  schemaVersion: text('schema_version').notNull().default('v1'),
  createdAt: integer('created_at', { mode: 'timestamp_ms' }).notNull(),
  updatedAt: integer('updated_at', { mode: 'timestamp_ms' }).notNull(),
});

/**
 * Sections table - stores top-level sections of a KB
 */
export const sections = sqliteTable('sections', {
  id: text('id').primaryKey(),
  kbId: text('kb_id').notNull(),
  key: text('key').notNull(),
  title: text('title').notNull(),
  content: text('content').notNull(), // JSON string
  sortOrder: integer('sort_order').notNull().default(0),
  createdAt: integer('created_at', { mode: 'timestamp_ms' }).notNull(),
  updatedAt: integer('updated_at', { mode: 'timestamp_ms' }).notNull(),
}, (table) => ({
  kbIdIdx: index('sections_kb_id_idx').on(table.kbId),
}));

/**
 * Entries table - stores individual entries within sections
 */
export const entries = sqliteTable('entries', {
  id: text('id').primaryKey(),
  sectionId: text('section_id').notNull(),
  key: text('key').notNull(),
  value: text('value').notNull(), // JSON string
  sortOrder: integer('sort_order').notNull().default(0),
  createdAt: integer('created_at', { mode: 'timestamp_ms' }).notNull(),
  updatedAt: integer('updated_at', { mode: 'timestamp_ms' }).notNull(),
}, (table) => ({
  sectionIdIdx: index('entries_section_id_idx').on(table.sectionId),
}));

/**
 * Changes table - tracks all modifications to a KB
 */
export const changes = sqliteTable('changes', {
  id: integer('id', { mode: 'number' }).primaryKey({ autoIncrement: true }),
  kbId: text('kb_id').notNull(),
  type: text('type').notNull(),
  section: text('section'),
  detail: text('detail'),
  timestamp: integer('timestamp', { mode: 'timestamp_ms' }).notNull(),
  source: text('source'),
}, (table) => ({
  kbIdTimestampIdx: index('changes_kb_id_timestamp_idx').on(table.kbId, table.timestamp),
}));

/**
 * Sources table - tracks ingestion sources
 */
export const sources = sqliteTable('sources', {
  id: text('id').primaryKey(),
  kbId: text('kb_id').notNull(),
  type: text('type').notNull(),
  path: text('path').notNull(),
  lastIngested: integer('last_ingested', { mode: 'timestamp_ms' }),
  status: text('status').notNull().default('active'),
});

/**
 * Users table - authentication
 */
export const users = sqliteTable('users', {
  id: text('id').primaryKey(),
  email: text('email').notNull().unique(),
  passwordHash: text('password_hash').notNull(),
  name: text('name'),
  role: text('role').notNull().default('viewer'), // admin | editor | viewer
  createdAt: integer('created_at', { mode: 'timestamp_ms' }).notNull(),
  updatedAt: integer('updated_at', { mode: 'timestamp_ms' }).notNull(),
});

/**
 * Sessions table - user session management
 */
export const sessions = sqliteTable('sessions', {
  id: text('id').primaryKey(),
  userId: text('user_id').notNull(),
  token: text('token').notNull().unique(),
  expiresAt: integer('expires_at', { mode: 'timestamp_ms' }).notNull(),
  createdAt: integer('created_at', { mode: 'timestamp_ms' }).notNull(),
});

/**
 * API keys table - machine-to-machine auth
 */
export const apiKeys = sqliteTable('api_keys', {
  id: text('id').primaryKey(),
  userId: text('user_id').notNull(),
  keyHash: text('key_hash').notNull(),
  keyPrefix: text('key_prefix').notNull(), // first 8 chars for identification
  name: text('name').notNull(),
  lastUsed: integer('last_used', { mode: 'timestamp_ms' }),
  createdAt: integer('created_at', { mode: 'timestamp_ms' }).notNull(),
});
