import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import {
  asBool,
  asInt,
  asNumber,
  asOptionalString,
  asString,
  asStringArray,
  jsonError,
  readJson,
  requireAdmin,
  revalidateProjects,
  slugify,
} from '@/lib/api';
import { parseAdvantages, parseAdvantagesString, parseJsonArrayString } from '@/lib/project-parse';

type Ctx = { params: Promise<{ id: string }> };

const TEXT_FIELDS = [
  'name',
  'tagline',
  'description',
  'address',
  'city',
  'heroTitle',
  'heroSubtitle',
  'heroImage',
  'phone',
  'email',
] as const;
const NULLABLE_FIELDS = ['shortName', 'phoneSales', 'telegram', 'whatsapp', 'metrikaId', 'ogImage'] as const;

export async function GET(request: Request, ctx: Ctx) {
  const auth = requireAdmin(request);
  if (auth.response) return auth.response;
  const { id } = await ctx.params;

  const project = await prisma.project.findUnique({
    where: { id },
    include: { buildings: { orderBy: { sortOrder: 'asc' } } },
  });
  if (!project) return jsonError('Объект не найден', 404);

  return NextResponse.json({
    project: {
      ...project,
      usp: parseJsonArrayString(project.usp),
      advantages: parseAdvantagesString(project.advantages),
    },
  });
}

export async function PATCH(request: Request, ctx: Ctx) {
  const auth = requireAdmin(request);
  if (auth.response) return auth.response;
  const { id } = await ctx.params;

  const existing = await prisma.project.findUnique({ where: { id } });
  if (!existing) return jsonError('Объект не найден', 404);

  const body = await readJson<Record<string, unknown>>(request);
  if (!body) return jsonError('Некорректный запрос');
  const has = (key: string) => Object.prototype.hasOwnProperty.call(body, key);
  const data: Record<string, unknown> = {};

  for (const field of TEXT_FIELDS) {
    if (!has(field)) continue;
    const value = asString(body[field]);
    if (field === 'name' && !value) return jsonError('Укажите название объекта');
    if (value) data[field] = value;
  }
  for (const field of NULLABLE_FIELDS) {
    if (has(field)) data[field] = asOptionalString(body[field]);
  }
  if (has('slug')) {
    const slug = slugify(asString(body.slug));
    if (slug && slug !== existing.slug) {
      const busy = await prisma.project.findUnique({ where: { slug } });
      if (busy) return jsonError('Такой адрес (slug) уже занят');
      data.slug = slug;
    }
  }
  if (has('latitude')) data.latitude = asNumber(body.latitude, existing.latitude);
  if (has('longitude')) data.longitude = asNumber(body.longitude, existing.longitude);
  if (has('mapZoom')) data.mapZoom = asInt(body.mapZoom, existing.mapZoom);
  if (has('usp')) data.usp = JSON.stringify(asStringArray(body.usp));
  if (has('advantages')) data.advantages = JSON.stringify(parseAdvantages(body.advantages));
  if (has('isPublished')) data.isPublished = asBool(body.isPublished);
  if (has('isFeatured')) data.isFeatured = asBool(body.isFeatured);
  if (has('sortOrder')) data.sortOrder = asInt(body.sortOrder, existing.sortOrder);

  try {
    await prisma.project.update({ where: { id }, data: data as never });
    revalidateProjects();
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error(error);
    return jsonError('Не удалось сохранить объект', 500);
  }
}

export async function DELETE(request: Request, ctx: Ctx) {
  const auth = requireAdmin(request);
  if (auth.response) return auth.response;
  const { id } = await ctx.params;
  const existing = await prisma.project.findUnique({ where: { id } });
  if (!existing) return jsonError('Объект не найден', 404);
  await prisma.project.delete({ where: { id } });
  revalidateProjects();
  return NextResponse.json({ ok: true });
}
