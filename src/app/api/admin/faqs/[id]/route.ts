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

type Ctx = { params: Promise<{ id: string }> };

export async function GET(request: Request, ctx: Ctx) {
  const auth = requireAdmin(request);
  if (auth.response) return auth.response;
  const { id } = await ctx.params;
  const faq = await prisma.faqItem.findUnique({
    where: { id },
    include: { project: { select: { id: true, name: true } } },
  });
  if (!faq) return jsonError('Вопрос не найден', 404);
  return NextResponse.json({ faq });
}

export async function PATCH(request: Request, ctx: Ctx) {
  const auth = requireAdmin(request);
  if (auth.response) return auth.response;
  const { id } = await ctx.params;
  const existing = await prisma.faqItem.findUnique({ where: { id } });
  if (!existing) return jsonError('Вопрос не найден', 404);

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
  if (has('question')) {
    const question = asString(body.question);
    if (!question) return jsonError('Укажите вопрос');
    data.question = question;
  }
  if (has('answer')) {
    const answer = asString(body.answer);
    if (!answer) return jsonError('Укажите ответ');
    data.answer = answer;
  }
  if (has('category')) {
    const category = asString(body.category);
    if (!(FAQ_CATEGORIES as readonly string[]).includes(category)) return jsonError('Некорректная категория');
    data.category = category;
  }
  if (has('sortOrder')) data.sortOrder = asInt(body.sortOrder, existing.sortOrder);
  if (has('isPublished')) data.isPublished = asBool(body.isPublished);

  await prisma.faqItem.update({ where: { id }, data });
  revalidateProjects();
  return NextResponse.json({ ok: true });
}

export async function DELETE(request: Request, ctx: Ctx) {
  const auth = requireAdmin(request);
  if (auth.response) return auth.response;
  const { id } = await ctx.params;
  const existing = await prisma.faqItem.findUnique({ where: { id } });
  if (!existing) return jsonError('Вопрос не найден', 404);
  await prisma.faqItem.delete({ where: { id } });
  revalidateProjects();
  return NextResponse.json({ ok: true });
}
