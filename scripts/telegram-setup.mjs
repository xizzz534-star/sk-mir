#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import process from 'node:process';

function arg(name) {
  const index = process.argv.indexOf(`--${name}`);
  if (index === -1) return undefined;
  const value = process.argv[index + 1];
  return value && !value.startsWith('--') ? value : undefined;
}

function hasFlag(name) {
  return process.argv.includes(`--${name}`);
}

const envFile = path.resolve(arg('env-path') || '.env.local');
const apiBase = (process.env.TELEGRAM_API_BASE || 'https://api.telegram.org').replace(/\/+$/, '');
const waitSeconds = Number(arg('wait') || 0);
const noSave = hasFlag('no-save');

function readEnvFile(file) {
  if (!fs.existsSync(file)) return {};
  const result = {};
  for (const line of fs.readFileSync(file, 'utf8').split(/\r?\n/)) {
    const match = line.match(/^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)\s*$/);
    if (!match) continue;
    let value = match[2].trim();
    if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) {
      value = value.slice(1, -1);
    }
    result[match[1]] = value;
  }
  return result;
}

function upsertEnv(text, key, value) {
  const line = `${key}="${String(value).replace(/"/g, '\\"')}"`;
  const re = new RegExp(`^\\s*${key}\\s*=.*$`, 'm');
  if (re.test(text)) return text.replace(re, line);
  const trimmed = text.replace(/\s*$/, '');
  return `${trimmed}${trimmed ? '\n' : ''}${line}\n`;
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function telegram(method, payload) {
  let response;
  try {
    response = await fetch(`${apiBase}/bot${token}/${method}`, {
      method: payload ? 'POST' : 'GET',
      headers: payload ? { 'Content-Type': 'application/json' } : undefined,
      body: payload ? JSON.stringify(payload) : undefined,
      signal: AbortSignal.timeout(15000),
    });
  } catch (error) {
    const reason = error instanceof Error ? error.message : String(error);
    throw new Error(`Не удалось связаться с Telegram API (${apiBase}): ${reason}`);
  }
  const raw = await response.text();
  let data;
  try {
    data = JSON.parse(raw);
  } catch {
    data = null;
  }
  if (!response.ok || !data?.ok) {
    const description = data?.description || raw.slice(0, 300) || `HTTP ${response.status}`;
    throw new Error(`Telegram API ${method}: ${description}`);
  }
  return data.result;
}

function extractChats(updates) {
  const chats = new Map();
  for (const update of updates) {
    const candidates = [
      update.message?.chat,
      update.edited_message?.chat,
      update.channel_post?.chat,
      update.edited_channel_post?.chat,
      update.my_chat_member?.chat,
      update.chat_member?.chat,
      update.callback_query?.message?.chat,
    ];
    for (const chat of candidates) {
      if (!chat || chat.id === undefined) continue;
      chats.set(String(chat.id), {
        id: String(chat.id),
        type: chat.type || 'unknown',
        title: chat.title || [chat.first_name, chat.last_name].filter(Boolean).join(' ') || chat.username || 'без названия',
        username: chat.username || null,
      });
    }
  }
  return [...chats.values()];
}

function printChats(chats) {
  for (const chat of chats) {
    const username = chat.username ? ` (@${chat.username})` : '';
    console.log(`  • chat_id ${chat.id} — ${chat.type}: ${chat.title}${username}`);
  }
}

const env = readEnvFile(envFile);
const token = arg('token') || process.env.TELEGRAM_BOT_TOKEN || env.TELEGRAM_BOT_TOKEN || '';
let chatId = arg('chat') || process.env.TELEGRAM_CHAT_ID || env.TELEGRAM_CHAT_ID || '';

if (!token.trim()) {
  console.error('Не указан токен бота. Передайте --token <токен> или задайте TELEGRAM_BOT_TOKEN.');
  console.error('Токен выдаёт @BotFather командой /newbot.');
  process.exit(1);
}

try {
  const me = await telegram('getMe');
  console.log(`Бот найден: @${me.username}${me.first_name ? ` (${me.first_name})` : ''}`);

  if (!chatId.trim()) {
    console.log('Ищу chat_id через getUpdates…');
    console.log('Напишите боту любое сообщение (например /start) или добавьте его в нужный чат/группу.');
    const deadline = Date.now() + Math.max(waitSeconds, 0) * 1000;
    let offset = 0;
    let chats = [];
    let warned = false;

    while (true) {
      let updates = [];
      try {
        updates = await telegram('getUpdates', { offset, limit: 100, timeout: 0 });
      } catch (error) {
        const message = error instanceof Error ? error.message : String(error);
        if (message.includes('webhook')) {
          throw new Error(
            'У бота установлен webhook, поэтому getUpdates недоступен. Удалите webhook (deleteWebhook) или укажите chat_id вручную через --chat <id>.',
          );
        }
        throw error;
      }
      if (updates.length > 0) {
        offset = Math.max(...updates.map((u) => u.update_id)) + 1;
        chats = extractChats(updates);
      }
      if (chats.length > 0) break;
      if (Date.now() >= deadline) break;
      if (!warned) {
        console.log('Жду сообщение от вас… (Ctrl+C для отмены)');
        warned = true;
      }
      await sleep(1500);
    }

    if (chats.length === 0) {
      throw new Error(
        'Не удалось определить chat_id: сообщений боту пока нет. Напишите боту /start или добавьте его в группу и повторите с --wait 60, либо укажите --chat <id> вручную.',
      );
    }
    if (chats.length > 1) {
      console.log('Найдено несколько чатов:');
      printChats(chats);
      throw new Error('Укажите нужный chat_id через --chat <id> или укажите несколько через запятую в TELEGRAM_CHAT_ID.');
    }
    chatId = chats[0].id;
    console.log(`Определён chat_id: ${chats[0].id} (${chats[0].title})`);
  }

  const testText = [
    '<b>✅ СК «МИР»: Telegram-бот подключён</b>',
    '',
    'Это тестовое уведомление. Заявки с сайта будут приходить в этот чат.',
  ].join('\n');
  const chatIds = chatId
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean);
  for (const id of chatIds) {
    await telegram('sendMessage', {
      chat_id: id,
      text: testText,
      parse_mode: 'HTML',
      disable_web_page_preview: true,
    });
  }
  console.log(`Тестовое сообщение отправлено (${chatIds.length} чат${chatIds.length > 1 ? 'а' : ''}).`);

  if (!noSave) {
    const current = fs.existsSync(envFile) ? fs.readFileSync(envFile, 'utf8') : '';
    let next = upsertEnv(current, 'TELEGRAM_BOT_TOKEN', token.trim());
    next = upsertEnv(next, 'TELEGRAM_CHAT_ID', chatIds.join(','));
    fs.writeFileSync(envFile, next, 'utf8');
    try {
      fs.chmodSync(envFile, 0o600);
    } catch {
      // на некоторых файловых системах chmod может быть недоступен — не критично
    }
    console.log(`Сохранено в ${path.relative(process.cwd(), envFile) || envFile}.`);
    console.log('Перезапустите приложение и проверьте статус в админке: Настройки → Уведомления о заявках.');
  }
} catch (error) {
  console.error(`Ошибка: ${error instanceof Error ? error.message : String(error)}`);
  process.exit(1);
}
