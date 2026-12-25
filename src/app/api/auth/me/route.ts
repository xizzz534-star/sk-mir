import { NextResponse } from 'next/server';
import { getSessionFromRequest, toAdminUser } from '@/lib/auth';

export async function GET(request: Request) {
  const session = getSessionFromRequest(request);
  if (!session) {
    return NextResponse.json({ error: 'Не авторизован' }, { status: 401 });
  }
  return NextResponse.json({ user: toAdminUser(session) });
}
