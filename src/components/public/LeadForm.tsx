'use client';

import { useState } from 'react';
import Link from 'next/link';
import { CheckCircle2, Loader2, Send } from 'lucide-react';
import { LEAD_GOALS, LEAD_TYPE_LABELS } from '@/lib/constants';
import { trackGoal } from '@/lib/metrics';
import { formatArea, unitTitle } from '@/lib/format';
import type { LeadType, UnitDTO } from '@/lib/types';

interface LeadFormProps {
  type: LeadType;
  projectId: string;
  buildingId?: string | null;
  unit?: UnitDTO | null;
  source: string;
  defaultMessage?: string;
  showMessage?: boolean;
  submitLabel?: string;
  onClose?: () => void;
  dark?: boolean;
  compact?: boolean;
}

export function buildDefaultMessage(type: LeadType, unit?: UnitDTO | null): string {
  if (!unit) {
    if (type === 'PLAN') return 'Пришлите, пожалуйста, актуальные планировки и цены.';
    if (type === 'BOOKING') return 'Хочу забронировать помещение.';
    if (type === 'VIEWING') return 'Хочу записаться на просмотр дома и квартир.';
    return '';
  }
  const title = unitTitle(unit);
  const area = formatArea(unit.area);
  if (type === 'BOOKING') return `Прошу забронировать: ${title}, ${area}.`;
  if (type === 'PLAN') return `Пришлите планировку: ${title}, ${area}.`;
  if (type === 'VIEWING') return `Хочу записаться на просмотр: ${title}, ${area}.`;
  return `Интересует ${title}, ${area}.`;
}

