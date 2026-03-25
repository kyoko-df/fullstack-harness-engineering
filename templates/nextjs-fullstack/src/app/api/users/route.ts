/**
 * Layer 4 (Runtime): Next.js App Router API route — users collection.
 * May import from: types, config, repository, service.
 * Must NOT import from: components (ui layer).
 */
import { NextRequest, NextResponse } from 'next/server';
import { listUsers, registerUser } from '@/service';

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const page = Number(searchParams.get('page') ?? '1');
  const pageSize = Number(searchParams.get('pageSize') ?? '20');

  const result = await listUsers(page, pageSize);
  return NextResponse.json(result);
}

export async function POST(request: NextRequest) {
  const body = await request.json() as { email: string; name?: string };
  const result = await registerUser(body);

  if (!result.ok) {
    return NextResponse.json(
      { error: result.error },
      { status: result.error.statusCode },
    );
  }
  return NextResponse.json(result.data, { status: 201 });
}
