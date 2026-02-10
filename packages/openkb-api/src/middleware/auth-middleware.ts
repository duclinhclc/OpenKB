import type { MiddlewareHandler } from 'hono';
import { getCookie } from 'hono/cookie';
import type { DbInstance } from '@openkb/core';
import { getSessionUser, validateApiKey } from '@openkb/core';

// Public routes that skip auth
const PUBLIC_PATHS = ['/health', '/llms.txt', '/auth/register', '/auth/login', '/openapi.json', '/api/docs'];

/**
 * Authentication middleware: checks session cookie or X-API-Key header.
 * Skips auth for public paths.
 */
export function authMiddleware(db: DbInstance): MiddlewareHandler {
  return async (c, next) => {
    const path = c.req.path;

    // Skip auth for public routes
    if (PUBLIC_PATHS.some((p) => path === p || path.startsWith(p + '/'))) {
      return next();
    }

    // Check API key header first
    const apiKey = c.req.header('X-API-Key');
    if (apiKey) {
      const user = validateApiKey(db, apiKey);
      if (!user) {
        return c.json({ error: 'Invalid API key', status: 401 }, 401);
      }
      c.set('user', user);
      return next();
    }

    // Check session cookie
    const sessionToken = getCookie(c, 'openkb_session');
    if (!sessionToken) {
      return c.json({ error: 'Authentication required', status: 401 }, 401);
    }

    const user = getSessionUser(db, sessionToken);
    if (!user) {
      return c.json({ error: 'Session expired', status: 401 }, 401);
    }

    c.set('user', user);
    return next();
  };
}
