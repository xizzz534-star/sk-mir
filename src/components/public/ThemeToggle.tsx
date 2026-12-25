'use client';

import { Moon, Sun } from 'lucide-react';

export default function ThemeToggle({ className = '' }: { className?: string }) {
  function toggleTheme() {
    const current = document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light';
    const next = current === 'dark' ? 'light' : 'dark';
    document.documentElement.dataset.theme = next;
    try {
      localStorage.setItem('mir-theme', next);
    } catch {
      // ignore
    }
  }

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label="Переключить тему"
      title="Переключить тему"
      className={`theme-toggle flex h-9 w-9 items-center justify-center rounded-full border border-[var(--site-line)] bg-[var(--site-bg-elev)] text-[var(--site-text)] transition hover:border-[var(--site-line-strong)] ${className}`}
    >
      <Sun size={16} className="icon-sun" />
      <Moon size={16} className="icon-moon" />
    </button>
  );
}
