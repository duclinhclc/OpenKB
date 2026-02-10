import type { DbInstance } from '../db/connection.js';

export interface SearchResult {
  sectionId: string;
  kbId: string;
  key: string;
  title: string;
  snippet: string;
  rank: number;
}

/**
 * Full-text search across KB sections using FTS5.
 * Returns results ranked by BM25 with highlighted snippets.
 */
export function searchSections(
  db: DbInstance,
  kbId: string,
  query: string,
  limit: number = 20
): SearchResult[] {
  // Escape FTS5 special characters to prevent query syntax errors
  const safeQuery = escapeFtsQuery(query);
  if (!safeQuery) return [];

  const stmt = db.$client.prepare(`
    SELECT
      section_id AS sectionId,
      kb_id AS kbId,
      key,
      title,
      snippet(sections_fts, 4, '<mark>', '</mark>', '...', 32) AS snippet,
      bm25(sections_fts) AS rank
    FROM sections_fts
    WHERE sections_fts MATCH ?
      AND kb_id = ?
    ORDER BY rank
    LIMIT ?
  `);

  return stmt.all(safeQuery, kbId, limit) as SearchResult[];
}

/**
 * Index a section in FTS5 (insert or replace)
 */
export function indexSection(
  db: DbInstance,
  sectionId: string,
  kbId: string,
  key: string,
  title: string,
  contentText: string
): void {
  // Remove existing entry first
  db.$client.prepare('DELETE FROM sections_fts WHERE section_id = ?').run(sectionId);
  // Insert new entry (truncate content to 10K chars)
  const truncated = contentText.substring(0, 10_000);
  db.$client.prepare(
    'INSERT INTO sections_fts (section_id, kb_id, key, title, content_text) VALUES (?, ?, ?, ?, ?)'
  ).run(sectionId, kbId, key, title, truncated);
}

/**
 * Remove a section from FTS5 index
 */
export function deindexSection(db: DbInstance, sectionId: string): void {
  db.$client.prepare('DELETE FROM sections_fts WHERE section_id = ?').run(sectionId);
}

/**
 * Remove all FTS entries for a KB
 */
export function deindexKB(db: DbInstance, kbId: string): void {
  db.$client.prepare('DELETE FROM sections_fts WHERE kb_id = ?').run(kbId);
}

/**
 * Re-index all sections for a KB (used on startup if FTS table is empty)
 */
export function reindexKB(
  db: DbInstance,
  kbId: string,
  extractTextFn: (value: unknown) => string
): void {
  const allSections = db.$client.prepare(
    'SELECT id, kb_id, key, title, content FROM sections WHERE kb_id = ?'
  ).all(kbId) as Array<{ id: string; kb_id: string; key: string; title: string; content: string }>;

  for (const section of allSections) {
    let contentText: string;
    try {
      contentText = extractTextFn(JSON.parse(section.content));
    } catch {
      contentText = section.content;
    }
    indexSection(db, section.id, section.kb_id, section.key, section.title, contentText);
  }
}

/**
 * Escape FTS5 special characters to prevent query syntax errors.
 * Wraps each word in double quotes for safe matching.
 */
function escapeFtsQuery(query: string): string {
  // Strip special FTS5 operators and wrap terms in quotes
  const cleaned = query.replace(/[*"(){}[\]:^~!@#$%&]/g, '').trim();
  if (!cleaned) return '';
  const terms = cleaned.split(/\s+/).filter(Boolean);
  return terms.map((t) => `"${t}"`).join(' ');
}
