import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import {
  asInt,
  asJsonArray,
  asNumber,
  asOptionalInt,
  asOptionalNumber,
  asOptionalString,
  asString,
  jsonError,
  readJson,
  requireAdmin,
  revalidateProjects,
} from '@/lib/api';

const UNIT_TYPES = ['APARTMENT', 'OFFICE', 'STORAGE'];
const UNIT_STATUSES = ['AVAILABLE', 'RESERVED', 'SOLD'];

export async function GET(request: Request) {
  const auth = requireAdmin(request);
  if (auth.response) return auth.response;

  const units = await prisma.unit.findMany({
    orderBy: [{ building: { sortOrder: 'asc' } }, { sortOrder: 'asc' }],
    include: {
      building: {
        select: { id: true, name: true, project: { select: { id: true, name: true, slug: true } } },
      },
    },
  });

  return NextResponse.json({
    units: units.map((u) => ({
      ...u,
      features: (() => {
        try {
          return JSON.parse(u.features);
        } catch {
          return [];
        }
      })(),
      buildingName: u.building.name,
      projectName: u.building.project.name,
      projectId: u.building.project.id,
    })),
  });
}

export async function POST(request: Request) {
  const auth = requireAdmin(request);
  if (auth.response) return auth.response;

  const body = await readJson<Record<string, unknown>>(request);
  if (!body) return jsonError('Некорректный запрос');

  const buildingId = asString(body.buildingId);
  const number = asString(body.number);
  const type = asString(body.type, 'APARTMENT');
  const status = asString(body.status, 'AVAILABLE');
  const area = asNumber(body.area, 0);
  const price = asInt(body.price, 0);

  if (!buildingId) return jsonError('Выберите корпус');
  if (!number) return jsonError('Укажите номер помещения');
  if (!UNIT_TYPES.includes(type)) return jsonError('Некорректный тип помещения');
  if (!UNIT_STATUSES.includes(status)) return jsonError('Некорректный статус');
  if (area <= 0) return jsonError('Площадь должна быть больше нуля');
  if (price <= 0) return jsonError('Цена должна быть больше нуля');

  const building = await prisma.building.findUnique({ where: { id: buildingId } });
  if (!building) return jsonError('Корпус не найден');

  const pricePerMeter = asOptionalInt(body.pricePerMeter) ?? Math.round(price / area);

  try {
    const unit = await prisma.unit.create({
      data: {
        buildingId,
        number,
        type,
        rooms: type === 'APARTMENT' ? asOptionalInt(body.rooms) : null,
        floor: asInt(body.floor, type === 'APARTMENT' ? 1 : 1),
        area,
        livingArea: asOptionalNumber(body.livingArea),
        kitchenArea: asOptionalNumber(body.kitchenArea),
        price,
        pricePerMeter,
        status,
        layoutImage: asOptionalString(body.layoutImage),
        description: asOptionalString(body.description),
        features: asJsonArray(body.features),
        ceilingHeight: asOptionalNumber(body.ceilingHeight),
        balcony: asOptionalString(body.balcony),
        bathroom: asOptionalString(body.bathroom),
        windowView: asOptionalString(body.windowView),
        sortOrder: asInt(body.sortOrder, 0),
      },
    });
    revalidateProjects();
    return NextResponse.json({ ok: true, id: unit.id });
  } catch (error) {
    const message = String(error);
    if (message.includes('Unique constraint')) {
      return jsonError('Помещение с таким номером уже есть в этом корпусе');
    }
    return jsonError('Не удалось сохранить помещение', 500);
  }
}
