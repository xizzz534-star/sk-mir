'use client';

import { useRef, useState } from 'react';
import { Loader2, Upload, X } from 'lucide-react';

interface UploadFieldProps {
  value: string;
  onChange: (url: string, meta?: { fileName?: string; sizeLabel?: string }) => void;
  kind?: 'image' | 'document';
  accept?: string;
  label?: string;
  hint?: string;
  placeholder?: string;
}

async function uploadFile(file: File, kind: 'image' | 'document') {
  const formData = new FormData();
  formData.append('file', file);
  formData.append('kind', kind);
  const response = await fetch('/api/admin/upload', { method: 'POST', body: formData });
  const data = (await response.json().catch(() => ({}))) as {
    url?: string;
    fileName?: string;
    sizeLabel?: string;
    error?: string;
  };
  if (!response.ok || !data.url) {
    throw new Error(data.error || 'Не удалось загрузить файл');
  }
  return { url: data.url, fileName: data.fileName, sizeLabel: data.sizeLabel };
}

export default function UploadField({
  value,
  onChange,
  kind = 'image',
  accept,
  label,
  hint,
  placeholder,
}: UploadFieldProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleFile(file: File | undefined | null) {
    if (!file) return;
    setError(null);
    setLoading(true);
    try {
      const result = await uploadFile(file, kind);
      onChange(result.url, { fileName: result.fileName, sizeLabel: result.sizeLabel });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Ошибка загрузки');
    } finally {
      setLoading(false);
      if (inputRef.current) inputRef.current.value = '';
    }
  }

  return (
    <div>
      {label ? <span className="field-label">{label}</span> : null}
      <div className="flex flex-col gap-2 sm:flex-row">
        <input
          className="input flex-1"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder || (kind === 'document' ? 'Загрузите PDF или вставьте ссылку' : 'Загрузите изображение или вставьте ссылку')}
        />
        <button
          type="button"
          className="btn btn-outline btn-sm flex-none"
          onClick={() => inputRef.current?.click()}
          disabled={loading}
        >
          {loading ? <Loader2 size={15} className="animate-spin" /> : <Upload size={15} />}
          {loading ? 'Загружаем…' : 'Загрузить'}
        </button>
        <input
          ref={inputRef}
          type="file"
          className="hidden"
          accept={accept || (kind === 'document' ? '.pdf,application/pdf' : 'image/*')}
          onChange={(e) => handleFile(e.target.files?.[0])}
        />
      </div>
      {hint ? <p className="mt-1 text-[11px] leading-relaxed text-muted">{hint}</p> : null}
      {error ? <p className="mt-1 text-xs text-red-600">{error}</p> : null}

      {value && kind === 'image' ? (
        <div className="relative mt-3 inline-block overflow-hidden rounded-2xl border border-line bg-paper">
          <img src={value} alt="Предпросмотр" className="h-28 w-auto max-w-[220px] object-contain" />
          <button
            type="button"
            onClick={() => onChange('')}
            className="absolute right-1.5 top-1.5 flex h-7 w-7 items-center justify-center rounded-full bg-ink/80 text-white transition hover:bg-ink"
            aria-label="Убрать изображение"
          >
            <X size={14} />
          </button>
        </div>
      ) : null}

      {value && kind === 'document' ? (
        <div className="mt-2 flex items-center gap-2 text-xs text-muted">
          <span className="truncate">Файл: {value}</span>
          <button type="button" onClick={() => onChange('')} className="text-red-600 hover:underline">
            убрать
          </button>
        </div>
      ) : null}
    </div>
  );
}
