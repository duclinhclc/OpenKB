import { Hono } from 'hono';
import type { DbInstance } from '@openkb/core';
import { getChanges } from '@openkb/core';

export function createChangesRoutes(db: DbInstance) {
  const app = new Hono();

  app.get('/', (c) => {
    const kbId = c.req.query('kb_id') || 'default';
    const since = c.req.query('since');
    const limitStr = c.req.query('limit');
    const rawLimit = limitStr ? parseInt(limitStr, 10) : 50;
    const limit = Math.min(Math.max(isNaN(rawLimit) ? 50 : rawLimit, 1), 500);

    const opts: { since?: Date; limit?: number } = { limit };
    if (since) {
      const sinceNum = parseInt(since, 10);
      if (!isNaN(sinceNum)) {
        // Support both seconds and milliseconds timestamps
        opts.since = new Date(sinceNum < 1e12 ? sinceNum * 1000 : sinceNum);
      }
    }

    const changes = getChanges(db, kbId, opts);

    return c.json({ data: { changes }, meta: { kb_id: kbId } });
  });

  return app;
}
