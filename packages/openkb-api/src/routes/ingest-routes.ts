import { Hono } from 'hono';
import type { DbInstance } from '@openkb/core';
import { importKB } from '@openkb/core';
import { z } from 'zod';
import { readdir, readFile } from 'node:fs/promises';
import { join, extname } from 'node:path';
import YAML from 'yaml';

const FolderIngestSchema = z.object({
  path: z.string(),
  kb_id: z.string().optional().default('default'),
});

const UrlIngestSchema = z.object({
  url: z.string().url(),
  kb_id: z.string().optional().default('default'),
});

export function createIngestRoutes(db: DbInstance) {
  const app = new Hono();

  // Ingest from folder
  app.post('/folder', async (c) => {
    try {
      const body = await c.req.json();
      const parsed = FolderIngestSchema.safeParse(body);

      if (!parsed.success) {
        return c.json({ error: 'Invalid input', details: parsed.error }, 400);
      }

      const { path, kb_id } = parsed.data;
      let changesCount = 0;

      // Read directory
      const files = await readdir(path);

      for (const file of files) {
        const ext = extname(file).toLowerCase();
        if (ext !== '.json' && ext !== '.yaml' && ext !== '.yml') {
          continue;
        }

        const filePath = join(path, file);
        const content = await readFile(filePath, 'utf-8');

        let data: any;
        if (ext === '.json') {
          data = JSON.parse(content);
        } else {
          data = YAML.parse(content);
        }

        // Import into KB
        importKB(db, kb_id, data, ext === '.json' ? 'json' : 'yaml');
        changesCount++;
      }

      return c.json({ status: 'ok', changes_count: changesCount });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unknown error';
      return c.json({ error: `Ingest failed: ${message}` }, 500);
    }
  });

  // Ingest from URL (stub for MVP)
  app.post('/url', async (c) => {
    try {
      const body = await c.req.json();
      const parsed = UrlIngestSchema.safeParse(body);

      if (!parsed.success) {
        return c.json({ error: 'Invalid input', details: parsed.error }, 400);
      }

      const { url, kb_id } = parsed.data;

      // Fetch from URL
      const response = await fetch(url);
      if (!response.ok) {
        return c.json(
          { error: `Failed to fetch: ${response.statusText}` },
          500
        );
      }

      const contentType = response.headers.get('content-type') || '';
      const content = await response.text();

      let data: any;
      let format: 'json' | 'yaml' = 'json';

      if (contentType.includes('application/json')) {
        data = JSON.parse(content);
        format = 'json';
      } else if (
        contentType.includes('application/yaml') ||
        contentType.includes('text/yaml')
      ) {
        data = YAML.parse(content);
        format = 'yaml';
      } else {
        // Try to parse as JSON first, then YAML
        try {
          data = JSON.parse(content);
          format = 'json';
        } catch {
          data = YAML.parse(content);
          format = 'yaml';
        }
      }

      importKB(db, kb_id, data, format);

      return c.json({ status: 'ok', changes_count: 1 });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unknown error';
      return c.json({ error: `Ingest failed: ${message}` }, 500);
    }
  });

  return app;
}
