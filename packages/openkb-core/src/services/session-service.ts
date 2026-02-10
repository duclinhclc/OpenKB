import { eq, lt } from 'drizzle-orm';
import { randomBytes } from 'node:crypto';
import type { DbInstance } from '../db/connection.js';
import { sessions, users } from '../db/tables.js';
import type { UserRole } from './user-service.js';

export interface SessionUser {
  id: string;
  email: string;
  role: UserRole;
}

const SESSION_TTL_MS = 7 * 24 * 60 * 60 * 1000; // 7 days

/**
 * Create a new session for a user
 */
export function createSession(db: DbInstance, userId: string): string {
  const token = randomBytes(32).toString('hex');
  const now = new Date();
  const expiresAt = new Date(now.getTime() + SESSION_TTL_MS);

  db.insert(sessions).values({
    id: crypto.randomUUID(),
    userId,
    token,
    expiresAt,
    createdAt: now,
  }).run();

  return token;
}

/**
 * Get session user from token. Returns null if expired or not found.
 */
export function getSessionUser(db: DbInstance, token: string): SessionUser | null {
  const session = db.select().from(sessions).where(eq(sessions.token, token)).get();
  if (!session) return null;

  // Check expiration
  if (session.expiresAt < new Date()) {
    // Clean up expired session
    db.delete(sessions).where(eq(sessions.id, session.id)).run();
    return null;
  }

  const user = db.select().from(users).where(eq(users.id, session.userId)).get();
  if (!user) return null;

  return { id: user.id, email: user.email, role: user.role as UserRole };
}

/**
 * Delete a session (logout)
 */
export function deleteSession(db: DbInstance, token: string): void {
  db.delete(sessions).where(eq(sessions.token, token)).run();
}

/**
 * Clean up expired sessions
 */
export function cleanExpiredSessions(db: DbInstance): void {
  db.delete(sessions).where(lt(sessions.expiresAt, new Date())).run();
}
