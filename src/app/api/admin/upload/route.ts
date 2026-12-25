import { NextResponse } from 'next/server';
import { mkdir, writeFile } from 'fs/promises';
import path from 'path';
import crypto from 'crypto';
import { jsonError, requireAdmin } from '@/lib/api';

const IMAGE_EXT = ['png', 'jpg', 'jpeg', 'webp', 'gif', 'svg', 'avif'];
const DOC_EXT = ['pdf'];
const MAX_SIZE = 20 * 1024 * 1024;

function translitFileName(name: string): string {
  const map: Record<string, string> = {
    а: 'a', б: 'b', в: 'v', г: 'g', д: 'd', е: 'e', ё: 'e', ж: 'zh', з: 'z', и: 'i', й: 'y',
    к: 'k', л: 'l', м: 'm', н: 'n', о: 'o', п: 'p', р: 'r', с: 's', т: 't', у: 'u', ф: 'f',
    х: 'h', ц: 'c', ч: 'ch', ш: 'sh', щ: 'sch', ъ: '', ы: 'y', ь: '', э: 'e', ю: 'yu', я: 'ya',
  };
  return name
    .toLowerCase()
    .split('')
    .map((ch) => map[ch] ?? ch)
    .join('')
    .replace(/[^a-z0-9.]+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
}

export async function POST(request: Request) {
  const auth = requireAdmin(request);
  if (auth.response) return auth.response;

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return jsonError('Не удалось прочитать файл');
  }

  const file = formData.get('file');
  const kind = String(formData.get('kind') || 'image');
  if (!(file instanceof File)) return jsonError('Файл не выбран');
  if (file.size === 0) return jsonError('Файл пустой');
  if (file.size > MAX_SIZE) return jsonError('Файл больше 20 МБ');

  const ext = (file.name.split('.').pop() || '').toLowerCase();
  const allowed = kind === 'document' ? DOC_EXT : IMAGE_EXT;
  if (!allowed.includes(ext)) {
    return jsonError(kind === 'document' ? 'Допустимы только PDF-файлы' : 'Допустимы изображения: png, jpg, webp, gif, svg');
  }

  const baseName = translitFileName(file.name.replace(/\.[^.]+$/, '')) || 'file';
  const unique = `${Date.now()}-${crypto.randomBytes(3).toString('hex')}`;
  const safeName = `${baseName.slice(0, 50)}-${unique}.${ext}`;
  const uploadDir = path.join(process.cwd(), 'public', 'uploads');

  try {
    await mkdir(uploadDir, { recursive: true });
    const buffer = Buffer.from(await file.arrayBuffer());
    await writeFile(path.join(uploadDir, safeName), buffer);
  } catch (error) {
    console.error('upload error', error);
    return jsonError('Не удалось сохранить файл на сервере', 500);
  }

  const sizeLabel =
    file.size >= 1024 * 1024
      ? `${(file.size / 1024 / 1024).toFixed(1).replace('.', ',')} МБ`
      : `${Math.max(1, Math.round(file.size / 1024))} КБ`;

  return NextResponse.json({
    ok: true,
    url: `/uploads/${safeName}`,
    fileName: file.name,
    sizeLabel,
  });
}
