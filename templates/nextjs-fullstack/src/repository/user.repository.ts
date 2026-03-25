/**
 * Layer 2: Repository — data access only.
 * May import from: types, config.
 * Must NOT import from: service, ui, hooks.
 */
import type { CreateUserInput, PaginatedResult, UpdateUserInput, User } from '../types/index.js';
import { db } from '../config/db.js';

export async function findUserById(id: string): Promise<User | null> {
  return db.user.findUnique({ where: { id } });
}

export async function findUserByEmail(email: string): Promise<User | null> {
  return db.user.findUnique({ where: { email } });
}

export async function findUsers(
  page = 1,
  pageSize = 20,
): Promise<PaginatedResult<User>> {
  const skip = (page - 1) * pageSize;
  const [items, total] = await Promise.all([
    db.user.findMany({ skip, take: pageSize, orderBy: { createdAt: 'desc' } }),
    db.user.count(),
  ]);
  return { items, total, page, pageSize, hasMore: skip + items.length < total };
}

export async function createUser(input: CreateUserInput): Promise<User> {
  return db.user.create({ data: input });
}

export async function updateUser(id: string, input: UpdateUserInput): Promise<User> {
  return db.user.update({ where: { id }, data: input });
}

export async function deleteUser(id: string): Promise<void> {
  await db.user.delete({ where: { id } });
}
