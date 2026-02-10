import { Hono } from 'hono';
import { setCookie, deleteCookie } from 'hono/cookie';
import type { DbInstance } from '@openkb/core';
import {
  createUser,
  getUserByEmail,
  verifyPassword,
  getUserById,
  createSession,
  deleteSession,
  generateApiKey,
  listApiKeys,
  revokeApiKey,
} from '@openkb/core';
import { z } from 'zod';

const RegisterSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
  name: z.string().optional(),
});

const LoginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

const ApiKeyCreateSchema = z.object({
  name: z.string().min(1).max(100),
});

export function createAuthRoutes(db: DbInstance) {
  const app = new Hono();

  // Register
  app.post('/register', async (c) => {
    const body = await c.req.json();
    const parsed = RegisterSchema.safeParse(body);
    if (!parsed.success) {
      return c.json({ error: 'Invalid input', status: 400 }, 400);
    }

    try {
      const user = createUser(db, parsed.data.email, parsed.data.password, parsed.data.name);
      const token = createSession(db, user.id);

      setCookie(c, 'openkb_session', token, {
        httpOnly: true,
        sameSite: 'Lax',
        maxAge: 7 * 24 * 60 * 60, // 7 days
        path: '/',
      });

      return c.json({
        data: { id: user.id, email: user.email, name: user.name, role: user.role },
        meta: {},
      }, 201);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Registration failed';
      return c.json({ error: message, status: 400 }, 400);
    }
  });

  // Login
  app.post('/login', async (c) => {
    const body = await c.req.json();
    const parsed = LoginSchema.safeParse(body);
    if (!parsed.success) {
      return c.json({ error: 'Invalid input', status: 400 }, 400);
    }

    const user = getUserByEmail(db, parsed.data.email);
    if (!user || !verifyPassword(user.passwordHash, parsed.data.password)) {
      return c.json({ error: 'Invalid credentials', status: 401 }, 401);
    }

    const token = createSession(db, user.id);

    setCookie(c, 'openkb_session', token, {
      httpOnly: true,
      sameSite: 'Lax',
      maxAge: 7 * 24 * 60 * 60,
      path: '/',
    });

    return c.json({
      data: { id: user.id, email: user.email, name: user.name, role: user.role },
      meta: {},
    });
  });

  // Logout
  app.post('/logout', (c) => {
    const token = c.req.header('Cookie')?.match(/openkb_session=([^;]+)/)?.[1];
    if (token) {
      deleteSession(db, token);
    }
    deleteCookie(c, 'openkb_session', { path: '/' });
    return c.json({ data: { message: 'Logged out' }, meta: {} });
  });

  // Get current user
  app.get('/me', (c) => {
    const user = c.get('user');
    if (!user) {
      return c.json({ error: 'Not authenticated', status: 401 }, 401);
    }
    const fullUser = getUserById(db, user.id);
    if (!fullUser) {
      return c.json({ error: 'User not found', status: 404 }, 404);
    }
    return c.json({
      data: { id: fullUser.id, email: fullUser.email, name: fullUser.name, role: fullUser.role },
      meta: {},
    });
  });

  // Generate API key
  app.post('/api-keys', async (c) => {
    const user = c.get('user');
    if (!user) {
      return c.json({ error: 'Not authenticated', status: 401 }, 401);
    }

    const body = await c.req.json();
    const parsed = ApiKeyCreateSchema.safeParse(body);
    if (!parsed.success) {
      return c.json({ error: 'Invalid input', status: 400 }, 400);
    }

    const { key, info } = generateApiKey(db, user.id, parsed.data.name);
    return c.json({
      data: { key, ...info },
      meta: { warning: 'Store this key securely. It will not be shown again.' },
    }, 201);
  });

  // List API keys
  app.get('/api-keys', (c) => {
    const user = c.get('user');
    if (!user) {
      return c.json({ error: 'Not authenticated', status: 401 }, 401);
    }

    const keys = listApiKeys(db, user.id);
    return c.json({ data: keys, meta: { count: keys.length } });
  });

  // Revoke API key
  app.delete('/api-keys/:id', (c) => {
    const user = c.get('user');
    if (!user) {
      return c.json({ error: 'Not authenticated', status: 401 }, 401);
    }

    const keyId = c.req.param('id');
    const revoked = revokeApiKey(db, keyId, user.id);
    if (!revoked) {
      return c.json({ error: 'API key not found', status: 404 }, 404);
    }

    return c.json({ data: { message: 'API key revoked' }, meta: {} });
  });

  return app;
}
