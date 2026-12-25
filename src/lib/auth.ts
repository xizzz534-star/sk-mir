import crypto from 'crypto';
import { cookies } from 'next/headers';
import { ADMIN_COOKIE } from './constants';
import type { AdminUser } from './types';

const SESSION_TTL_MS = 7 * 24 * 60 * 60 * 1000;

export interface SessionPayload extends AdminUser {
  exp: number;
}

function getSecret(): string {
  const secret = process.env.AUTH_SECRET?.trim();
  const isUsable = Boolean(secret && secret.length >= 32 && !/change-me|demo|placeholder/i.test(secret));
  if (isUsable && secret) return secret;
  if (process.env.NODE_ENV === 'production') {
    throw new Error('AUTH_SECRET не настроен: задайте длинную случайную строку в переменных окружения');
  }
  return secret || 'mir-sk-demo-secret-change-me-in-production';
}

function base64url(input: string | Buffer): string {
  return Buffer.from(input)
    .toString('base64')
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/g, '');
}

export function createSessionToken(user: AdminUser): string {
  const payload: SessionPayload = {
    ...user,
    exp: Date.now() + SESSION_TTL_MS,
  };
  const body = base64url(JSON.stringify(payload));
  const signature = base64url(crypto.createHmac('sha256', getSecret()).update(body).digest());
  return `${body}.${signature}`;
}

export function verifySessionToken(token: string | undefined | null): SessionPayload | null {
  if (!token) return null;
  const [body, signature] = token.split('.');
  if (!body || !signature) return null;
  const expected = base64url(crypto.createHmac('sha256', getSecret()).update(body).digest());
  const a = Buffer.from(signature);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
  try {
    const payload = JSON.parse(Buffer.from(body.replace(/-/g, '+').replace(/_/g, '/'), 'base64').toString('utf8')) as SessionPayload;
    if (!payload.exp || payload.exp < Date.now()) return null;
    return payload;
  } catch {
    return null;
  }
}

export function getSessionFromRequest(request: Request): SessionPayload | null {
  const cookieHeader = request.headers.get('cookie') || '';
  const match = cookieHeader
    .split(';')
    .map((part) => part.trim())
    .find((part) => part.startsWith(`${ADMIN_COOKIE}=`));
  if (!match) return null;
  const value = decodeURIComponent(match.slice(ADMIN_COOKIE.length + 1));
  return verifySessionToken(value);
}

export async function getServerSession(): Promise<SessionPayload | null> {
  const store = await cookies();
  return verifySessionToken(store.get(ADMIN_COOKIE)?.value);
}

export function sessionCookieOptions() {
  return {
    httpOnly: true,
    sameSite: 'lax' as const,
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: SESSION_TTL_MS / 1000,
  };
}

export function toAdminUser(payload: SessionPayload | AdminUser): AdminUser {
  return {
    id: payload.id,
    email: payload.email,
    name: payload.name,
    role: payload.role,
  };
}
