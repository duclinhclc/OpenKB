import { Hono } from 'hono';
import type { DbInstance } from '@openkb/core';
import { getKB, getSection } from '@openkb/core';
import { negotiate } from '../utils/content-negotiation.js';

export function createKBRoutes(db: DbInstance) {
  const app = new Hono();

  // Get full KB
  app.get('/:org', (c) => {
    const org = c.req.param('org');
    const kb = getKB(db, org);

    if (!kb) {
      return c.json({ error: 'Knowledge base not found', status: 404 }, 404);
    }

    return negotiate(c, { data: kb, meta: { id: org } });
  });

  // Get single section
  app.get('/:org/sections/:section', (c) => {
    const org = c.req.param('org');
    const sectionKey = c.req.param('section');

    const section = getSection(db, org, sectionKey);

    if (!section) {
      return c.json({ error: 'Section not found', status: 404 }, 404);
    }

    return negotiate(c, { data: section.content, meta: { id: org, section: sectionKey } });
  });

  return app;
}
