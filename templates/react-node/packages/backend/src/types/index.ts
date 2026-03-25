/**
 * Layer 0: Pure types — import from @app/shared only.
 * Re-exports shared types and declares backend-specific types.
 */
export type {
  ApiError,
  CreatePostInput,
  CreateUserInput,
  PaginatedResult,
  Post,
  PostWithAuthor,
  Result,
  UpdatePostInput,
  UpdateUserInput,
  User,
} from '@app/shared';
