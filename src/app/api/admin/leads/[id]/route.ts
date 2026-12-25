import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { asString, jsonError, readJson, requireAdmin } from '@/lib/api';

const STATUSES = ['NEW', 'IN_PROGRESS', 'DONE'];
type Ctx = { params: Promise<{ id: string }> };

export async function PATCH(request: Request, ctx: Ctx) {
  const auth = requireAdmin(request);
  if (auth.response) return auth.response;
  const { id } = await ctx.params;
  const existing = await prisma.lead.findUnique({ where: { id } });
  if (!existing) return jsonError('Заявка не найдена', 404);

  const body = await readJson<Record<string, unknown>>(request);
  if (!body) return jsonError('Некорректный запрос');
  const status = asString(body.status);
  if (!STATUSES.includes(status)) return jsonError('Некорректный статус заявки');

  await prisma.lead.update({ where: { id }, data: { status } });
  return NextResponse.json({ ok: true });
}

export async function DELETE(request: Request, ctx: Ctx) {
  const auth = requireAdmin(request);
  if (auth.response) return auth.response;
  const { id } = await ctx.params;
  const existing = await prisma.lead.findUnique({ where: { id } });
  if (!existing) return jsonError('Заявка не найдена', 404);
  await prisma.lead.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
