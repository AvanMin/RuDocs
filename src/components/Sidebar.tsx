import {
  Bookmark,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  GraduationCap,
  Package,
  X,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import type { ActiveView, DocArticle, DocUserState, Language, LanguageProgress } from '../types/docs';
import { LanguageBadge } from './LanguageBadge';

interface SidebarProps {
  languages: Language[];
  selectedLangId: string;
  docsForSelectedLang: DocArticle[];
  selectedDocId: string | null;
  userStates: Map<string, DocUserState>;
  progressByLang: Map<string, LanguageProgress>;
  bookmarksCount: number;
  activeView: ActiveView;
  isMobileOpen: boolean;
  onCloseMobile: () => void;
  onSelectLanguage: (langId: string) => void;
  onSelectDoc: (docId: string) => void;
  onChangeView: (view: ActiveView) => void;
}

export function Sidebar({
  languages,
  selectedLangId,
  docsForSelectedLang,
  selectedDocId,
  userStates,
  progressByLang,
  bookmarksCount,
  activeView,
  isMobileOpen,
  onCloseMobile,
  onSelectLanguage,
  onSelectDoc,
  onChangeView,
}: SidebarProps) {
  const [collapsedCategories, setCollapsedCategories] = useState<Record<string, boolean>>({});
  const downloadedLanguages = useMemo(() => languages.filter((l) => l.is_downloaded), [languages]);

  const groupedDocs = useMemo(() => {
    const groups = new Map<string, DocArticle[]>();
    for (const doc of docsForSelectedLang) {
      const cat = doc.category || 'Общее';
      const existing = groups.get(cat);
      if (existing) {
        existing.push(doc);
      } else {
        groups.set(cat, [doc]);
      }
    }
    return Array.from(groups.entries());
  }, [docsForSelectedLang]);

  function toggleCategory(cat: string) {
    setCollapsedCategories((prev) => ({ ...prev, [cat]: !prev[cat] }));
  }

  const sidebarBody = (
    <div className="flex h-full flex-col">
      {/* Mobile Drawer Header */}
      <div
        className="flex items-center justify-between border-b px-4 py-3 lg:hidden"
        style={{ borderColor: 'var(--border-subtle)' }}
      >
        <div className="flex items-center gap-2 font-bold tracking-tight">
          <img src="/favicon.png" alt="RuDocs" className="h-7 w-7 rounded-lg object-cover" />
          <span>RuDocs</span>
        </div>
        <button
          type="button"
          onClick={onCloseMobile}
          className="rounded-lg p-1.5 cursor-pointer"
          style={{ color: 'var(--text-secondary)' }}
          aria-label="Закрыть меню"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {/* Mode Switcher */}
      <div className="grid grid-cols-4 gap-1 border-b p-2" style={{ borderColor: 'var(--border-subtle)' }}>
        <button
          type="button"
          onClick={() => {
            onChangeView('reader');
            onCloseMobile();
          }}
          className="flex flex-col items-center justify-center gap-1 rounded-lg px-1.5 py-2 text-[11px] font-medium transition-colors cursor-pointer"
          style={{
            backgroundColor: activeView === 'reader' ? 'var(--accent-soft)' : 'transparent',
            color: activeView === 'reader' ? 'var(--accent-text)' : 'var(--text-secondary)',
          }}
        >
          <BookOpen className="h-4 w-4" />
          <span>Статьи</span>
        </button>

        <button
          type="button"
          onClick={() => {
            onChangeView('practice');
            onCloseMobile();
          }}
          className="flex flex-col items-center justify-center gap-1 rounded-lg px-1.5 py-2 text-[11px] font-medium transition-colors cursor-pointer"
          style={{
            backgroundColor: activeView === 'practice' ? 'var(--accent-soft)' : 'transparent',
            color: activeView === 'practice' ? 'var(--accent-text)' : 'var(--text-secondary)',
          }}
        >
          <GraduationCap className="h-4 w-4" />
          <span>Практика</span>
        </button>

        <button
          type="button"
          onClick={() => {
            onChangeView('bookmarks');
            onCloseMobile();
          }}
          className="flex flex-col items-center justify-center gap-1 rounded-lg px-1.5 py-2 text-[11px] font-medium transition-colors cursor-pointer"
          style={{
            backgroundColor: activeView === 'bookmarks' ? 'var(--accent-soft)' : 'transparent',
            color: activeView === 'bookmarks' ? 'var(--accent-text)' : 'var(--text-secondary)',
          }}
        >
          <div className="relative">
            <Bookmark className="h-4 w-4" />
            {bookmarksCount > 0 && (
              <span className="absolute -right-2.5 -top-1.5 rounded-full bg-indigo-500 px-1 text-[9px] font-bold text-white">
                {bookmarksCount}
              </span>
            )}
          </div>
          <span>Закладки</span>
        </button>

        <button
          type="button"
          onClick={() => {
            onChangeView('packages');
            onCloseMobile();
          }}
          className="flex flex-col items-center justify-center gap-1 rounded-lg px-1.5 py-2 text-[11px] font-medium transition-colors cursor-pointer"
          style={{
            backgroundColor: activeView === 'packages' ? 'var(--accent-soft)' : 'transparent',
            color: activeView === 'packages' ? 'var(--accent-text)' : 'var(--text-secondary)',
          }}
        >
          <Package className="h-4 w-4" />
          <span>Пакеты</span>
        </button>
      </div>

      {/* Languages List */}
      <div className="border-b p-3" style={{ borderColor: 'var(--border-subtle)' }}>
        <div
          className="mb-2 px-1 text-[11px] font-semibold uppercase tracking-wider"
          style={{ color: 'var(--text-muted)' }}
        >
          Языки ({downloadedLanguages.length})
        </div>

        {downloadedLanguages.length === 0 ? (
          <div className="rounded-lg border p-3 text-xs" style={{ borderColor: 'var(--border-subtle)', color: 'var(--text-muted)' }}>
            Нет скачанных пакетов. Откройте вкладку «Пакеты», чтобы загрузить документацию.
          </div>
        ) : (
          <div className="space-y-1">
            {downloadedLanguages.map((lang) => {
              const isSelected = lang.id === selectedLangId && activeView === 'reader';
              const prog = progressByLang.get(lang.id);
              const pct = prog && prog.total > 0 ? Math.round((prog.learned / prog.total) * 100) : 0;

              return (
                <button
                  key={lang.id}
                  type="button"
                  onClick={() => {
                    onSelectLanguage(lang.id);
                    onChangeView('reader');
                  }}
                  className="w-full rounded-lg px-2.5 py-2 text-left transition-colors cursor-pointer"
                  style={{
                    backgroundColor: isSelected ? 'var(--accent-soft)' : 'transparent',
                    color: isSelected ? 'var(--text-primary)' : 'var(--text-secondary)',
                  }}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex min-w-0 items-center gap-2.5">
                      <LanguageBadge language={lang} size="sm" />
                      <span className="truncate text-sm font-medium">{lang.name}</span>
                    </div>
                    <span className="shrink-0 text-[11px]" style={{ color: 'var(--text-muted)' }}>
                      {prog ? `${prog.learned}/${prog.total}` : lang.version}
                    </span>
                  </div>
                  {prog && prog.total > 0 && (
                    <div
                      className="mt-1.5 h-1 w-full overflow-hidden rounded-full"
                      style={{ backgroundColor: 'var(--border-subtle)' }}
                    >
                      <div
                        className="h-full rounded-full transition-all duration-300"
                        style={{
                          width: `${pct}%`,
                          backgroundColor: pct === 100 ? 'var(--success)' : lang.color || 'var(--accent)',
                        }}
                      />
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Category & Articles Tree */}
      <div className="flex-1 overflow-y-auto p-3">
        <div
          className="mb-2 px-1 text-[11px] font-semibold uppercase tracking-wider"
          style={{ color: 'var(--text-muted)' }}
        >
          Разделы
        </div>

        {groupedDocs.length === 0 ? (
          <p className="px-1 text-xs" style={{ color: 'var(--text-muted)' }}>
            В выбранном пакете пока нет статей.
          </p>
        ) : (
          <div className="space-y-3">
            {groupedDocs.map(([category, docs]) => {
              const isCollapsed = collapsedCategories[category] ?? false;
              return (
                <div key={category}>
                  <button
                    type="button"
                    onClick={() => toggleCategory(category)}
                    className="mb-1 flex w-full items-center justify-between rounded-md px-1.5 py-1 text-xs font-semibold uppercase tracking-wide cursor-pointer"
                    style={{ color: 'var(--text-muted)' }}
                  >
                    <span className="truncate">{category}</span>
                    {isCollapsed ? (
                      <ChevronRight className="h-3.5 w-3.5 shrink-0" />
                    ) : (
                      <ChevronDown className="h-3.5 w-3.5 shrink-0" />
                    )}
                  </button>

                  {!isCollapsed && (
                    <ul className="space-y-0.5 border-l pl-2" style={{ borderColor: 'var(--border-subtle)' }}>
                      {docs.map((doc) => {
                        const isActive = doc.id === selectedDocId && activeView === 'reader';
                        const st = userStates.get(doc.id);
                        return (
                          <li key={doc.id}>
                            <button
                              type="button"
                              onClick={() => {
                                onSelectDoc(doc.id);
                                onChangeView('reader');
                                onCloseMobile();
                              }}
                              className="flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-1.5 text-left text-[13px] transition-colors cursor-pointer"
                              style={{
                                backgroundColor: isActive ? 'var(--accent-soft)' : 'transparent',
                                color: isActive ? 'var(--accent-text)' : 'var(--text-secondary)',
                                fontWeight: isActive ? 600 : 400,
                              }}
                            >
                              <span className="line-clamp-2 leading-snug">{doc.title}</span>
                              <span className="flex shrink-0 items-center gap-1">
                                {st?.is_bookmarked && (
                                  <Bookmark
                                    className="h-3 w-3"
                                    style={{ color: 'var(--warning)' }}
                                    fill="currentColor"
                                  />
                                )}
                                {st?.is_learned && (
                                  <CheckCircle2
                                    className="h-3.5 w-3.5"
                                    style={{ color: 'var(--success)' }}
                                  />
                                )}
                              </span>
                            </button>
                          </li>
                        );
                      })}
                    </ul>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Sidebar */}
      <aside
        className="hidden h-[calc(100vh-3.5rem)] w-72 shrink-0 border-r lg:block"
        style={{
          backgroundColor: 'var(--bg-sidebar)',
          borderColor: 'var(--border-subtle)',
        }}
      >
        {sidebarBody}
      </aside>

      {/* Mobile Drawer Overlay */}
      {isMobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/60 backdrop-blur-xs"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside
            className="relative z-10 flex h-full w-80 max-w-[85vw] flex-col border-r shadow-2xl"
            style={{
              backgroundColor: 'var(--bg-sidebar)',
              borderColor: 'var(--border-subtle)',
            }}
          >
            {sidebarBody}
          </aside>
        </div>
      )}
    </>
  );
}
