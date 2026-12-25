import nodemailer from 'nodemailer';
import { LEAD_TYPE_LABELS } from './constants';
import type { LeadType } from './types';

export interface LeadNotificationPayload {
  leadId?: string | null;
  type: LeadType;
  name: string;
  phone: string;
  email?: string | null;
  message?: string | null;
  source?: string | null;
  pageUrl?: string | null;
  unitLabel?: string | null;
  projectName?: string | null;
  managerEmail?: string | null;
  createdAt?: Date;
}

export interface NotificationResult {
  emailSent: boolean;
  telegramSent: boolean;
  n8nSent: boolean;
  errors: string[];
}

function getN8nWebhookUrl(): string | null {
  const raw = process.env.N8N_WEBHOOK_URL?.trim();
  if (!raw) return null;
  try {
    const url = new URL(raw);
    if (url.protocol !== 'http:' && url.protocol !== 'https:') return null;
    return url.toString();
  } catch {
    return null;
  }
}

export function getNotificationChannels() {
  const emailConfigured = Boolean(
    (process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS) || process.env.RESEND_API_KEY,
  );
  const telegramConfigured = Boolean(process.env.TELEGRAM_BOT_TOKEN && process.env.TELEGRAM_CHAT_ID);
  const n8nConfigured = Boolean(getN8nWebhookUrl());
  return {
    emailConfigured,
    telegramConfigured,
    n8nConfigured,
    emailMode: process.env.SMTP_HOST ? 'SMTP' : process.env.RESEND_API_KEY ? 'Resend' : null,
    telegramConfiguredLabel: telegramConfigured ? 'Telegram-бот подключён' : 'Telegram-бот не настроен',
    emailConfiguredLabel: emailConfigured ? 'Email-уведомления подключены' : 'Email-уведомления не настроены',
    n8nConfiguredLabel: n8nConfigured ? 'n8n webhook подключён' : 'n8n webhook не настроен',
  };
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function buildText(payload: LeadNotificationPayload): string {
  const lines = [
    `Новая заявка с сайта: ${LEAD_TYPE_LABELS[payload.type]}`,
    '',
    `Имя: ${payload.name}`,
    `Телефон: ${payload.phone}`,
  ];
  if (payload.email) lines.push(`Email: ${payload.email}`);
  if (payload.projectName) lines.push(`Объект: ${payload.projectName}`);
  if (payload.unitLabel) lines.push(`Помещение: ${payload.unitLabel}`);
  if (payload.message) lines.push(`Комментарий: ${payload.message}`);
  if (payload.source) lines.push(`Источник: ${payload.source}`);
  if (payload.pageUrl) lines.push(`Страница: ${payload.pageUrl}`);
  lines.push('', 'Ответьте клиенту как можно быстрее — заявка также сохранена в админ-панели.');
  return lines.join('\n');
}

function buildTelegramHtml(payload: LeadNotificationPayload): string {
  const esc = escapeHtml;
  const lines = [
    `<b>🔔 Новая заявка: ${esc(LEAD_TYPE_LABELS[payload.type])}</b>`,
    '',
    `<b>Имя:</b> ${esc(payload.name)}`,
    `<b>Телефон:</b> <a href="tel:${esc(payload.phone.replace(/[^\d+]/g, ''))}">${esc(payload.phone)}</a>`,
  ];
  if (payload.email) lines.push(`<b>Email:</b> ${esc(payload.email)}`);
  if (payload.projectName) lines.push(`<b>Объект:</b> ${esc(payload.projectName)}`);
  if (payload.unitLabel) lines.push(`<b>Помещение:</b> ${esc(payload.unitLabel)}`);
  if (payload.message) lines.push(`<b>Комментарий:</b> ${esc(payload.message)}`);
  if (payload.source) lines.push(`<b>Источник:</b> ${esc(payload.source)}`);
  if (payload.pageUrl) lines.push(`<b>Страница:</b> ${esc(payload.pageUrl)}`);
  return lines.join('\n');
}

function buildEmailHtml(payload: LeadNotificationPayload): string {
  const esc = escapeHtml;
  const rows: Array<[string, string]> = [
    ['Тип заявки', LEAD_TYPE_LABELS[payload.type]],
    ['Имя', payload.name],
    ['Телефон', payload.phone],
  ];
  if (payload.email) rows.push(['Email', payload.email]);
  if (payload.projectName) rows.push(['Объект', payload.projectName]);
  if (payload.unitLabel) rows.push(['Помещение', payload.unitLabel]);
  if (payload.message) rows.push(['Комментарий', payload.message]);
  if (payload.source) rows.push(['Источник', payload.source]);
  if (payload.pageUrl) rows.push(['Страница', payload.pageUrl]);

  return `<!doctype html>
<html lang="ru"><body style="margin:0;padding:24px;background:#f6f2ec;font-family:Arial,sans-serif;color:#1f2328">
  <div style="max-width:620px;margin:0 auto;background:#ffffff;border-radius:16px;overflow:hidden;border:1px solid #e7e0d6">
    <div style="background:#171b20;color:#ffffff;padding:24px 28px">
      <div style="font-size:12px;letter-spacing:.14em;text-transform:uppercase;color:#c8a97e">СК «МИР» · сайт объекта</div>
      <h1 style="margin:8px 0 0;font-size:22px">Новая заявка: ${esc(LEAD_TYPE_LABELS[payload.type])}</h1>
    </div>
    <table style="width:100%;border-collapse:collapse">
      ${rows
        .map(
          ([k, v]) => `<tr>
        <td style="padding:12px 28px;border-bottom:1px solid #efe9e0;color:#7a746b;width:150px;vertical-align:top;font-size:14px">${esc(k)}</td>
        <td style="padding:12px 28px;border-bottom:1px solid #efe9e0;font-size:15px">${esc(v)}</td>
      </tr>`,
        )
        .join('')}
    </table>
    <div style="padding:20px 28px;font-size:13px;color:#7a746b">
      Заявка сохранена в <a href="${process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'}/admin/leads" style="color:#9d7b4f">админ-панели</a>.
    </div>
  </div>
</body></html>`;
}

function truncateTelegramText(text: string, limit = 4000): string {
  if (text.length <= limit) return text;
  return `${text.slice(0, limit)}…`;
}

async function sendTelegramToChat(apiBase: string, token: string, chatId: string, text: string): Promise<void> {
  let res: Response;
  try {
    res = await fetch(`${apiBase}/bot${token}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        chat_id: chatId,
        text,
        parse_mode: 'HTML',
        disable_web_page_preview: true,
      }),
      signal: AbortSignal.timeout(10000),
    });
  } catch (error) {
    const reason = error instanceof Error ? error.message : String(error);
    throw new Error(`Telegram API недоступен: ${reason}`);
  }
  if (!res.ok) {
    const raw = await res.text().catch(() => '');
    let description = raw.slice(0, 200);
    try {
      const data = JSON.parse(raw) as { description?: string };
      if (data.description) description = data.description;
    } catch {
      // оставляем сырой текст ответа
    }
    throw new Error(`Telegram API ${res.status}${description ? `: ${description}` : ''}`);
  }
}

async function sendTelegram(payload: LeadNotificationPayload): Promise<void> {
  const token = process.env.TELEGRAM_BOT_TOKEN?.trim();
  const rawChatIds = process.env.TELEGRAM_CHAT_ID?.trim();
  if (!token || !rawChatIds) throw new Error('Telegram не настроен');
  const chatIds = rawChatIds
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean);
  if (chatIds.length === 0) throw new Error('Telegram не настроен');

  const apiBase = (process.env.TELEGRAM_API_BASE || 'https://api.telegram.org').replace(/\/+$/, '');
  const text = truncateTelegramText(buildTelegramHtml(payload));
  const results = await Promise.allSettled(
    chatIds.map((chatId) => sendTelegramToChat(apiBase, token, chatId, text)),
  );
  const failures: string[] = [];
  results.forEach((result, index) => {
    if (result.status === 'rejected') {
      const reason = result.reason instanceof Error ? result.reason.message : String(result.reason);
      failures.push(chatIds.length > 1 ? `${chatIds[index]}: ${reason}` : reason);
    }
  });
  if (failures.length > 0) throw new Error(failures.join('; '));
}

async function sendEmail(payload: LeadNotificationPayload): Promise<void> {
  const to = process.env.LEAD_EMAIL || payload.managerEmail;
  if (!to) throw new Error('Не указан email менеджера (LEAD_EMAIL)');
  const subject = `Новая заявка: ${LEAD_TYPE_LABELS[payload.type]} — ${payload.name}${payload.unitLabel ? ` (${payload.unitLabel})` : ''}`;
  const text = buildText(payload);
  const html = buildEmailHtml(payload);

  if (process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS) {
    const port = Number(process.env.SMTP_PORT || 465);
    const transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port,
      secure: port === 465,
      auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
    });
    await transporter.sendMail({
      from: process.env.SMTP_FROM || process.env.SMTP_USER,
      to,
      subject,
      text,
      html,
    });
    return;
  }

  if (process.env.RESEND_API_KEY) {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: process.env.EMAIL_FROM || 'СК МИР <onboarding@resend.dev>',
        to: [to],
        subject,
        text,
        html,
      }),
      signal: AbortSignal.timeout(10000),
    });
    if (!res.ok) {
      const body = await res.text().catch(() => '');
      throw new Error(`Resend API ${res.status}: ${body.slice(0, 200)}`);
    }
    return;
  }

  throw new Error('Email не настроен (SMTP_* или RESEND_API_KEY)');
}

async function sendN8n(payload: LeadNotificationPayload): Promise<void> {
  const webhookUrl = getN8nWebhookUrl();
  if (!webhookUrl) throw new Error('n8n webhook не настроен (N8N_WEBHOOK_URL)');

  const secret = process.env.N8N_WEBHOOK_SECRET?.trim();
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    'X-Mir-Event': 'lead.created',
  };
  if (secret) headers.Authorization = `Bearer ${secret}`;

  const body = {
    event: 'lead.created',
    site: 'mir-sk',
    sentAt: new Date().toISOString(),
    lead: {
      id: payload.leadId ?? null,
      type: payload.type,
      typeLabel: LEAD_TYPE_LABELS[payload.type],
      name: payload.name,
      phone: payload.phone,
      email: payload.email ?? null,
      message: payload.message ?? null,
      source: payload.source ?? null,
      pageUrl: payload.pageUrl ?? null,
      unitLabel: payload.unitLabel ?? null,
      projectName: payload.projectName ?? null,
      createdAt: (payload.createdAt ?? new Date()).toISOString(),
    },
  };

  const res = await fetch(webhookUrl, {
    method: 'POST',
    headers,
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(10000),
  });
  if (!res.ok) {
    const responseBody = await res.text().catch(() => '');
    throw new Error(`n8n HTTP ${res.status}: ${responseBody.slice(0, 200)}`);
  }
}

export async function sendLeadNotifications(payload: LeadNotificationPayload): Promise<NotificationResult> {
  const result: NotificationResult = { emailSent: false, telegramSent: false, n8nSent: false, errors: [] };
  const channels = getNotificationChannels();
  const tasks: Array<Promise<void>> = [];

  if (channels.emailConfigured) {
    tasks.push(
      sendEmail(payload)
        .then(() => {
          result.emailSent = true;
        })
        .catch((error: unknown) => {
          result.errors.push(`Email: ${error instanceof Error ? error.message : String(error)}`);
        }),
    );
  }

  if (channels.telegramConfigured) {
    tasks.push(
      sendTelegram(payload)
        .then(() => {
          result.telegramSent = true;
        })
        .catch((error: unknown) => {
          result.errors.push(`Telegram: ${error instanceof Error ? error.message : String(error)}`);
        }),
    );
  }

  if (channels.n8nConfigured) {
    tasks.push(
      sendN8n(payload)
        .then(() => {
          result.n8nSent = true;
        })
        .catch((error: unknown) => {
          result.errors.push(`n8n: ${error instanceof Error ? error.message : String(error)}`);
        }),
    );
  }

  await Promise.allSettled(tasks);

  if (result.errors.length) {
    console.warn('[lead-notifications]', result.errors.join(' | '));
  }
  return result;
}
