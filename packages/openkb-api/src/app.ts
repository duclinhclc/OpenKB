import { Hono } from 'hono';
import type { DbInstance } from '@openkb/core';
import { serveStatic } from '@hono/node-server/serve-static';
import { corsConfig } from './middleware/cors-config.js';
import { logger } from './middleware/logger.js';
import { errorHandler } from './middleware/error-handler.js';
import { createKBRoutes } from './routes/kb-routes.js';
import { createChangesRoutes } from './routes/changes-routes.js';
import { createIngestRoutes } from './routes/ingest-routes.js';
import { createHealthRoutes } from './routes/health-routes.js';
import { generateLlmsTxt } from './utils/llms-txt-generator.js';

export function createApp(db: DbInstance) {
  const app = new Hono();

  // Middleware
  app.use('*', corsConfig);
  app.use('*', logger);

  // API routes
  app.route('/kb', createKBRoutes(db));
  app.route('/changes', createChangesRoutes(db));
  app.route('/ingest', createIngestRoutes(db));
  app.route('/health', createHealthRoutes(db));

  // llms.txt endpoint
  app.get('/llms.txt', (c) => {
    const kbId = c.req.query('kb_id') || 'default';
    const content = generateLlmsTxt(db, kbId);
    return c.text(content, 200, {
      'Content-Type': 'text/plain; charset=utf-8',
    });
  });

  // Static file serving for UI (production only)
  if (process.env.NODE_ENV === 'production') {
    app.use(
      '/*',
      serveStatic({
        root: '../openkb-ui/dist/client/',
      })
    );
  }

  // Error handler
  app.onError(errorHandler);

  return app;
}
