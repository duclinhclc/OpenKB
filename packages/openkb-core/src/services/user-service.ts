import { eq, count } from 'drizzle-orm';
import bcrypt from 'bcryptjs';
import type { DbInstance } from '../db/connection.js';
import { users } from '../db/tables.js';

export type UserRole = 'admin' | 'editor' | 'viewer';

export interface User {
  id: string;
  email: string;
  name: string | null;
  role: UserRole;
  createdAt: Date;
  updatedAt: Date;
}

const BCRYPT_ROUNDS = 12;

/**
 * Create a new user. First user auto-promoted to admin.
 */
export function createUser(
  db: DbInstance,
  email: string,
  password: string,
  name?: string
): User {
  if (password.length < 8) {
    throw new Error('Password must be at least 8 characters');
  }

  // Check if email already exists
  const existing = db.select().from(users).where(eq(users.email, email)).get();
  if (existing) {
    throw new Error('Email already registered');
  }

  // First user gets admin role — use count() for efficiency
  const [{ total }] = db.select({ total: count() }).from(users).all();
  const role: UserRole = total === 0 ? 'admin' : 'viewer';

  const now = new Date();
  const id = crypto.randomUUID();
  const passwordHash = bcrypt.hashSync(password, BCRYPT_ROUNDS);

  db.insert(users).values({
    id,
    email,
    passwordHash,
    name: name || null,
    role,
    createdAt: now,
    updatedAt: now,
  }).run();

  return { id, email, name: name || null, role, createdAt: now, updatedAt: now };
}

/**
 * Get user by email
 */
export function getUserByEmail(db: DbInstance, email: string) {
  return db.select().from(users).where(eq(users.email, email)).get() || null;
}

/**
 * Get user by ID (without password hash)
 */
export function getUserById(db: DbInstance, id: string): User | null {
  const user = db.select().from(users).where(eq(users.id, id)).get();
  if (!user) return null;
  return {
    id: user.id,
    email: user.email,
    name: user.name,
    role: user.role as UserRole,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
  };
}

/**
 * Verify password against stored hash
 */
export function verifyPassword(hash: string, password: string): boolean {
  return bcrypt.compareSync(password, hash);
}

/**
 * Update user role (admin only)
 */
export function updateUserRole(db: DbInstance, userId: string, role: UserRole): void {
  db.update(users)
    .set({ role, updatedAt: new Date() })
    .where(eq(users.id, userId))
    .run();
}
