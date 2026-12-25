'use client';

import { useEffect, useState } from 'react';
import {
  BellRing,
  CheckCircle2,
  KeyRound,
  Loader2,
  Mail,
  MessageCircle,
  Save,
  Send,
  ShieldAlert,
  Webhook,
} from 'lucide-react';
import {
  ErrorBanner,
  FormField,
  PageHeader,
  SectionCard,
  Spinner,
  SuccessBanner,
  adminFetch,
} from '@/components/admin/ui';

interface Channels {
  email: boolean;
  telegram: boolean;
  n8n: boolean;
  emailMode: string | null;
  emailLabel: string;
  telegramLabel: string;
  n8nLabel: string;
}

export default function AdminSettingsPage() {
  const [channels, setChannels] = useState<Channels | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [savingPassword, setSavingPassword] = useState(false);
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [passwordSuccess, setPasswordSuccess] = useState<string | null>(null);

  const [testingNotify, setTestingNotify] = useState(false);
  const [testError, setTestError] = useState<string | null>(null);
  const [testResult, setTestResult] = useState<{
    ok: boolean;
    emailSent: boolean;
    telegramSent: boolean;
    n8nSent: boolean;
    errors: string[];
  } | null>(null);

  async function handleTestNotifications() {
    setTestingNotify(true);
    setTestError(null);
    setTestResult(null);
    try {
      const data = await adminFetch<{
        ok: boolean;
        result: { emailSent: boolean; telegramSent: boolean; n8nSent: boolean; errors: string[] };
      }>('/api/admin/notify-test', { method: 'POST' });
      setTestResult({ ok: data.ok, ...data.result });
    } catch (err) {
      setTestError(err instanceof Error ? err.message : 'Не удалось отправить тестовое уведомление');
    } finally {
      setTestingNotify(false);
    }
  }

  useEffect(() => {
    adminFetch<{ channels: Channels }>('/api/admin/stats')
      .then((data) => setChannels(data.channels))
      .catch((err) => setError(err instanceof Error ? err.message : 'Ошибка загрузки'))
      .finally(() => setLoading(false));
  }, []);

  async function handlePasswordChange(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPasswordError(null);
    setPasswordSuccess(null);
    if (newPassword.length < 8) {
      setPasswordError('Новый пароль должен быть не короче 8 символов');
      return;
    }
    if (newPassword !== confirmPassword) {
      setPasswordError('Пароли не совпадают');
      return;
    }
    setSavingPassword(true);
    try {
      await adminFetch('/api/admin/password', {
        method: 'PATCH',
        body: JSON.stringify({ currentPassword, newPassword }),
      });
      setPasswordSuccess('Пароль изменён. Используйте новый пароль при следующем входе.');
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } catch (err) {
      setPasswordError(err instanceof Error ? err.message : 'Не удалось изменить пароль');
    } finally {
      setSavingPassword(false);
    }
  }

  if (loading) return <Spinner />;

  return (
    <div>
      <PageHeader
        title="Настройки"
        subtitle="Каналы уведомлений о заявках, интеграции и безопасность доступа в админ-панель."
      />
      <ErrorBanner message={error} />

      <div className="grid gap-5 xl:grid-cols-2">
        <SectionCard
          title="Уведомления о заявках"
          description="Каждая заявка сохраняется в админке и дублируется во все подключённые каналы."
        >
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-3 rounded-2xl bg-paper px-4 py-3">
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-white text-sand-dark">
                  <Mail size={18} />
                </span>
                <div>
                  <div className="text-sm font-semibold text-ink">Email</div>
                  <div className="text-[11px] text-muted">{channels?.emailLabel || 'не настроено'}</div>
                </div>
              </div>
              <span
                className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-[11px] font-semibold ${
                  channels?.email ? 'bg-[#2f6b4f]/12 text-[#24553e]' : 'bg-ink/5 text-muted'
                }`}
              >
                {channels?.email ? <CheckCircle2 size={12} /> : null}
                {channels?.email ? `Подключён${channels.emailMode ? ` · ${channels.emailMode}` : ''}` : 'Не настроен'}
              </span>
            </div>

            <div className="flex items-center justify-between gap-3 rounded-2xl bg-paper px-4 py-3">
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-white text-sand-dark">
                  <MessageCircle size={18} />
                </span>
                <div>
                  <div className="text-sm font-semibold text-ink">Telegram</div>
                  <div className="text-[11px] text-muted">{channels?.telegramLabel || 'не настроено'}</div>
                </div>
              </div>
              <span
                className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-[11px] font-semibold ${
                  channels?.telegram ? 'bg-[#2f6b4f]/12 text-[#24553e]' : 'bg-ink/5 text-muted'
                }`}
              >
                {channels?.telegram ? <CheckCircle2 size={12} /> : null}
                {channels?.telegram ? 'Подключён' : 'Не настроен'}
              </span>
            </div>

            <div className="flex items-center justify-between gap-3 rounded-2xl bg-paper px-4 py-3">
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-white text-sand-dark">
                  <Webhook size={18} />
                </span>
                <div>
                  <div className="text-sm font-semibold text-ink">n8n webhook</div>
                  <div className="text-[11px] text-muted">{channels?.n8nLabel || 'не настроено'}</div>
                </div>
              </div>
              <span
                className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-[11px] font-semibold ${
                  channels?.n8n ? 'bg-[#2f6b4f]/12 text-[#24553e]' : 'bg-ink/5 text-muted'
                }`}
              >
                {channels?.n8n ? <CheckCircle2 size={12} /> : null}
                {channels?.n8n ? 'Подключён' : 'Не настроен'}
              </span>
            </div>
          </div>

          <div className="mt-4 flex items-start gap-2.5 rounded-2xl border border-[#c98a2e]/25 bg-[#fbf3e5] px-4 py-3 text-xs leading-relaxed text-[#7a5418]">
            <BellRing size={15} className="mt-0.5 flex-none" />
            <span>
              Каналы настраиваются один раз через переменные окружения на сервере (файл{' '}
              <code className="rounded bg-white/60 px-1">.env.local</code> или панель хостинга):{' '}
              <b>N8N_WEBHOOK_URL</b> и при необходимости <b>N8N_WEBHOOK_SECRET</b>, а также{' '}
              <b>TELEGRAM_BOT_TOKEN</b>, <b>TELEGRAM_CHAT_ID</b>, <b>LEAD_EMAIL</b> и SMTP-доступы
              (<b>SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS</b>) или <b>RESEND_API_KEY</b>. После изменения
              переменных перезапустите приложение. Подробная инструкция — в README.md проекта.
            </span>
          </div>

          <div className="mt-4 border-t border-line pt-4">
            <button
              type="button"
              className="btn btn-outline btn-sm"
              onClick={handleTestNotifications}
              disabled={testingNotify || (!channels?.email && !channels?.telegram && !channels?.n8n)}
            >
              {testingNotify ? <Loader2 size={15} className="animate-spin" /> : <Send size={15} />}
              {testingNotify ? 'Отправляем…' : 'Отправить тестовое уведомление'}
            </button>
            {!channels?.email && !channels?.telegram && !channels?.n8n ? (
              <p className="mt-2 text-[11px] leading-relaxed text-muted">
                Кнопка станет доступна после подключения хотя бы одного канала и перезапуска приложения.
              </p>
            ) : null}
            {testError ? (
              <div className="mt-3 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-700" role="alert">
                {testError}
              </div>
            ) : null}
            {testResult ? (
              <div
                className={`mt-3 rounded-2xl border px-4 py-3 text-xs leading-relaxed ${
                  testResult.ok
                    ? 'border-[#2f6b4f]/25 bg-[#eef6f1] text-[#24553e]'
                    : 'border-[#c98a2e]/25 bg-[#fbf3e5] text-[#7a5418]'
                }`}
              >
                <div className="font-semibold">
                  {testResult.ok ? 'Тестовое уведомление отправлено' : 'Не удалось отправить уведомление'}
                </div>
                <div className="mt-1">
                  Email: {testResult.emailSent ? 'отправлено' : 'не отправлено'} · Telegram:{' '}
                  {testResult.telegramSent ? 'отправлено' : 'не отправлено'} · n8n:{' '}
                  {testResult.n8nSent ? 'отправлено' : 'не отправлено'}
                </div>
                {testResult.errors.length > 0 ? (
                  <ul className="mt-1.5 space-y-1 opacity-80">
                    {testResult.errors.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                ) : null}
              </div>
            ) : null}
          </div>
        </SectionCard>

        <SectionCard
          title="Смена пароля"
          description="Пароль хранится в зашифрованном виде. Меняйте его при передаче доступа новому сотруднику."
        >
          <SuccessBanner message={passwordSuccess} />
          <ErrorBanner message={passwordError} />
          <form onSubmit={handlePasswordChange} className="space-y-4">
            <FormField label="Текущий пароль">
              <input
                className="input"
                type="password"
                autoComplete="current-password"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
              />
            </FormField>
            <div className="grid gap-4 sm:grid-cols-2">
              <FormField label="Новый пароль" hint="Не менее 8 символов">
                <input
                  className="input"
                  type="password"
                  autoComplete="new-password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                />
              </FormField>
              <FormField label="Повторите пароль">
                <input
                  className="input"
                  type="password"
                  autoComplete="new-password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                />
              </FormField>
            </div>
            <button type="submit" className="btn btn-dark btn-sm" disabled={savingPassword}>
              <KeyRound size={15} />
              {savingPassword ? 'Сохраняем…' : 'Изменить пароль'}
            </button>
          </form>
        </SectionCard>

        <SectionCard
          title="Яндекс.Метрика и цели"
          description="Счётчик и цели помогают понимать, какие формы и квартиры чаще всего вызывают интерес."
        >
          <div className="space-y-3 text-sm leading-relaxed text-ink/75">
            <p>
              Укажите ID счётчика в карточке объекта (поле «ID счётчика Яндекс.Метрики») или в переменной
              окружения <code className="rounded bg-paper px-1 text-xs">NEXT_PUBLIC_YM_ID</code>. Счётчик
              подключится на всех страницах объекта.
            </p>
            <div className="rounded-2xl bg-paper p-4">
              <div className="text-[11px] font-semibold uppercase tracking-[0.12em] text-muted">
                Создайте цели типа «JavaScript-событие»
              </div>
              <ul className="mt-2 grid gap-1.5 font-mono text-xs text-ink/80 sm:grid-cols-2">
                <li>lead_viewing — запись на просмотр</li>
                <li>lead_plan — получение планировки</li>
                <li>lead_booking — бронирование</li>
                <li>lead_contact — контактная форма</li>
                <li>lead_mortgage — заявка на ипотеку</li>
              </ul>
            </div>
          </div>
        </SectionCard>

        <SectionCard
          title="Файлы и запуск нового объекта"
          description="Что важно знать, если вы наполняете сайт самостоятельно."
        >
          <ul className="space-y-3 text-sm leading-relaxed text-ink/75">
            <li className="flex items-start gap-2.5">
              <CheckCircle2 size={16} className="mt-0.5 flex-none text-[#2f6b4f]" />
              <span>
                Загруженные фото, планировки и PDF сохраняются в папку{' '}
                <code className="rounded bg-paper px-1 text-xs">public/uploads</code>. При переносе сайта на
                другой сервер не забудьте скопировать эту папку и базу данных.
              </span>
            </li>
            <li className="flex items-start gap-2.5">
              <CheckCircle2 size={16} className="mt-0.5 flex-none text-[#2f6b4f]" />
              <span>
                <b>Новый жилой комплекс:</b> «Объекты» → «Новый объект» → «Корпуса» → «Новый корпус» →
                «Помещения» → «Добавить помещение». Сайт и шахматка подхватят данные автоматически.
              </span>
            </li>
            <li className="flex items-start gap-2.5">
              <ShieldAlert size={16} className="mt-0.5 flex-none text-[#c98a2e]" />
              <span>
                Перед публикацией обязательно смените пароль администратора и секрет{' '}
                <code className="rounded bg-paper px-1 text-xs">AUTH_SECRET</code> в окружении, а также
                отключите демо-подсказку на странице входа, если она не нужна.
              </span>
            </li>
          </ul>
        </SectionCard>
      </div>

      <div className="mt-5 flex items-center gap-2 text-xs text-muted">
        <Save size={14} />
        Изменения в карточках объекта, помещений, фотоотчётов и документов сохраняются сразу и публикуются на
        сайте без пересборки.
      </div>
    </div>
  );
}
