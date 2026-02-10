import { Hono } from 'hono';
import type { DbInstance } from '@openkb/core';
import { importKB } from '@openkb/core';
import { z } from 'zod';
import { readdir, readFile } from 'node:fs/promises';
import { join, extname } from 'node:path';
import YAML from 'yaml';
import { validateIngestPath } from '../utils/path-validator.js';
import { validateIngestUrl } from '../utils/url-validator.js';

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
        return c.json({ error: 'Invalid input', status: 400 }, 400);
      }

      const { path, kb_id } = parsed.data;

      // Validate path against allowed directories
      const safePath = validateIngestPath(path);

      let changesCount = 0;
      const files = await readdir(safePath);

      for (const file of files) {
        const ext = extname(file).toLowerCase();
        if (ext !== '.json' && ext !== '.yaml' && ext !== '.yml') {
          continue;
        }

        const filePath = join(safePath, file);
        const content = await readFile(filePath, 'utf-8');

        let data: any;
        if (ext === '.json') {
          data = JSON.parse(content);
        } else {
          data = YAML.parse(content);
        }

        await importKB(db, kb_id, data, ext === '.json' ? 'json' : 'yaml');
        changesCount++;
      }

      return c.json({ data: { changes_count: changesCount }, meta: {} });
    } catch (error) {
      console.error('Ingest folder error:', error);
      // Return specific message for validation errors, generic for others
      if (error instanceof Error && error.message === 'Path outside allowed directories') {
        return c.json({ error: 'Path outside allowed directories', status: 400 }, 400);
      }
      return c.json({ error: 'Ingest operation failed', status: 500 }, 500);
    }
  });

  // Ingest from URL
  app.post('/url', async (c) => {
    try {
      const body = await c.req.json();
      const parsed = UrlIngestSchema.safeParse(body);

      if (!parsed.success) {
        return c.json({ error: 'Invalid input', status: 400 }, 400);
      }

      const { url, kb_id } = parsed.data;

      // Validate URL against SSRF — returns resolved IP to prevent DNS rebinding
      const validated = await validateIngestUrl(url);

      // Use resolved IP directly to prevent TOCTOU DNS rebinding
      const port = validated.port || (validated.protocol === 'https:' ? '443' : '80');
      const fetchUrl = `${validated.protocol}//${validated.resolvedIP}:${port}${validated.pathname}`;
      const response = await fetch(fetchUrl, {
        headers: { Host: validated.hostname },
      });
      if (!response.ok) {
        return c.json({ error: 'Failed to fetch remote resource', status: 502 }, 502);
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
        try {
          data = JSON.parse(content);
          format = 'json';
        } catch {
          data = YAML.parse(content);
          format = 'yaml';
        }
      }

      await importKB(db, kb_id, data, format);

      return c.json({ data: { changes_count: 1 }, meta: {} });
    } catch (error) {
      console.error('Ingest URL error:', error);
      // Return specific messages for SSRF validation errors
      if (error instanceof Error && (
        error.message === 'Only HTTP(S) URLs allowed' ||
        error.message === 'Local URLs not allowed' ||
        error.message === 'Private IP ranges not allowed'
      )) {
        return c.json({ error: error.message, status: 400 }, 400);
      }
      return c.json({ error: 'Ingest operation failed', status: 500 }, 500);
    }
  });

  return app;
}
