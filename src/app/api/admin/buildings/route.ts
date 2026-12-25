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

export async function GET(request: Request) {
  const auth = requireAdmin(request);
  if (auth.response) return auth.response;

  const buildings = await prisma.building.findMany({
    orderBy: [{ project: { sortOrder: 'asc' } }, { sortOrder: 'asc' }],
    include: {
      project: { select: { id: true, name: true, slug: true } },
      _count: { select: { units: true, progressUpdates: true, documents: true } },
    },
  });
  return NextResponse.json({ buildings });
}

export async function POST(request: Request) {
  const auth = requireAdmin(request);
  if (auth.response) return auth.response;

  const body = await readJson<Record<string, unknown>>(request);
  if (!body) return jsonError('Некорректный запрос');

  const projectId = asString(body.projectId);
  const name = asString(body.name);
  if (!projectId) return jsonError('Выберите объект');
  if (!name) return jsonError('Укажите название корпуса');

  const project = await prisma.project.findUnique({ where: { id: projectId } });
  if (!project) return jsonError('Объект не найден');

  let slug = slugify(asString(body.slug) || name) || `building-${Date.now()}`;
  const busy = await prisma.building.findFirst({ where: { projectId, slug } });
  if (busy) slug = `${slug}-${Math.random().toString(36).slice(2, 5)}`;

  const building = await prisma.building.create({
    data: {
      projectId,
      name,
      slug,
      floors: Math.max(1, asInt(body.floors, 5)),
      completionDate: asString(body.completionDate) || 'уточняется',
      description: asOptionalString(body.description),
      progress: Math.max(0, Math.min(100, asInt(body.progress, 0))),
      sortOrder: asInt(body.sortOrder, 0),
    },
  });
  revalidateProjects();
  return NextResponse.json({ ok: true, id: building.id });
}
