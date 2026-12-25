import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireAdmin } from '@/lib/api';
import { getNotificationChannels, sendLeadNotifications } from '@/lib/notify';

export async function POST(request: Request) {
  const auth = requireAdmin(request);
  if (auth.response) return auth.response;

  const channels = getNotificationChannels();
  if (!channels.emailConfigured && !channels.telegramConfigured && !channels.n8nConfigured) {
    return NextResponse.json(
      {
        error:
          'Каналы уведомлений не настроены. Укажите N8N_WEBHOOK_URL, TELEGRAM_BOT_TOKEN и TELEGRAM_CHAT_ID или SMTP/Resend в окружении и перезапустите приложение.',
      },
      { status: 400 },
    );
  }

  const project = await prisma.project.findFirst({
    orderBy: [{ isFeatured: 'desc' }, { createdAt: 'asc' }],
    select: { name: true, email: true },
  });

  const result = await sendLeadNotifications({
    type: 'CONTACT',
    name: 'Тест уведомлений',
    phone: '+7 (8142) 59-58-95',
    email: project?.email || null,
    message:
      'Это тестовое уведомление из админ-панели. Если вы его видите, каналы заявок настроены корректно.',
    source: 'Проверка из админ-панели',
    projectName: project?.name || null,
    managerEmail: project?.email || null,
  });

  return NextResponse.json({ ok: result.emailSent || result.telegramSent || result.n8nSent, result });
}
