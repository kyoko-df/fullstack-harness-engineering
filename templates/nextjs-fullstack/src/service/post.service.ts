/**
 * Layer 3: Service — business logic only.
 * May import from: types, config, repository.
 * Must NOT import from: ui, hooks, app.
 */
import type {
  CreatePostInput,
  PaginatedResult,
  PostWithAuthor,
  Result,
  UpdatePostInput,
} from '../types/index.js';
import {
  createPost,
  deletePost,
  findPostById,
  findPosts,
  updatePost,
} from '../repository/index.js';
import { findUserById } from '../repository/index.js';

export async function getPostById(id: string): Promise<Result<PostWithAuthor>> {
  const post = await findPostById(id);
  if (!post) {
    return { ok: false, error: { code: 'NOT_FOUND', message: `Post ${id} not found`, statusCode: 404 } };
  }
  return { ok: true, data: post };
}

export async function listPosts(
  page?: number,
  pageSize?: number,
  publishedOnly = true,
): Promise<PaginatedResult<PostWithAuthor>> {
  return findPosts(page, pageSize, publishedOnly);
}

export async function publishPost(input: CreatePostInput): Promise<Result<PostWithAuthor>> {
  const author = await findUserById(input.authorId);
  if (!author) {
    return {
      ok: false,
      error: { code: 'NOT_FOUND', message: `Author ${input.authorId} not found`, statusCode: 404 },
    };
  }
  const post = await createPost(input);
  return { ok: true, data: post };
}

export async function editPost(
  id: string,
  input: UpdatePostInput,
): Promise<Result<PostWithAuthor>> {
  const existing = await findPostById(id);
  if (!existing) {
    return { ok: false, error: { code: 'NOT_FOUND', message: `Post ${id} not found`, statusCode: 404 } };
  }
  const post = await updatePost(id, input);
  return { ok: true, data: post };
}

export async function removePost(id: string): Promise<Result<void>> {
  const existing = await findPostById(id);
  if (!existing) {
    return { ok: false, error: { code: 'NOT_FOUND', message: `Post ${id} not found`, statusCode: 404 } };
  }
  await deletePost(id);
  return { ok: true, data: undefined };
}
