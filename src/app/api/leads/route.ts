import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { sendLeadNotifications } from '@/lib/notify';
import { formatArea, formatPrice, unitTitle } from '@/lib/format';
import type { LeadType, UnitDTO, UnitType } from '@/lib/types';

const ALLOWED_TYPES: LeadType[] = ['VIEWING', 'PLAN', 'BOOKING', 'CONTACT', 'MORTGAGE'];

// Простой in-memory rate limit (на один инстанс). Для нескольких инстансов замените на Redis/БД.
const rateBuckets = new Map<string, { count: number; resetAt: number }>();
const RATE_LIMIT = 15;
const RATE_WINDOW_MS = 60_000;

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const bucket = rateBuckets.get(ip);
  if (!bucket || bucket.resetAt < now) {
    rateBuckets.set(ip, { count: 1, resetAt: now + RATE_WINDOW_MS });
    return false;
  }
  bucket.count += 1;
  return bucket.count > RATE_LIMIT;
}

interface LeadBody {
  type?: string;
  name?: string;
  phone?: string;
  email?: string;
  message?: string;
  projectId?: string;
  buildingId?: string;
  unitId?: string;
  source?: string;
  pageUrl?: string;
  website?: string;
}

export async function POST(request: Request) {
  const ip =
    request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
    request.headers.get('x-real-ip') ||
    'local';
  if (isRateLimited(ip)) {
    return NextResponse.json({ error: 'Слишком много заявок подряд. Попробуйте через минуту.' }, { status: 429 });
  }

  let body: LeadBody;
  try {
    body = (await request.json()) as LeadBody;
  } catch {
    return NextResponse.json({ error: 'Некорректный запрос' }, { status: 400 });
  }

  // Honeypot: бот заполнил скрытое поле — делаем вид, что всё хорошо, но ничего не сохраняем.
  if (body.website && body.website.trim()) {
    return NextResponse.json({ ok: true });
  }

  const type = (body.type || '') as LeadType;
  if (!ALLOWED_TYPES.includes(type)) {
    return NextResponse.json({ error: 'Неизвестный тип заявки' }, { status: 400 });
  }

  const name = (body.name || '').trim();
  const phone = (body.phone || '').trim();
  const email = (body.email || '').trim() || null;
  const message = (body.message || '').trim() || null;
  const source = (body.source || '').trim() || null;
  const pageUrl = (body.pageUrl || '').trim() || null;

  if (name.length < 2 || name.length > 120) {
    return NextResponse.json({ error: 'Укажите имя (от 2 до 120 символов)' }, { status: 400 });
  }
  if (phone.replace(/\D/g, '').length < 10 || phone.length > 40) {
    return NextResponse.json({ error: 'Укажите корректный номер телефона' }, { status: 400 });
  }
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return NextResponse.json({ error: 'Укажите корректный email' }, { status: 400 });
  }
  if (message && message.length > 2000) {
    return NextResponse.json({ error: 'Комментарий слишком длинный' }, { status: 400 });
  }

  let project = body.projectId
    ? await prisma.project.findUnique({ where: { id: body.projectId } })
    : null;
  if (!project) {
    project = await prisma.project.findFirst({
      where: { isPublished: true },
      orderBy: [{ isFeatured: 'desc' }, { sortOrder: 'asc' }],
    });
  }

  const unit = body.unitId
    ? await prisma.unit.findUnique({ where: { id: body.unitId }, include: { building: true } })
    : null;

  const buildingId = body.buildingId || unit?.buildingId || null;

  const lead = await prisma.lead.create({
    data: {
      projectId: project?.id || null,
      buildingId,
      unitId: unit?.id || null,
      type,
      name,
      phone,
      email,
      message,
      source,
      pageUrl,
      status: 'NEW',
    },
  });

  let unitLabel: string | null = null;
  if (unit) {
    const unitForTitle: Pick<UnitDTO, 'type' | 'rooms' | 'number'> = {
      type: unit.type as UnitType,
      rooms: unit.rooms,
      number: unit.number,
    };
    unitLabel = `${unitTitle(unitForTitle)} · ${formatArea(unit.area)} · ${formatPrice(unit.price)} · ${unit.status === 'AVAILABLE' ? 'в продаже' : unit.status === 'RESERVED' ? 'забронировано' : 'продано'}`;
  }

  const result = await sendLeadNotifications({
    leadId: lead.id,
    type,
    name,
    phone,
    email,
    message,
    source,
    pageUrl,
    unitLabel,
    projectName: project ? `${project.name}${unit?.building ? ` · ${unit.building.name}` : ''}` : null,
    managerEmail: project?.email || null,
    createdAt: lead.createdAt,
  });

  await prisma.lead.update({
    where: { id: lead.id },
    data: {
      emailSent: result.emailSent,
      telegramSent: result.telegramSent,
      n8nSent: result.n8nSent,
      notifyError: result.errors.length ? result.errors.join(' | ').slice(0, 900) : null,
    },
  });

  return NextResponse.json({
    ok: true,
    id: lead.id,
    notifications: { email: result.emailSent, telegram: result.telegramSent, n8n: result.n8nSent },
  });
}
