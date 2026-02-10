import { eq } from 'drizzle-orm';
import bcrypt from 'bcryptjs';
import { randomBytes } from 'node:crypto';
import type { DbInstance } from '../db/connection.js';
import { apiKeys, users } from '../db/tables.js';
import type { UserRole } from './user-service.js';

export interface ApiKeyInfo {
  id: string;
  name: string;
  keyPrefix: string;
  lastUsed: Date | null;
  createdAt: Date;
}

export interface ApiKeyUser {
  id: string;
  email: string;
  role: UserRole;
}

const BCRYPT_ROUNDS = 10;

/**
 * Generate a new API key. Returns plaintext key only once.
 */
export function generateApiKey(
  db: DbInstance,
  userId: string,
  name: string
): { key: string; info: ApiKeyInfo } {
  const rawKey = randomBytes(32).toString('hex');
  const keyPrefix = rawKey.substring(0, 8);
  const keyHash = bcrypt.hashSync(rawKey, BCRYPT_ROUNDS);

  const id = crypto.randomUUID();
  const now = new Date();

  db.insert(apiKeys).values({
    id,
    userId,
    keyHash,
    keyPrefix,
    name,
    createdAt: now,
  }).run();

  return {
    key: rawKey,
    info: { id, name, keyPrefix, lastUsed: null, createdAt: now },
  };
}

/**
 * Validate API key and return associated user.
 * Uses prefix-based lookup to avoid O(n) bcrypt comparison.
 */
export function validateApiKey(db: DbInstance, key: string): ApiKeyUser | null {
  if (!key || key.length < 8) return null;

  const prefix = key.substring(0, 8);
  const candidates = db.select().from(apiKeys)
    .where(eq(apiKeys.keyPrefix, prefix))
    .all();

  for (const stored of candidates) {
    if (bcrypt.compareSync(key, stored.keyHash)) {
      // Update last used
      db.update(apiKeys)
        .set({ lastUsed: new Date() })
        .where(eq(apiKeys.id, stored.id))
        .run();

      // Get associated user
      const user = db.select().from(users).where(eq(users.id, stored.userId)).get();
      if (!user) return null;

      return { id: user.id, email: user.email, role: user.role as UserRole };
    }
  }

  return null;
}

/**
 * List API keys for a user (without hashes)
 */
export function listApiKeys(db: DbInstance, userId: string): ApiKeyInfo[] {
  return db
    .select({
      id: apiKeys.id,
      name: apiKeys.name,
      keyPrefix: apiKeys.keyPrefix,
      lastUsed: apiKeys.lastUsed,
      createdAt: apiKeys.createdAt,
    })
    .from(apiKeys)
    .where(eq(apiKeys.userId, userId))
    .all();
}

/**
 * Revoke (delete) an API key
 */
export function revokeApiKey(db: DbInstance, keyId: string, userId: string): boolean {
  const key = db.select().from(apiKeys)
    .where(eq(apiKeys.id, keyId))
    .get();

  if (!key || key.userId !== userId) return false;

  db.delete(apiKeys).where(eq(apiKeys.id, keyId)).run();
  return true;
}
