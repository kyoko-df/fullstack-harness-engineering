/**
 * Layer 3: Service — business logic only.
 * May import from: types, config, repository.
 * Must NOT import from: ui, hooks, app.
 */
import type { CreateUserInput, Result, UpdateUserInput, User } from '../types/index.js';
import {
  createUser,
  deleteUser,
  findUserByEmail,
  findUserById,
  findUsers,
  updateUser,
} from '../repository/index.js';

export async function getUserById(id: string): Promise<Result<User>> {
  const user = await findUserById(id);
  if (!user) {
    return { ok: false, error: { code: 'NOT_FOUND', message: `User ${id} not found`, statusCode: 404 } };
  }
  return { ok: true, data: user };
}

export async function listUsers(page?: number, pageSize?: number) {
  return findUsers(page, pageSize);
}

export async function registerUser(input: CreateUserInput): Promise<Result<User>> {
  const existing = await findUserByEmail(input.email);
  if (existing) {
    return {
      ok: false,
      error: { code: 'CONFLICT', message: `Email ${input.email} is already registered`, statusCode: 409 },
    };
  }
  const user = await createUser(input);
  return { ok: true, data: user };
}

export async function editUser(id: string, input: UpdateUserInput): Promise<Result<User>> {
  const existing = await findUserById(id);
  if (!existing) {
    return { ok: false, error: { code: 'NOT_FOUND', message: `User ${id} not found`, statusCode: 404 } };
  }
  if (input.email && input.email !== existing.email) {
    const emailTaken = await findUserByEmail(input.email);
    if (emailTaken) {
      return {
        ok: false,
        error: { code: 'CONFLICT', message: `Email ${input.email} is already in use`, statusCode: 409 },
      };
    }
  }
  const user = await updateUser(id, input);
  return { ok: true, data: user };
}

export async function removeUser(id: string): Promise<Result<void>> {
  const existing = await findUserById(id);
  if (!existing) {
    return { ok: false, error: { code: 'NOT_FOUND', message: `User ${id} not found`, statusCode: 404 } };
  }
  await deleteUser(id);
  return { ok: true, data: undefined };
}
