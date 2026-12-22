import { GraduationCap, Menu, Moon, Package, Search, Sun } from 'lucide-react';
import type { ActiveView, ThemeMode } from '../types/docs';

interface TopBarProps {
  theme: ThemeMode;
  activeView: ActiveView;
  onToggleTheme: () => void;
  onOpenSearch: () => void;
  onOpenMobileMenu: () => void;
  onChangeView: (view: ActiveView) => void;
}

export function TopBar({
  theme,
  activeView,
  onToggleTheme,
  onOpenSearch,
  onOpenMobileMenu,
  onChangeView,
}: TopBarProps) {
  return (
    <header
      className="sticky top-0 z-30 flex h-14 items-center justify-between gap-3 border-b px-3 sm:px-5 backdrop-blur-md"
      style={{
        backgroundColor: 'color-mix(in srgb, var(--bg-sidebar) 90%, transparent)',
        borderColor: 'var(--border-subtle)',
      }}
    >
      {/* Left: Mobile Menu + Brand */}
      <div className="flex items-center gap-2.5">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          className="inline-flex h-9 w-9 items-center justify-center rounded-lg border lg:hidden cursor-pointer"
          style={{
            backgroundColor: 'var(--bg-surface)',
            borderColor: 'var(--border-subtle)',
            color: 'var(--text-primary)',
          }}
          aria-label="Открыть навигацию"
        >
          <Menu className="h-5 w-5" />
        </button>

        <button
          type="button"
          onClick={() => onChangeView('reader')}
          className="flex items-center gap-2.5 text-left cursor-pointer"
        >
          <img
            src="/favicon.png"
            alt="RuDocs"
            className="h-8 w-8 rounded-lg object-cover shadow-sm"
          />
          <div className="hidden sm:block">
            <div className="text-sm font-bold leading-none tracking-tight" style={{ color: 'var(--text-primary)' }}>
              RuDocs
            </div>
            <div className="mt-0.5 text-[11px] leading-none" style={{ color: 'var(--text-muted)' }}>
              Оффлайн-справочник
            </div>
          </div>
        </button>
      </div>

      {/* Center: Global Search Trigger (Ctrl+K) */}
      <button
        type="button"
        onClick={onOpenSearch}
        className="flex max-w-md flex-1 items-center justify-between gap-3 rounded-xl border px-3 py-1.5 text-sm transition-colors hover:border-indigo-500/50 cursor-pointer"
        style={{
          backgroundColor: 'var(--bg-surface)',
          borderColor: 'var(--border-subtle)',
          color: 'var(--text-muted)',
        }}
      >
        <span className="flex min-w-0 items-center gap-2">
          <Search className="h-4 w-4 shrink-0" />
          <span className="truncate text-xs sm:text-sm">Поиск по документации…</span>
        </span>
        <kbd
          className="hidden shrink-0 rounded border px-1.5 py-0.5 text-[11px] font-medium sm:inline-block"
          style={{
            backgroundColor: 'var(--bg-elevated)',
            borderColor: 'var(--border-subtle)',
            color: 'var(--text-secondary)',
          }}
        >
          Ctrl+K
        </kbd>
      </button>

      {/* Right: Practice + Packages shortcut + Theme Toggle */}
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => onChangeView(activeView === 'practice' ? 'reader' : 'practice')}
          className="hidden items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors sm:inline-flex cursor-pointer"
          style={{
            backgroundColor: activeView === 'practice' ? 'var(--accent-soft)' : 'var(--bg-surface)',
            borderColor: activeView === 'practice' ? 'var(--accent)' : 'var(--border-subtle)',
            color: activeView === 'practice' ? 'var(--accent-text)' : 'var(--text-secondary)',
          }}
        >
          <GraduationCap className="h-3.5 w-3.5" />
          <span>Практика</span>
        </button>

        <button
          type="button"
          onClick={() => onChangeView(activeView === 'packages' ? 'reader' : 'packages')}
          className="hidden items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors sm:inline-flex cursor-pointer"
          style={{
            backgroundColor: activeView === 'packages' ? 'var(--accent-soft)' : 'var(--bg-surface)',
            borderColor: activeView === 'packages' ? 'var(--accent)' : 'var(--border-subtle)',
            color: activeView === 'packages' ? 'var(--accent-text)' : 'var(--text-secondary)',
          }}
        >
          <Package className="h-3.5 w-3.5" />
          <span>Пакеты</span>
        </button>

        <button
          type="button"
          onClick={onToggleTheme}
          className="inline-flex h-9 w-9 items-center justify-center rounded-lg border transition-colors cursor-pointer"
          style={{
            backgroundColor: 'var(--bg-surface)',
            borderColor: 'var(--border-subtle)',
            color: 'var(--text-secondary)',
          }}
          title={theme === 'dark' ? 'Переключить на светлую тему' : 'Переключить на тёмную тему'}
          aria-label="Переключить тему"
        >
          {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
        </button>
      </div>
    </header>
  );
}
