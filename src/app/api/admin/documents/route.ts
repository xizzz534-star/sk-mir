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

export async function GET(request: Request) {
  const auth = requireAdmin(request);
  if (auth.response) return auth.response;

  const documents = await prisma.document.findMany({
    orderBy: [{ building: { sortOrder: 'asc' } }, { sortOrder: 'asc' }],
    include: { building: { select: { id: true, name: true, project: { select: { id: true, name: true } } } } },
  });
  return NextResponse.json({ documents });
}

export async function POST(request: Request) {
  const auth = requireAdmin(request);
  if (auth.response) return auth.response;

  const body = await readJson<Record<string, unknown>>(request);
  if (!body) return jsonError('Некорректный запрос');

  const buildingId = asString(body.buildingId);
  const title = asString(body.title);
  const category = asString(body.category, 'OTHER');
  const fileUrl = asString(body.fileUrl);

  if (!buildingId) return jsonError('Выберите корпус');
  if (!title) return jsonError('Укажите название документа');
  if (!CATEGORIES.includes(category)) return jsonError('Некорректная категория');
  if (!fileUrl) return jsonError('Загрузите PDF или укажите ссылку');

  const building = await prisma.building.findUnique({ where: { id: buildingId } });
  if (!building) return jsonError('Корпус не найден');

  const doc = await prisma.document.create({
    data: {
      buildingId,
      title,
      category,
      fileUrl,
      fileName: asOptionalString(body.fileName),
      fileSize: asOptionalString(body.fileSize),
      sortOrder: asInt(body.sortOrder, 0),
    },
  });
  revalidateProjects();
  return NextResponse.json({ ok: true, id: doc.id });
}
