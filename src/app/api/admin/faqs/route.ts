import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import {
  asBool,
  asInt,
  asString,
  jsonError,
  readJson,
  requireAdmin,
  revalidateProjects,
} from '@/lib/api';
import { FAQ_CATEGORIES } from '@/lib/content';

export async function GET(request: Request) {
  const auth = requireAdmin(request);
  if (auth.response) return auth.response;

  const faqs = await prisma.faqItem.findMany({
    orderBy: [{ sortOrder: 'asc' }, { createdAt: 'asc' }],
    include: { project: { select: { id: true, name: true, slug: true } } },
  });
  return NextResponse.json({ faqs });
}

export async function POST(request: Request) {
  const auth = requireAdmin(request);
  if (auth.response) return auth.response;

  const body = await readJson<Record<string, unknown>>(request);
  if (!body) return jsonError('Некорректный запрос');

  const projectId = asString(body.projectId);
  const question = asString(body.question);
  const answer = asString(body.answer);
  const category = asString(body.category, 'Покупка');

  if (!projectId) return jsonError('Выберите объект');
  if (!question) return jsonError('Укажите вопрос');
  if (!answer) return jsonError('Укажите ответ');
  if (!(FAQ_CATEGORIES as readonly string[]).includes(category)) return jsonError('Некорректная категория');

  const project = await prisma.project.findUnique({ where: { id: projectId } });
  if (!project) return jsonError('Объект не найден');

  const faq = await prisma.faqItem.create({
    data: {
      projectId,
      question,
      answer,
      category,
      sortOrder: asInt(body.sortOrder, 0),
      isPublished: body.isPublished === undefined ? true : asBool(body.isPublished),
    },
  });
  revalidateProjects();
  return NextResponse.json({ ok: true, id: faq.id });
}
