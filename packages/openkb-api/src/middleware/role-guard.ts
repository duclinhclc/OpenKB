import type { MiddlewareHandler } from 'hono';
import type { UserRole } from '@openkb/core';

const ROLE_HIERARCHY: Record<UserRole, number> = {
  viewer: 1,
  editor: 2,
  admin: 3,
};

/**
 * Role-based access control middleware.
 * Must be used after authMiddleware which sets c.get('user').
 */
export function requireRole(minRole: UserRole): MiddlewareHandler {
  return async (c, next) => {
    const user = c.get('user');
    if (!user) {
      return c.json({ error: 'Not authenticated', status: 401 }, 401);
    }
    if (ROLE_HIERARCHY[user.role] < ROLE_HIERARCHY[minRole]) {
      return c.json({ error: 'Insufficient permissions', status: 403 }, 403);
    }
    return next();
  };
}
