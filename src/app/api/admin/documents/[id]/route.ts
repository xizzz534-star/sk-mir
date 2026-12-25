import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import {
  asInt,
  asOptionalString,
  asString,
  jsonError,
  readJson,
  requireAdmin,
  revalidateProjects,
} from '@/lib/api';

const CATEGORIES = ['PERMIT', 'PROJECT_DECLARATION', 'EXPERTISE', 'OTHER'];
type Ctx = { params: Promise<{ id: string }> };

export async function GET(request: Request, ctx: Ctx) {
  const auth = requireAdmin(request);
  if (auth.response) return auth.response;
  const { id } = await ctx.params;
  const document = await prisma.document.findUnique({
    where: { id },
    include: { building: { select: { id: true, name: true } } },
  });
  if (!document) return jsonError('Документ не найден', 404);
  return NextResponse.json({ document });
}

export async function PATCH(request: Request, ctx: Ctx) {
  const auth = requireAdmin(request);
  if (auth.response) return auth.response;
  const { id } = await ctx.params;
  const existing = await prisma.document.findUnique({ where: { id } });
  if (!existing) return jsonError('Документ не найден', 404);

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
  if (has('title')) {
    const title = asString(body.title);
    if (!title) return jsonError('Укажите название документа');
    data.title = title;
  }
  if (has('category')) {
    const category = asString(body.category);
    if (!CATEGORIES.includes(category)) return jsonError('Некорректная категория');
    data.category = category;
  }
  if (has('fileUrl')) {
    const fileUrl = asString(body.fileUrl);
    if (!fileUrl) return jsonError('Загрузите PDF или укажите ссылку');
    data.fileUrl = fileUrl;
  }
  if (has('fileName')) data.fileName = asOptionalString(body.fileName);
  if (has('fileSize')) data.fileSize = asOptionalString(body.fileSize);
  if (has('sortOrder')) data.sortOrder = asInt(body.sortOrder, existing.sortOrder);

  await prisma.document.update({ where: { id }, data });
  revalidateProjects();
  return NextResponse.json({ ok: true });
}

export async function DELETE(request: Request, ctx: Ctx) {
  const auth = requireAdmin(request);
  if (auth.response) return auth.response;
  const { id } = await ctx.params;
  const existing = await prisma.document.findUnique({ where: { id } });
  if (!existing) return jsonError('Документ не найден', 404);
  await prisma.document.delete({ where: { id } });
  revalidateProjects();
  return NextResponse.json({ ok: true });
}
