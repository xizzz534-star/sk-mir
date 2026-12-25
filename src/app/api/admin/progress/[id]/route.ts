import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import {
  asBool,
  asInt,
  asOptionalString,
  asString,
  jsonError,
  readJson,
  requireAdmin,
  revalidateProjects,
} from '@/lib/api';

type Ctx = { params: Promise<{ id: string }> };

export async function GET(request: Request, ctx: Ctx) {
  const auth = requireAdmin(request);
  if (auth.response) return auth.response;
  const { id } = await ctx.params;
  const update = await prisma.progressUpdate.findUnique({
    where: { id },
    include: { building: { select: { id: true, name: true } } },
  });
  if (!update) return jsonError('Фотоотчёт не найден', 404);
  return NextResponse.json({ update });
}

export async function PATCH(request: Request, ctx: Ctx) {
  const auth = requireAdmin(request);
  if (auth.response) return auth.response;
  const { id } = await ctx.params;
  const existing = await prisma.progressUpdate.findUnique({ where: { id } });
  if (!existing) return jsonError('Фотоотчёт не найден', 404);

  const body = await readJson<Record<string, unknown>>(request);
  if (!body) return jsonError('Некорректный запрос');
  const has = (key: string) => Object.prototype.hasOwnProperty.call(body, key);
  const data: Record<string, unknown> = {};

  if (has('buildingId')) {
    const buildingId = asString(body.buildingId);
    const building = await prisma.building.findUnique({ where: { id: buildingId } });
    if (!building) return jsonError('Корпус не найден');
    data.buildingId = buildingId;
  }
  if (has('month')) {
    const month = asString(body.month);
    if (!month) return jsonError('Укажите месяц');
    data.month = month;
  }
  if (has('title')) {
    const title = asString(body.title);
    if (!title) return jsonError('Укажите заголовок');
    data.title = title;
  }
  if (has('imageUrl')) {
    const imageUrl = asString(body.imageUrl);
    if (!imageUrl) return jsonError('Загрузите фото или укажите ссылку');
    data.imageUrl = imageUrl;
  }
  if (has('description')) data.description = asOptionalString(body.description);
  if (has('isPublished')) data.isPublished = asBool(body.isPublished);
  if (has('sortOrder')) data.sortOrder = asInt(body.sortOrder, existing.sortOrder);

  await prisma.progressUpdate.update({ where: { id }, data });
  revalidateProjects();
  return NextResponse.json({ ok: true });
}

export async function DELETE(request: Request, ctx: Ctx) {
  const auth = requireAdmin(request);
  if (auth.response) return auth.response;
  const { id } = await ctx.params;
  const existing = await prisma.progressUpdate.findUnique({ where: { id } });
  if (!existing) return jsonError('Фотоотчёт не найден', 404);
  await prisma.progressUpdate.delete({ where: { id } });
  revalidateProjects();
  return NextResponse.json({ ok: true });
}
