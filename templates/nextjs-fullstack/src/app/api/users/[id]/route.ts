/**
 * Layer 4 (Runtime): Next.js App Router API route — single user resource.
 */
import { NextRequest, NextResponse } from 'next/server';
import { editUser, getUserById, removeUser } from '@/service';

interface RouteContext {
  params: { id: string };
}

export async function GET(_request: NextRequest, { params }: RouteContext) {
  const result = await getUserById(params.id);
  if (!result.ok) {
    return NextResponse.json({ error: result.error }, { status: result.error.statusCode });
  }
  return NextResponse.json(result.data);
}

export async function PATCH(request: NextRequest, { params }: RouteContext) {
  const body = await request.json() as { email?: string; name?: string };
  const result = await editUser(params.id, body);
  if (!result.ok) {
    return NextResponse.json({ error: result.error }, { status: result.error.statusCode });
  }
  return NextResponse.json(result.data);
}

export async function DELETE(_request: NextRequest, { params }: RouteContext) {
  const result = await removeUser(params.id);
  if (!result.ok) {
    return NextResponse.json({ error: result.error }, { status: result.error.statusCode });
  }
  return new NextResponse(null, { status: 204 });
}
