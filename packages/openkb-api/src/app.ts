import { OpenAPIHono } from '@hono/zod-openapi';
import type { DbInstance } from '@openkb/core';
import { serveStatic } from '@hono/node-server/serve-static';
import { apiReference } from '@scalar/hono-api-reference';
import { corsConfig } from './middleware/cors-config.js';
import { logger } from './middleware/logger.js';
import { errorHandler } from './middleware/error-handler.js';
import { authMiddleware } from './middleware/auth-middleware.js';
import { requireRole } from './middleware/role-guard.js';
import { rateLimiter } from './middleware/rate-limiter.js';
import { createKBRoutes } from './routes/kb-routes.js';
import { createChangesRoutes } from './routes/changes-routes.js';
import { createIngestRoutes } from './routes/ingest-routes.js';
import { createHealthRoutes } from './routes/health-routes.js';
import { createAuthRoutes } from './routes/auth-routes.js';
import { createSearchRoutes } from './routes/search-routes.js';
import { generateLlmsTxt } from './utils/llms-txt-generator.js';

export function createApp(db: DbInstance) {
  const app = new OpenAPIHono();

  // Middleware
  app.use('*', corsConfig);
  app.use('*', logger);
  app.use('*', authMiddleware(db));

  // Public routes (auth handled internally — skipped by authMiddleware)
  app.route('/health', createHealthRoutes(db));

  // Rate limit auth endpoints: 10 requests per minute per IP
  app.use('/auth/login', rateLimiter(10, 60_000));
  app.use('/auth/register', rateLimiter(5, 60_000));

  // Auth routes (register/login are public, others need session)
  app.route('/auth', createAuthRoutes(db));

  // Protected routes with role guards
  app.use('/kb/*', requireRole('viewer'));
  app.route('/kb', createKBRoutes(db));

  app.use('/changes/*', requireRole('viewer'));
  app.route('/changes', createChangesRoutes(db));

  app.use('/ingest/*', requireRole('editor'));
  app.route('/ingest', createIngestRoutes(db));

  app.use('/search/*', requireRole('viewer'));
  app.route('/search', createSearchRoutes(db));

  // llms.txt endpoint (public — skipped by authMiddleware)
  app.get('/llms.txt', (c) => {
    const kbId = c.req.query('kb_id') || 'default';
    const content = generateLlmsTxt(db, kbId);
    return c.text(content, 200, {
      'Content-Type': 'text/plain; charset=utf-8',
    });
  });

  // OpenAPI spec endpoint
  app.doc('/openapi.json', {
    openapi: '3.1.0',
    info: {
      title: 'OpenKB API',
      version: '2.0.0',
      description: 'Knowledge Base REST API with auth, search, and plugins',
    },
  });

  // Scalar API docs UI
  app.get('/api/docs', apiReference({ spec: { url: '/openapi.json' } }));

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
