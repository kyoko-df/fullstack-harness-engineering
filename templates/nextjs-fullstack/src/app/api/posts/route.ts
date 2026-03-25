/**
 * Layer 4 (Runtime): Next.js App Router API route — posts collection.
 */
import { NextRequest, NextResponse } from 'next/server';
import { listPosts, publishPost } from '@/service';

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const page = Number(searchParams.get('page') ?? '1');
  const pageSize = Number(searchParams.get('pageSize') ?? '20');

  const result = await listPosts(page, pageSize, true);
  return NextResponse.json(result);
}

export async function POST(request: NextRequest) {
  const body = await request.json() as {
    title: string;
    content?: string;
    published?: boolean;
    authorId: string;
  };
  const result = await publishPost(body);
  if (!result.ok) {
    return NextResponse.json({ error: result.error }, { status: result.error.statusCode });
  }
  return NextResponse.json(result.data, { status: 201 });
}
