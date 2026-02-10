import { Hono } from 'hono';
import type { DbInstance } from '@openkb/core';

export function createHealthRoutes(db: DbInstance) {
  const app = new Hono();

  app.get('/', (c) => {
    return c.json({
      data: { status: 'ok', uptime: process.uptime(), version: '1.0.0' },
      meta: {},
    });
  });

  return app;
}
