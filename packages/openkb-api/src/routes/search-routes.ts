import { Hono } from 'hono';
import type { DbInstance } from '@openkb/core';
import { searchSections } from '@openkb/core';
import { z } from 'zod';

const SearchQuerySchema = z.object({
  q: z.string().min(1).max(200),
  kb_id: z.string().optional().default('default'),
  limit: z.coerce.number().int().min(1).max(100).optional().default(20),
});

export function createSearchRoutes(db: DbInstance) {
  const app = new Hono();

  app.get('/', (c) => {
    const parsed = SearchQuerySchema.safeParse(c.req.query());
    if (!parsed.success) {
      return c.json({ error: 'Invalid search query', status: 400 }, 400);
    }
    const { q, kb_id, limit } = parsed.data;
    const results = searchSections(db, kb_id, q, limit);
    return c.json({ data: results, meta: { query: q, count: results.length } });
  });

  return app;
}