export default function LeadForm({
  type,
  projectId,
  buildingId,
  unit,
  source,
  defaultMessage,
  showMessage = true,
  submitLabel,
  onClose,
  dark = false,
  compact = false,
}: LeadFormProps) {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState(defaultMessage ?? buildDefaultMessage(type, unit));
  const [consent, setConsent] = useState(true);
  const [honeypot, setHoneypot] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

    if (name.trim().length < 2) {
      setError('Укажите, пожалуйста, ваше имя.');
      return;
    }
    const digits = phone.replace(/\D/g, '');
    if (digits.length < 10) {
      setError('Проверьте номер телефона — нужно не менее 10 цифр.');
      return;
    }
    if (!consent) {
      setError('Нужно согласие на обработку персональных данных.');
      return;
    }

    setLoading(true);
    try {
      const response = await fetch('/api/leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type,
          name: name.trim(),
          phone: phone.trim(),
          email: email.trim() || undefined,
          message: message.trim() || undefined,
          projectId,
          buildingId: buildingId || unit?.buildingId || undefined,
          unitId: unit?.id || undefined,
          source,
          pageUrl: typeof window !== 'undefined' ? window.location.href : undefined,
          website: honeypot,
        }),
      });
      const data = (await response.json().catch(() => ({}))) as { ok?: boolean; error?: string };
      if (!response.ok || !data.ok) {
        throw new Error(data.error || 'Не удалось отправить заявку. Попробуйте ещё раз.');
      }
      trackGoal(LEAD_GOALS[type], {
        unit: unit?.number,
        unitId: unit?.id,
        projectId,
        form: source,
      });
      setSuccess(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Не удалось отправить заявку. Попробуйте ещё раз.');
    } finally {
      setLoading(false);
    }
  }

  if (success) {
    return (
      <div className="flex flex-col items-center px-2 py-8 text-center">
        <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-[color-mix(in_srgb,var(--site-ok)_12%,transparent)] text-[var(--site-ok)]">
          <CheckCircle2 size={34} />
        </div>
        <h3 className="font-display text-2xl text-[var(--site-text)]">Заявка отправлена!</h3>
        <p className="mt-2 max-w-sm text-sm leading-relaxed text-[var(--site-text-2)]">
          Спасибо, {name.trim()}! Менеджер свяжется с вами в течение 15 минут в рабочее время и пришлёт все
          материалы.
        </p>
        {onClose ? (
          <button type="button" className="btn btn-dark mt-6" onClick={onClose}>
            Хорошо
          </button>
        ) : null}
      </div>
    );
  }

  const labelClass = dark ? 'field-label !text-white/60' : 'field-label';
  const inputClass = dark ? 'input input-dark' : 'input';

  return (
    <form onSubmit={handleSubmit} className={compact ? 'space-y-3' : 'space-y-4'} noValidate>
      <div className={compact ? 'grid gap-3 sm:grid-cols-2' : 'grid gap-3 sm:grid-cols-2'}>
        <div>
          <label className={labelClass} htmlFor={`lead-name-${source}`}>
            Ваше имя *
          </label>
          <input
            id={`lead-name-${source}`}
            className={inputClass}
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Иван"
            autoComplete="name"
            required
          />
        </div>
        <div>
          <label className={labelClass} htmlFor={`lead-phone-${source}`}>
            Телефон *
          </label>
          <input
            id={`lead-phone-${source}`}
            className={inputClass}
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="+7 (___) ___-__-__"
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            required
          />
        </div>
      </div>

      <div>
        <label className={labelClass} htmlFor={`lead-email-${source}`}>
          Email <span className="font-normal">(по желанию)</span>
        </label>
        <input
          id={`lead-email-${source}`}
          className={inputClass}
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="ivan@mail.ru"
          type="email"
          autoComplete="email"
        />
      </div>

      {showMessage ? (
        <div>
          <label className={labelClass} htmlFor={`lead-message-${source}`}>
            Комментарий
          </label>
          <textarea
            id={`lead-message-${source}`}
            className={`${inputClass} min-h-[84px] resize-y`}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Удобное время для звонка, вопросы по квартире…"
            rows={3}
          />
        </div>
      ) : null}

      {/* Honeypot для ботов */}
      <div className="absolute -left-[9999px] h-0 w-0 overflow-hidden" aria-hidden="true">
        <label>
          Не заполняйте это поле
          <input value={honeypot} onChange={(e) => setHoneypot(e.target.value)} tabIndex={-1} autoComplete="off" />
        </label>
      </div>

      <label className={`flex items-start gap-2.5 text-xs leading-relaxed ${dark ? 'text-white/65' : 'text-[var(--site-text-2)]'}`}>
        <input
          type="checkbox"
          checked={consent}
          onChange={(e) => setConsent(e.target.checked)}
          className="mt-0.5 h-4 w-4 flex-none accent-[var(--site-accent)]"
        />
        <span>
          Соглашаюсь с{' '}
          <Link
            href="/privacy"
            target="_blank"
            rel="noopener noreferrer"
            className="font-medium underline decoration-[var(--site-accent)] underline-offset-2 transition hover:text-[var(--site-accent)]"
          >
            политикой обработки персональных данных
          </Link>{' '}
          и даю согласие на обработку моих данных для консультации по объекту.
        </span>
      </label>

      {error ? (
        <div
          className="rounded-xl border border-[color-mix(in_srgb,var(--site-danger)_30%,transparent)] bg-[color-mix(in_srgb,var(--site-danger)_8%,transparent)] px-4 py-3 text-sm text-[var(--site-danger)]"
          role="alert"
        >
          {error}
        </div>
      ) : null}

      <button type="submit" className="btn btn-dark w-full" disabled={loading}>
        {loading ? <Loader2 size={17} className="animate-spin" /> : <Send size={16} />}
        {loading ? 'Отправляем…' : submitLabel || LEAD_TYPE_LABELS[type]}
      </button>

      <p className={`text-center text-[11px] leading-relaxed ${dark ? 'text-white/45' : 'text-[var(--site-text-3)]'}`}>
        Заявка мгновенно поступит менеджеру на email и в Telegram. Мы не звоним без повода и не передаём данные
        третьим лицам.
      </p>
    </form>
  );
}
