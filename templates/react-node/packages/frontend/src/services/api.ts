/**
 * Service layer (frontend): API client — the ONLY place fetch() calls are made.
 * Imports types from @app/shared. Never calls fetch() from components directly.
 */
import type {
  CreateUserInput,
  PaginatedResult,
  UpdateUserInput,
  User,
} from '@app/shared';

const BASE_URL = import.meta.env['VITE_API_URL'] ?? 'http://localhost:3001';

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${BASE_URL}${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...init,
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ message: res.statusText }));
    throw new Error((err as { message: string }).message);
  }
  return res.json() as Promise<T>;
}

export const usersApi = {
  list: (page = 1, pageSize = 20) =>
    request<PaginatedResult<User>>(`/api/users?page=${page}&pageSize=${pageSize}`),

  get: (id: string) => request<User>(`/api/users/${id}`),

  create: (input: CreateUserInput) =>
    request<User>('/api/users', { method: 'POST', body: JSON.stringify(input) }),

  update: (id: string, input: UpdateUserInput) =>
    request<User>(`/api/users/${id}`, { method: 'PATCH', body: JSON.stringify(input) }),

  remove: (id: string) =>
    request<void>(`/api/users/${id}`, { method: 'DELETE' }),
};
