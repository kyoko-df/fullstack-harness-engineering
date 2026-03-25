/**
 * Layer 3: Service — business logic.
 * May import from: types, config, repository.
 * Must NOT import from: routes (runtime layer).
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

export function getUserById(id: string): Result<User> {
  const user = findUserById(id);
  if (!user) {
    return { ok: false, error: { code: 'NOT_FOUND', message: `User ${id} not found`, statusCode: 404 } };
  }
  return { ok: true, data: user };
}

export function listUsers(page?: number, pageSize?: number) {
  return findUsers(page, pageSize);
}

export function registerUser(input: CreateUserInput): Result<User> {
  const existing = findUserByEmail(input.email);
  if (existing) {
    return {
      ok: false,
      error: { code: 'CONFLICT', message: `Email ${input.email} already registered`, statusCode: 409 },
    };
  }
  const user = createUser(input);
  return { ok: true, data: user };
}

export function editUser(id: string, input: UpdateUserInput): Result<User> {
  const existing = findUserById(id);
  if (!existing) {
    return { ok: false, error: { code: 'NOT_FOUND', message: `User ${id} not found`, statusCode: 404 } };
  }
  if (input.email && input.email !== existing.email) {
    const taken = findUserByEmail(input.email);
    if (taken) {
      return {
        ok: false,
        error: { code: 'CONFLICT', message: `Email ${input.email} already in use`, statusCode: 409 },
      };
    }
  }
  const user = updateUser(id, input);
  return { ok: true, data: user };
}

export function removeUser(id: string): Result<void> {
  const existing = findUserById(id);
  if (!existing) {
    return { ok: false, error: { code: 'NOT_FOUND', message: `User ${id} not found`, statusCode: 404 } };
  }
  deleteUser(id);
  return { ok: true, data: undefined };
}
