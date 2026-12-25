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

export async function GET(request: Request) {
  const auth = requireAdmin(request);
  if (auth.response) return auth.response;

  const updates = await prisma.progressUpdate.findMany({
    orderBy: [{ building: { sortOrder: 'asc' } }, { sortOrder: 'asc' }, { createdAt: 'desc' }],
    include: { building: { select: { id: true, name: true, project: { select: { id: true, name: true } } } } },
  });
  return NextResponse.json({ updates });
}

export async function POST(request: Request) {
  const auth = requireAdmin(request);
  if (auth.response) return auth.response;

  const body = await readJson<Record<string, unknown>>(request);
  if (!body) return jsonError('Некорректный запрос');

  const buildingId = asString(body.buildingId);
  const month = asString(body.month);
  const title = asString(body.title);
  const imageUrl = asString(body.imageUrl);
  if (!buildingId) return jsonError('Выберите корпус');
  if (!month) return jsonError('Укажите месяц (например, «Декабрь 2026»)');
  if (!title) return jsonError('Укажите заголовок фотоотчёта');
  if (!imageUrl) return jsonError('Загрузите фото или укажите ссылку');

  const building = await prisma.building.findUnique({ where: { id: buildingId } });
  if (!building) return jsonError('Корпус не найден');

  const update = await prisma.progressUpdate.create({
    data: {
      buildingId,
      month,
      title,
      description: asOptionalString(body.description),
      imageUrl,
      isPublished: body.isPublished === undefined ? true : asBool(body.isPublished),
      sortOrder: asInt(body.sortOrder, 0),
    },
  });
  revalidateProjects();
  return NextResponse.json({ ok: true, id: update.id });
}
