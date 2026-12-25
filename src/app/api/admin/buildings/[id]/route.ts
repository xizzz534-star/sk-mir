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
  slugify,
} from '@/lib/api';

type Ctx = { params: Promise<{ id: string }> };

export async function GET(request: Request, ctx: Ctx) {
  const auth = requireAdmin(request);
  if (auth.response) return auth.response;
  const { id } = await ctx.params;

  const building = await prisma.building.findUnique({
    where: { id },
    include: { project: { select: { id: true, name: true } }, _count: { select: { units: true } } },
  });
  if (!building) return jsonError('Корпус не найден', 404);
  return NextResponse.json({ building });
}

export async function PATCH(request: Request, ctx: Ctx) {
  const auth = requireAdmin(request);
  if (auth.response) return auth.response;
  const { id } = await ctx.params;

  const existing = await prisma.building.findUnique({ where: { id } });
  if (!existing) return jsonError('Корпус не найден', 404);

  const body = await readJson<Record<string, unknown>>(request);
  if (!body) return jsonError('Некорректный запрос');
  const has = (key: string) => Object.prototype.hasOwnProperty.call(body, key);
  const data: Record<string, unknown> = {};

  if (has('projectId')) {
    const projectId = asString(body.projectId);
    const project = await prisma.project.findUnique({ where: { id: projectId } });
    if (!project) return jsonError('Объект не найден');
    data.projectId = projectId;
  }
  if (has('name')) {
    const name = asString(body.name);
    if (!name) return jsonError('Укажите название корпуса');
    data.name = name;
  }
  if (has('slug')) {
    const slug = slugify(asString(body.slug));
    if (slug && slug !== existing.slug) {
      const projectId = (data.projectId as string) || existing.projectId;
      const busy = await prisma.building.findFirst({ where: { projectId, slug, NOT: { id } } });
      if (busy) return jsonError('Такой адрес (slug) уже занят в этом объекте');
      data.slug = slug;
    }
  }
  if (has('floors')) data.floors = Math.max(1, asInt(body.floors, existing.floors));
  if (has('completionDate')) data.completionDate = asString(body.completionDate) || 'уточняется';
  if (has('description')) data.description = asOptionalString(body.description);
  if (has('progress')) data.progress = Math.max(0, Math.min(100, asInt(body.progress, existing.progress)));
  if (has('sortOrder')) data.sortOrder = asInt(body.sortOrder, existing.sortOrder);

  await prisma.building.update({ where: { id }, data });
  revalidateProjects();
  return NextResponse.json({ ok: true });
}

export async function DELETE(request: Request, ctx: Ctx) {
  const auth = requireAdmin(request);
  if (auth.response) return auth.response;
  const { id } = await ctx.params;
  const existing = await prisma.building.findUnique({
    where: { id },
    include: { _count: { select: { units: true } } },
  });
  if (!existing) return jsonError('Корпус не найден', 404);
  if (existing._count.units > 0) {
    return jsonError('Сначала удалите или перенесите помещения этого корпуса');
  }
  await prisma.building.delete({ where: { id } });
  revalidateProjects();
  return NextResponse.json({ ok: true });
}
