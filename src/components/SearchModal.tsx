import { Code2, FileText, Hash, Search, Sparkles, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import type { DocSearchResult, Language } from '../types/docs';
import { LanguageBadge } from './LanguageBadge';

interface SearchModalProps {
  isOpen: boolean;
  languages: Language[];
  onClose: () => void;
  onSearch: (query: string, langFilter: string | null) => Promise<DocSearchResult[]>;
  onSelectResult: (docId: string, langId: string) => void;
}

const MATCH_LABELS: Record<DocSearchResult['matchSource'], { label: string; icon: typeof FileText }> = {
  title: { label: 'Заголовок', icon: Sparkles },
  tags: { label: 'Тег', icon: Hash },
  code: { label: 'Код', icon: Code2 },
  content: { label: 'Текст', icon: FileText },
};

export function SearchModal({
  isOpen,
  languages,
  onClose,
  onSearch,
  onSelectResult,
}: SearchModalProps) {
  const [query, setQuery] = useState('');
  const [langFilter, setLangFilter] = useState<string | null>(null);
  const [results, setResults] = useState<DocSearchResult[]>([]);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [isSearching, setIsSearching] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const downloadedLanguages = languages.filter((l) => l.is_downloaded);

  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 10);
    } else {
      setQuery('');
      setResults([]);
      setSelectedIndex(0);
    }
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const trimmed = query.trim();
    if (!trimmed) {
      setResults([]);
      setSelectedIndex(0);
      return;
    }

    let cancelled = false;
    setIsSearching(true);
    const timer = window.setTimeout(async () => {
      try {
        const res = await onSearch(trimmed, langFilter);
        if (!cancelled) {
          setResults(res);
          setSelectedIndex(0);
        }
      } finally {
        if (!cancelled) setIsSearching(false);
      }
    }, 60);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [isOpen, query, langFilter, onSearch]);

  if (!isOpen) return null;

  function handleKeyDown(e: React.KeyboardEvent) {
    if (e.key === 'Escape') {
      e.preventDefault();
      onClose();
      return;
    }
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex((prev) => (results.length > 0 ? (prev + 1) % results.length : 0));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex((prev) =>
        results.length > 0 ? (prev - 1 + results.length) % results.length : 0
      );
    } else if (e.key === 'Enter' && results[selectedIndex]) {
      e.preventDefault();
      const item = results[selectedIndex];
      onSelectResult(item.doc.id, item.doc.lang_id);
      onClose();
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/65 px-3 pt-12 sm:pt-20 backdrop-blur-xs"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Глобальный поиск по документации"
    >
      <div
        className="w-full max-w-2xl overflow-hidden rounded-2xl border shadow-2xl"
        style={{
          backgroundColor: 'var(--bg-surface)',
          borderColor: 'var(--border-strong)',
        }}
        onClick={(e) => e.stopPropagation()}
        onKeyDown={handleKeyDown}
      >
        {/* Search Input */}
        <div
          className="flex items-center gap-3 border-b px-4 py-3.5"
          style={{ borderColor: 'var(--border-subtle)' }}
        >
          <Search className="h-5 w-5 shrink-0" style={{ color: 'var(--accent-text)' }} />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Поиск по заголовкам, тегам и примерам кода (например: Flow, FTS5, rebase)…"
            className="w-full bg-transparent text-sm outline-none sm:text-base"
            style={{ color: 'var(--text-primary)' }}
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              className="rounded-md p-1 cursor-pointer"
              style={{ color: 'var(--text-muted)' }}
              aria-label="Очистить поиск"
            >
              <X className="h-4 w-4" />
            </button>
          )}
          <kbd
            className="hidden rounded border px-1.5 py-0.5 text-[11px] sm:inline-block"
            style={{
              borderColor: 'var(--border-subtle)',
              color: 'var(--text-muted)',
              backgroundColor: 'var(--bg-elevated)',
            }}
          >
            Esc
          </kbd>
        </div>

        {/* Language Filter Chips */}
        <div
          className="flex flex-wrap items-center gap-1.5 border-b px-4 py-2.5"
          style={{
            borderColor: 'var(--border-subtle)',
            backgroundColor: 'var(--bg-sidebar)',
          }}
        >
          <button
            type="button"
            onClick={() => setLangFilter(null)}
            className="rounded-md px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer"
            style={{
              backgroundColor: langFilter === null ? 'var(--accent-soft)' : 'transparent',
              color: langFilter === null ? 'var(--accent-text)' : 'var(--text-secondary)',
            }}
          >
            Все языки
          </button>
          {downloadedLanguages.map((lang) => (
            <button
              key={lang.id}
              type="button"
              onClick={() => setLangFilter(lang.id)}
              className="inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer"
              style={{
                backgroundColor: langFilter === lang.id ? 'var(--accent-soft)' : 'transparent',
                color: langFilter === lang.id ? 'var(--accent-text)' : 'var(--text-secondary)',
              }}
            >
              <LanguageBadge language={lang} size="sm" />
              <span>{lang.name}</span>
            </button>
          ))}
        </div>

        {/* Results */}
        <div className="max-h-[60vh] overflow-y-auto p-2">
          {!query.trim() ? (
            <div className="px-4 py-10 text-center text-sm" style={{ color: 'var(--text-muted)' }}>
              Начните вводить запрос — поиск работает мгновенно и полностью оффлайн.
            </div>
          ) : isSearching && results.length === 0 ? (
            <div className="px-4 py-10 text-center text-sm" style={{ color: 'var(--text-muted)' }}>
              Поиск…
            </div>
          ) : results.length === 0 ? (
            <div className="px-4 py-10 text-center text-sm" style={{ color: 'var(--text-muted)' }}>
              По запросу «{query}» ничего не найдено.
            </div>
          ) : (
            <ul className="space-y-1">
              {results.map((item, idx) => {
                const isSelected = idx === selectedIndex;
                const matchMeta = MATCH_LABELS[item.matchSource];
                const MatchIcon = matchMeta.icon;

                return (
                  <li key={item.doc.id}>
                    <button
                      type="button"
                      onMouseEnter={() => setSelectedIndex(idx)}
                      onClick={() => {
                        onSelectResult(item.doc.id, item.doc.lang_id);
                        onClose();
                      }}
                      className="w-full rounded-xl px-3.5 py-2.5 text-left transition-colors cursor-pointer"
                      style={{
                        backgroundColor: isSelected ? 'var(--accent-soft)' : 'transparent',
                      }}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex min-w-0 items-center gap-2">
                          <LanguageBadge language={item.language} size="sm" />
                          <span
                            className="truncate text-sm font-semibold"
                            style={{ color: 'var(--text-primary)' }}
                          >
                            {item.doc.title}
                          </span>
                        </div>
                        <span
                          className="inline-flex shrink-0 items-center gap-1 rounded-md px-2 py-0.5 text-[11px] font-medium"
                          style={{
                            backgroundColor: 'var(--bg-elevated)',
                            color: 'var(--text-secondary)',
                          }}
                        >
                          <MatchIcon className="h-3 w-3" />
                          {matchMeta.label}
                        </span>
                      </div>

                      <div className="mt-1 flex items-center gap-2 text-xs" style={{ color: 'var(--text-muted)' }}>
                        <span>{item.language?.name ?? item.doc.lang_id}</span>
                        <span>•</span>
                        <span>{item.doc.category}</span>
                      </div>

                      {item.snippet && (
                        <p
                          className="mt-1 line-clamp-2 text-xs leading-relaxed"
                          style={{ color: 'var(--text-secondary)' }}
                        >
                          {item.snippet}
                        </p>
                      )}
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {/* Footer hints */}
        <div
          className="hidden items-center justify-between border-t px-4 py-2 text-[11px] sm:flex"
          style={{
            borderColor: 'var(--border-subtle)',
            color: 'var(--text-muted)',
            backgroundColor: 'var(--bg-sidebar)',
          }}
        >
          <div className="flex items-center gap-4">
            <span>↑↓ выбор</span>
            <span>Enter открыть</span>
            <span>Esc закрыть</span>
          </div>
          <span>Найдено: {results.length}</span>
        </div>
      </div>
    </div>
  );
}
