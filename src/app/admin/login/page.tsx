'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { AlertCircle, ArrowLeft, CheckCircle2, Loader2, LockKeyhole } from 'lucide-react';

export default function AdminLoginPage() {
  const router = useRouter();
  const isDev = process.env.NODE_ENV !== 'production';
  const [email, setEmail] = useState(isDev ? 'admin@mir-sk.ru' : '');
  const [password, setPassword] = useState(isDev ? 'admin12345' : '');
  const [loading, setLoading] = useState(false);
  const [checking, setChecking] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch('/api/auth/me')
      .then((res) => {
        if (res.ok) router.replace('/admin');
      })
      .catch(() => undefined)
      .finally(() => setChecking(false));
  }, [router]);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) throw new Error(data.error || 'Не удалось войти');
      router.replace('/admin');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Не удалось войти');
    } finally {
      setLoading(false);
    }
  }

  if (checking) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#f5f2ec] text-sm text-muted">
        <Loader2 size={18} className="mr-2 animate-spin" />
        Проверяем доступ…
      </div>
    );
  }

  return (
    <div className="grid min-h-screen bg-[#f5f2ec] lg:grid-cols-[1.05fr_0.95fr]">
      <div className="relative hidden flex-col justify-between overflow-hidden bg-ink p-10 text-white lg:flex xl:p-14">
        <div className="absolute inset-0 opacity-25">
          <img src="/images/house/hero.jpg" alt="" className="h-full w-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/70 to-ink/30" />
        </div>
        <div className="relative flex items-center gap-3">
          <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/10 font-display text-2xl font-semibold text-sand">
            М
          </span>
          <div>
            <div className="text-sm font-bold tracking-wide">СК «МИР»</div>
            <div className="text-[11px] uppercase tracking-[0.16em] text-white/45">Кабинет сотрудника</div>
          </div>
        </div>

        <div className="relative max-w-md">
          <div className="eyebrow !text-sand">Простое управление сайтом</div>
          <h1 className="font-display mt-4 text-5xl leading-[1.05]">
            Всё, что нужно менеджеру и маркетологу — <span className="italic text-sand">в одном месте</span>
          </h1>
          <ul className="mt-8 space-y-3 text-sm text-white/70">
            {[
              'Статус квартиры меняется в один клик — шахматка обновляется сразу',
              'Заявки с форм приходят на email и в Telegram и хранятся здесь',
              'Фотоотчёты, документы и планировки загружаются без программиста',
              'Новые дома и объекты добавляются через админку',
            ].map((item) => (
              <li key={item} className="flex items-start gap-2.5">
                <CheckCircle2 size={17} className="mt-0.5 flex-none text-sand" />
                {item}
              </li>
            ))}
          </ul>
        </div>

        <div className="relative text-xs text-white/35">© {new Date().getFullYear()} СК «МИР» · Петрозаводск</div>
      </div>

      <div className="flex items-center justify-center px-5 py-12 sm:px-10">
        <div className="w-full max-w-[400px]">
          <Link href="/" className="mb-8 inline-flex items-center gap-1.5 text-sm text-muted transition hover:text-ink">
            <ArrowLeft size={15} />
            Вернуться на сайт
          </Link>

          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white text-sand-dark shadow-sm">
            <LockKeyhole size={22} />
          </div>
          <h2 className="font-display mt-5 text-4xl text-ink">Вход в админ-панель</h2>
          <p className="mt-2 text-sm text-muted">Введите рабочий email и пароль сотрудника.</p>

          <form onSubmit={handleSubmit} className="mt-7 space-y-4" noValidate>
            <div>
              <label className="field-label" htmlFor="login-email">Email</label>
              <input
                id="login-email"
                type="email"
                className="input"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoComplete="username"
                required
              />
            </div>
            <div>
              <label className="field-label" htmlFor="login-password">Пароль</label>
              <input
                id="login-password"
                type="password"
                className="input"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="current-password"
                required
              />
            </div>

            {error ? (
              <div className="flex items-start gap-2 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700" role="alert">
                <AlertCircle size={16} className="mt-0.5 flex-none" />
                {error}
              </div>
            ) : null}

            <button type="submit" className="btn btn-dark w-full" disabled={loading}>
              {loading ? <Loader2 size={17} className="animate-spin" /> : null}
              {loading ? 'Входим…' : 'Войти'}
            </button>
          </form>

          {isDev ? (
            <div className="mt-6 rounded-2xl border border-line bg-white/70 px-4 py-3 text-xs leading-relaxed text-muted">
              <b className="text-ink">Демо-доступ:</b> admin@mir-sk.ru / admin12345. Перед публикацией смените
              пароль и <code className="rounded bg-paper px-1">AUTH_SECRET</code> в файле окружения.
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}
