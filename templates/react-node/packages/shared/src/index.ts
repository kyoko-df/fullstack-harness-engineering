/**
 * Shared package — types and utilities shared between frontend and backend.
 * This package has zero runtime dependencies by design.
 * Both frontend (React) and backend (Express) import from here.
 */

export interface User {
  id: string;
  email: string;
  name: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface Post {
  id: string;
  title: string;
  content: string | null;
  published: boolean;
  authorId: string;
  createdAt: string;
  updatedAt: string;
}

export interface PostWithAuthor extends Post {
  author: User;
}

export interface PaginatedResult<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
  hasMore: boolean;
}

export interface ApiError {
  code: string;
  message: string;
  statusCode: number;
}

export type Result<T> = { ok: true; data: T } | { ok: false; error: ApiError };

export type CreateUserInput = Pick<User, 'email'> & { name?: string };
export type UpdateUserInput = Partial<Pick<User, 'email' | 'name'>>;

export type CreatePostInput = Pick<Post, 'title' | 'authorId'> & {
  content?: string;
  published?: boolean;
};
export type UpdatePostInput = Partial<Pick<Post, 'title' | 'content' | 'published'>>;
