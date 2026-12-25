import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { prisma } from '@/lib/prisma';
import { createSessionToken, sessionCookieOptions, toAdminUser } from '@/lib/auth';
import { ADMIN_COOKIE } from '@/lib/constants';

export async function POST(request: Request) {
  let body: { email?: string; password?: string };
  try {
    body = (await request.json()) as { email?: string; password?: string };
  } catch {
    return NextResponse.json({ error: 'Некорректный запрос' }, { status: 400 });
  }

  const email = (body.email || '').trim().toLowerCase();
  const password = body.password || '';
  if (!email || !password) {
    return NextResponse.json({ error: 'Укажите email и пароль' }, { status: 400 });
  }

  const user = await prisma.user.findFirst({ where: { email: { equals: email } } });
  // SQLite Prisma не поддерживает mode: 'insensitive' — ищем точное совпадение и ниже fallback по всем
  const candidate =
    user ||
    (await prisma.user.findMany()).find((u) => u.email.toLowerCase() === email) ||
    null;

  if (!candidate) {
    return NextResponse.json({ error: 'Неверный email или пароль' }, { status: 401 });
  }

  const valid = await bcrypt.compare(password, candidate.passwordHash);
  if (!valid) {
    return NextResponse.json({ error: 'Неверный email или пароль' }, { status: 401 });
  }

  const admin = toAdminUser(candidate);
  const token = createSessionToken(admin);
  const response = NextResponse.json({ ok: true, user: admin });
  response.cookies.set(ADMIN_COOKIE, token, sessionCookieOptions());
  return response;
}
