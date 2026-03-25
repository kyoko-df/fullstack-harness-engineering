/**
 * Layer 0: Pure type definitions — zero runtime dependencies.
 * All types used across the application are declared here.
 * This layer may NOT import from any other src/ layer.
 */

export interface User {
  id: string;
  email: string;
  name: string | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface Post {
  id: string;
  title: string;
  content: string | null;
  published: boolean;
  authorId: string;
  createdAt: Date;
  updatedAt: Date;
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

export type CreateUserInput = Pick<User, 'email'> & { name?: string };
export type UpdateUserInput = Partial<Pick<User, 'email' | 'name'>>;

export type CreatePostInput = Pick<Post, 'title'> & {
  content?: string;
  published?: boolean;
  authorId: string;
};
export type UpdatePostInput = Partial<Pick<Post, 'title' | 'content' | 'published'>>;

export interface ApiError {
  code: string;
  message: string;
  statusCode: number;
}

export type Result<T> = { ok: true; data: T } | { ok: false; error: ApiError };
