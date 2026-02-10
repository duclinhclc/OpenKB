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
