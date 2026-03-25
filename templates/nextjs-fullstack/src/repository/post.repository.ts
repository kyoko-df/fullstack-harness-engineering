/**
 * Layer 2: Repository — data access only.
 * May import from: types, config.
 * Must NOT import from: service, ui, hooks.
 */
import type {
  CreatePostInput,
  PaginatedResult,
  PostWithAuthor,
  UpdatePostInput,
} from '../types/index.js';
import { db } from '../config/db.js';

export async function findPostById(id: string): Promise<PostWithAuthor | null> {
  return db.post.findUnique({ where: { id }, include: { author: true } });
}

export async function findPosts(
  page = 1,
  pageSize = 20,
  publishedOnly = false,
): Promise<PaginatedResult<PostWithAuthor>> {
  const skip = (page - 1) * pageSize;
  const where = publishedOnly ? { published: true } : {};
  const [items, total] = await Promise.all([
    db.post.findMany({
      skip,
      take: pageSize,
      where,
      include: { author: true },
      orderBy: { createdAt: 'desc' },
    }),
    db.post.count({ where }),
  ]);
  return { items, total, page, pageSize, hasMore: skip + items.length < total };
}

export async function createPost(input: CreatePostInput): Promise<PostWithAuthor> {
  return db.post.create({ data: input, include: { author: true } });
}

export async function updatePost(
  id: string,
  input: UpdatePostInput,
): Promise<PostWithAuthor> {
  return db.post.update({ where: { id }, data: input, include: { author: true } });
}

export async function deletePost(id: string): Promise<void> {
  await db.post.delete({ where: { id } });
}
