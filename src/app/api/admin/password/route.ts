import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { prisma } from '@/lib/prisma';
import { jsonError, readJson, requireAdmin } from '@/lib/api';

export async function PATCH(request: Request) {
  const auth = requireAdmin(request);
  if (auth.response) return auth.response;

  const body = await readJson<Record<string, unknown>>(request);
  if (!body) return jsonError('Некорректный запрос');

  const currentPassword = typeof body.currentPassword === 'string' ? body.currentPassword : '';
  const newPassword = typeof body.newPassword === 'string' ? body.newPassword : '';

  if (!currentPassword) return jsonError('Введите текущий пароль');
  if (newPassword.length < 8) return jsonError('Новый пароль должен быть не короче 8 символов');

  const user = await prisma.user.findUnique({ where: { id: auth.session.id } });
  if (!user) return jsonError('Пользователь не найден', 404);

  const valid = await bcrypt.compare(currentPassword, user.passwordHash);
  if (!valid) return jsonError('Текущий пароль указан неверно');

  const passwordHash = await bcrypt.hash(newPassword, 10);
  await prisma.user.update({ where: { id: user.id }, data: { passwordHash } });
  return NextResponse.json({ ok: true });
}
