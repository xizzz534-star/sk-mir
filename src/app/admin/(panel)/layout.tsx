'use client';

import { Suspense, useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  Building2,
  DoorOpen,
  ExternalLink,
  FileText,
  Image as ImageIcon,
  Inbox,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageCircle,
  Settings,
  X,
} from 'lucide-react';
import { Spinner } from '@/components/admin/ui';
import type { AdminUser } from '@/lib/types';

const NAV = [
  { href: '/admin', label: 'Обзор', icon: LayoutDashboard, exact: true },
  { href: '/admin/units', label: 'Помещения', icon: DoorOpen },
  { href: '/admin/projects', label: 'Объекты', icon: Building2 },
  { href: '/admin/buildings', label: 'Корпуса', icon: Building2 },
  { href: '/admin/progress', label: 'Ход строительства', icon: ImageIcon },
  { href: '/admin/documents', label: 'Документы', icon: FileText },
  { href: '/admin/faqs', label: 'Вопросы и ответы', icon: MessageCircle },
  { href: '/admin/leads', label: 'Заявки', icon: Inbox },
  { href: '/admin/settings', label: 'Настройки', icon: Settings },
];

function AdminPanelShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [user, setUser] = useState<AdminUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    let cancelled = false;
    fetch('/api/auth/me')
      .then(async (res) => {
        if (!res.ok) throw new Error('unauthorized');
        const data = (await res.json()) as { user: AdminUser };
        if (!cancelled) setUser(data.user);
      })
      .catch(() => {
        if (!cancelled) router.replace('/admin/login');
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [router]);

  async function logout() {
    await fetch('/api/auth/logout', { method: 'POST' });
    router.replace('/admin/login');
  }

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#f5f2ec]">
        <Spinner label="Проверяем доступ…" />
      </div>
    );
  }

  if (!user) return null;

  const isActive = (item: (typeof NAV)[number]) => {
    if (item.exact) return pathname === item.href;
    return pathname === item.href || pathname.startsWith(`${item.href}/`);
  };

  const sidebar = (
    <div className="flex h-full flex-col bg-ink text-white">
      <div className="flex items-center justify-between px-5 pb-5 pt-6">
        <Link href="/admin" className="flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-white/10 font-display text-xl font-semibold text-sand">
            М
          </span>
          <span className="leading-tight">
            <span className="block text-sm font-bold tracking-wide">СК «МИР»</span>
            <span className="block text-[10px] uppercase tracking-[0.16em] text-white/40">Панель управления</span>
          </span>
        </Link>
        <button
          type="button"
          onClick={() => setMenuOpen(false)}
          className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-white/70 lg:hidden"
          aria-label="Закрыть меню"
        >
          <X size={18} />
        </button>
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-3">
        {NAV.map((item) => {
          const Icon = item.icon;
          const active = isActive(item);
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setMenuOpen(false)}
              className={`flex items-center gap-3 rounded-2xl px-3.5 py-2.5 text-sm font-medium transition ${
                active ? 'bg-white/10 text-white' : 'text-white/55 hover:bg-white/5 hover:text-white'
              }`}
            >
              <Icon size={17} className={active ? 'text-sand' : ''} />
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-white/10 p-4">
        <div className="mb-3 px-1">
          <div className="truncate text-sm font-medium text-white">{user.name}</div>
          <div className="truncate text-[11px] text-white/45">{user.email}</div>
        </div>
        <div className="flex gap-2">
          <a
            href="/"
            target="_blank"
            rel="noopener noreferrer"
            className="flex flex-1 items-center justify-center gap-1.5 rounded-full bg-white/10 px-3 py-2 text-xs font-medium text-white/80 transition hover:bg-white/15 hover:text-white"
          >
            <ExternalLink size={13} />
            Сайт
          </a>
          <button
            type="button"
            onClick={logout}
            className="flex flex-1 items-center justify-center gap-1.5 rounded-full bg-white/10 px-3 py-2 text-xs font-medium text-white/80 transition hover:bg-white/15 hover:text-white"
          >
            <LogOut size={13} />
            Выйти
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#f5f2ec]">
      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-[256px] lg:block">{sidebar}</aside>

      {/* Mobile drawer */}
      {menuOpen ? (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={() => setMenuOpen(false)} />
          <aside className="absolute inset-y-0 left-0 w-[280px] shadow-2xl">{sidebar}</aside>
        </div>
      ) : null}

      <div className="lg:pl-[256px]">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-line bg-[#f5f2ec]/90 px-4 backdrop-blur sm:px-6 lg:px-8">
          <button
            type="button"
            onClick={() => setMenuOpen(true)}
            className="flex h-10 w-10 items-center justify-center rounded-full border border-line bg-white text-ink lg:hidden"
            aria-label="Открыть меню"
          >
            <Menu size={19} />
          </button>
          <div className="hidden text-sm text-muted lg:block">
            Управление сайтом объекта · изменения сразу появляются на сайте
          </div>
          <div className="flex items-center gap-3">
            <a href="/" target="_blank" rel="noopener noreferrer" className="hidden text-xs font-medium text-muted hover:text-ink sm:block">
              Открыть сайт ↗
            </a>
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-ink text-xs font-bold text-sand">
              {user.name.slice(0, 1).toUpperCase()}
            </span>
          </div>
        </header>
        <main className="px-4 py-6 sm:px-6 lg:px-8 lg:py-8">{children}</main>
      </div>
    </div>
  );
}

export default function AdminPanelLayout({ children }: { children: React.ReactNode }) {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[#f5f2ec]">
          <Spinner label="Открываем панель…" />
        </div>
      }
    >
      <AdminPanelShell>{children}</AdminPanelShell>
    </Suspense>
  );
}
