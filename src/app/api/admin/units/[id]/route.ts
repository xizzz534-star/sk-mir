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

type Ctx = { params: Promise<{ id: string }> };

export async function GET(request: Request, ctx: Ctx) {
  const auth = requireAdmin(request);
  if (auth.response) return auth.response;
  const { id } = await ctx.params;

  const unit = await prisma.unit.findUnique({
    where: { id },
    include: { building: { select: { id: true, name: true, projectId: true } } },
  });
  if (!unit) return jsonError('Помещение не найдено', 404);
  let features: string[] = [];
  try {
    features = JSON.parse(unit.features);
  } catch {
    features = [];
  }
  return NextResponse.json({ unit: { ...unit, features } });
}

export async function PATCH(request: Request, ctx: Ctx) {
  const auth = requireAdmin(request);
  if (auth.response) return auth.response;
  const { id } = await ctx.params;

  const existing = await prisma.unit.findUnique({ where: { id } });
  if (!existing) return jsonError('Помещение не найдено', 404);

  const body = await readJson<Record<string, unknown>>(request);
  if (!body) return jsonError('Некорректный запрос');

  const has = (key: string) => Object.prototype.hasOwnProperty.call(body, key);
  const data: Record<string, unknown> = {};

  if (has('buildingId')) {
    const buildingId = asString(body.buildingId);
    const building = buildingId ? await prisma.building.findUnique({ where: { id: buildingId } }) : null;
    if (!building) return jsonError('Корпус не найден');
    data.buildingId = buildingId;
  }
  if (has('number')) {
    const number = asString(body.number);
    if (!number) return jsonError('Укажите номер помещения');
    data.number = number;
  }
  if (has('type')) {
    const type = asString(body.type);
    if (!UNIT_TYPES.includes(type)) return jsonError('Некорректный тип помещения');
    data.type = type;
    if (type !== 'APARTMENT') data.rooms = null;
  }
  if (has('status')) {
    const status = asString(body.status);
    if (!UNIT_STATUSES.includes(status)) return jsonError('Некорректный статус');
    data.status = status;
  }
  if (has('rooms')) data.rooms = data.type && data.type !== 'APARTMENT' ? null : asOptionalInt(body.rooms);
  if (has('floor')) data.floor = asInt(body.floor, existing.floor);
  if (has('area')) {
    const area = asNumber(body.area, 0);
    if (area <= 0) return jsonError('Площадь должна быть больше нуля');
    data.area = area;
  }
  if (has('livingArea')) data.livingArea = asOptionalNumber(body.livingArea);
  if (has('kitchenArea')) data.kitchenArea = asOptionalNumber(body.kitchenArea);
  if (has('price')) {
    const price = asInt(body.price, 0);
    if (price <= 0) return jsonError('Цена должна быть больше нуля');
    data.price = price;
  }
  if (has('pricePerMeter')) {
    data.pricePerMeter = asOptionalInt(body.pricePerMeter);
  } else if (has('price') || has('area')) {
    const nextPrice = typeof data.price === 'number' ? data.price : existing.price;
    const nextArea = typeof data.area === 'number' ? data.area : existing.area;
    data.pricePerMeter = Math.round(nextPrice / nextArea);
  }
  if (has('layoutImage')) data.layoutImage = asOptionalString(body.layoutImage);
  if (has('description')) data.description = asOptionalString(body.description);
  if (has('features')) data.features = asJsonArray(body.features);
  if (has('ceilingHeight')) data.ceilingHeight = asOptionalNumber(body.ceilingHeight);
  if (has('balcony')) data.balcony = asOptionalString(body.balcony);
  if (has('bathroom')) data.bathroom = asOptionalString(body.bathroom);
  if (has('windowView')) data.windowView = asOptionalString(body.windowView);
  if (has('sortOrder')) data.sortOrder = asInt(body.sortOrder, existing.sortOrder);

  try {
    const unit = await prisma.unit.update({ where: { id }, data });
    revalidateProjects();
    return NextResponse.json({ ok: true, unit });
  } catch (error) {
    if (String(error).includes('Unique constraint')) {
      return jsonError('Помещение с таким номером уже есть в этом корпусе');
    }
    return jsonError('Не удалось сохранить помещение', 500);
  }
}

export async function DELETE(request: Request, ctx: Ctx) {
  const auth = requireAdmin(request);
  if (auth.response) return auth.response;
  const { id } = await ctx.params;
  const existing = await prisma.unit.findUnique({ where: { id } });
  if (!existing) return jsonError('Помещение не найдено', 404);
  await prisma.unit.delete({ where: { id } });
  revalidateProjects();
  return NextResponse.json({ ok: true });
}
