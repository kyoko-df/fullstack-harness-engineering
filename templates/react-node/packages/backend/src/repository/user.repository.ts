/**
 * Layer 2: Repository — in-memory store for demo purposes.
 * Replace with a real DB client (Prisma, Drizzle, etc.) in production.
 */
import type { CreateUserInput, PaginatedResult, UpdateUserInput, User } from '../types/index.js';
import { randomUUID } from 'node:crypto';

const store = new Map<string, User>();

export function findUserById(id: string): User | null {
  return store.get(id) ?? null;
}

export function findUserByEmail(email: string): User | null {
  for (const u of store.values()) {
    if (u.email === email) return u;
  }
  return null;
}

export function findUsers(page = 1, pageSize = 20): PaginatedResult<User> {
  const all = [...store.values()].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
  );
  const skip = (page - 1) * pageSize;
  const items = all.slice(skip, skip + pageSize);
  return { items, total: all.length, page, pageSize, hasMore: skip + items.length < all.length };
}

export function createUser(input: CreateUserInput): User {
  const now = new Date().toISOString();
  const user: User = { id: randomUUID(), name: null, ...input, createdAt: now, updatedAt: now };
  store.set(user.id, user);
  return user;
}

export function updateUser(id: string, input: UpdateUserInput): User {
  const existing = store.get(id);
  if (!existing) throw new Error(`User ${id} not found`);
  const updated = { ...existing, ...input, updatedAt: new Date().toISOString() };
  store.set(id, updated);
  return updated;
}

export function deleteUser(id: string): void {
  store.delete(id);
}
