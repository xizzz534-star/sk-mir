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

const TEXT_FIELDS = [
  'name',
  'shortName',
  'tagline',
  'description',
  'address',
  'city',
  'heroTitle',
  'heroSubtitle',
  'heroImage',
  'phone',
  'phoneSales',
  'email',
  'telegram',
  'whatsapp',
  'metrikaId',
  'ogImage',
] as const;

const REQUIRED_FIELDS: Array<[string, string]> = [
  ['name', 'Укажите название объекта'],
  ['tagline', 'Укажите короткое описание'],
  ['description', 'Добавьте описание объекта'],
  ['address', 'Укажите адрес'],
  ['heroTitle', 'Укажите заголовок главного экрана'],
  ['heroSubtitle', 'Укажите подзаголовок главного экрана'],
  ['phone', 'Укажите телефон'],
  ['email', 'Укажите email'],
];

export async function GET(request: Request) {
  const auth = requireAdmin(request);
  if (auth.response) return auth.response;

  const projects = await prisma.project.findMany({
    orderBy: [{ sortOrder: 'asc' }, { createdAt: 'asc' }],
    include: {
      buildings: { orderBy: { sortOrder: 'asc' }, include: { _count: { select: { units: true } } } },
    },
  });

  return NextResponse.json({
    projects: projects.map((project) => ({
      ...project,
      usp: parseJsonArrayString(project.usp),
      advantages: parseAdvantagesString(project.advantages),
    })),
  });
}

export async function POST(request: Request) {
  const auth = requireAdmin(request);
  if (auth.response) return auth.response;

  const body = await readJson<Record<string, unknown>>(request);
  if (!body) return jsonError('Некорректный запрос');

  for (const [field, message] of REQUIRED_FIELDS) {
    if (!asString(body[field])) return jsonError(message);
  }

  const name = asString(body.name);
  let slug = slugify(asString(body.slug) || name) || `object-${Date.now()}`;
  const existing = await prisma.project.findUnique({ where: { slug } });
  if (existing) slug = `${slug}-${Math.random().toString(36).slice(2, 6)}`;

  const data: Record<string, unknown> = {
    slug,
    usp: JSON.stringify(asStringArray(body.usp)),
    advantages: JSON.stringify(parseAdvantages(body.advantages)),
    latitude: asNumber(body.latitude, 61.789),
    longitude: asNumber(body.longitude, 34.358),
    mapZoom: asInt(body.mapZoom, 15),
    isPublished: body.isPublished === undefined ? true : asBool(body.isPublished),
    isFeatured: asBool(body.isFeatured),
    sortOrder: asInt(body.sortOrder, 0),
    heroImage: asString(body.heroImage) || '/images/house/hero.jpg',
  };
  for (const field of TEXT_FIELDS) {
    if (field === 'heroImage') continue;
    if (Object.prototype.hasOwnProperty.call(body, field)) {
      data[field] = field === 'shortName' ? asOptionalString(body[field]) : asString(body[field]);
    }
  }

  try {
    const project = await prisma.project.create({ data: data as never });
    revalidateProjects();
    return NextResponse.json({ ok: true, id: project.id });
  } catch (error) {
    console.error(error);
    return jsonError('Не удалось создать объект', 500);
  }
}
