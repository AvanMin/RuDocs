import { BookOpen, Package } from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ArticleReader } from './components/ArticleReader';
import { BookmarksView } from './components/BookmarksView';
import { PackageManagerView } from './components/PackageManagerView';
import { PracticeView } from './components/PracticeView';
import { SearchModal } from './components/SearchModal';
import { Sidebar } from './components/Sidebar';
import { TopBar } from './components/TopBar';
import { ruDocsDb } from './db/database';
import type {
  ActiveView,
  DocArticle,
  DocSearchResult,
  DocUserState,
  Language,
  LanguageProgress,
  PracticeProgressState,
  RuDocsPackage,
  ThemeMode,
} from './types/docs';

const THEME_STORAGE_KEY = 'rudocs:theme';
const LAST_LANG_KEY = 'rudocs:last_lang';
const LAST_DOC_KEY = 'rudocs:last_doc';

function getInitialTheme(): ThemeMode {
  try {
    const saved = localStorage.getItem(THEME_STORAGE_KEY);
    if (saved === 'light' || saved === 'dark') return saved;
  } catch {
    // ignore storage errors
  }
  return 'dark';
}

export function App() {
  const [theme, setTheme] = useState<ThemeMode>(getInitialTheme);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [storageEngineName, setStorageEngineName] = useState<'sqlite-fts5' | 'indexeddb'>('indexeddb');

  const [languages, setLanguages] = useState<Language[]>([]);
  const [allDocs, setAllDocs] = useState<DocArticle[]>([]);
  const [userStates, setUserStates] = useState<Map<string, DocUserState>>(new Map());
  const [practiceStates, setPracticeStates] = useState<Map<string, PracticeProgressState>>(new Map());

  const [selectedLangId, setSelectedLangId] = useState<string>('kotlin');
  const [selectedDocId, setSelectedDocId] = useState<string | null>(null);
  const [activeView, setActiveView] = useState<ActiveView>('reader');
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const mainContentRef = useRef<HTMLElement>(null);

  // Apply theme class to <html>
  useEffect(() => {
    const root = document.documentElement;
    root.classList.remove('dark', 'light');
    root.classList.add(theme);
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute('content', theme === 'dark' ? '#0b0e14' : '#f8fafc');
    }
    try {
      localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // ignore
    }
  }, [theme]);

  // Global Ctrl+K / Cmd+K shortcut
  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setIsSearchOpen((prev) => !prev);
      }
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const refreshData = useCallback(async (preferredLangId?: string, preferredDocId?: string | null) => {
    const backend = await ruDocsDb.getBackend();
    setStorageEngineName(backend.backendName);

    const [langs, docs, states, pStates] = await Promise.all([
      backend.getLanguages(),
      backend.getAllDownloadedDocs(),
      backend.getUserStates(),
      backend.getPracticeStates(),
    ]);

    setLanguages(langs);
    setAllDocs(docs);
    setUserStates(states);
    setPracticeStates(pStates);

    const downloadedLangs = langs.filter((l) => l.is_downloaded);
    const candidateLang =
      downloadedLangs.find((l) => l.id === preferredLangId)?.id ??
      downloadedLangs[0]?.id ??
      '';

    setSelectedLangId(candidateLang);

    const docsInLang = docs.filter((d) => d.lang_id === candidateLang);
    const candidateDoc =
      docsInLang.find((d) => d.id === preferredDocId)?.id ??
      docsInLang[0]?.id ??
      null;

    setSelectedDocId(candidateDoc);
  }, []);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        let savedLang: string | undefined;
        let savedDoc: string | undefined;
        try {
          savedLang = localStorage.getItem(LAST_LANG_KEY) ?? undefined;
          savedDoc = localStorage.getItem(LAST_DOC_KEY) ?? undefined;
        } catch {
          // ignore
        }
        await refreshData(savedLang ?? 'kotlin', savedDoc);
      } catch (err) {
        if (active) {
          setLoadError(err instanceof Error ? err.message : 'Ошибка инициализации базы данных');
        }
      } finally {
        if (active) setIsLoading(false);
      }
    })();

    return () => {
      active = false;
    };
  }, [refreshData]);

  // Persist current selection
  useEffect(() => {
    try {
      if (selectedLangId) localStorage.setItem(LAST_LANG_KEY, selectedLangId);
      if (selectedDocId) localStorage.setItem(LAST_DOC_KEY, selectedDocId);
    } catch {
      // ignore
    }
  }, [selectedLangId, selectedDocId]);

  const languagesMap = useMemo(() => new Map(languages.map((l) => [l.id, l])), [languages]);

  const docsForSelectedLang = useMemo(
    () =>
      allDocs
        .filter((d) => d.lang_id === selectedLangId)
        .sort((a, b) => a.sort_order - b.sort_order || a.title.localeCompare(b.title, 'ru')),
    [allDocs, selectedLangId]
  );

  const currentArticleIndex = useMemo(
    () => docsForSelectedLang.findIndex((d) => d.id === selectedDocId),
    [docsForSelectedLang, selectedDocId]
  );

  const currentArticle =
    currentArticleIndex >= 0 ? docsForSelectedLang[currentArticleIndex] : docsForSelectedLang[0];
  const prevArticle = currentArticleIndex > 0 ? docsForSelectedLang[currentArticleIndex - 1] : undefined;
  const nextArticle =
    currentArticleIndex >= 0 && currentArticleIndex < docsForSelectedLang.length - 1
      ? docsForSelectedLang[currentArticleIndex + 1]
      : undefined;

  const progressByLang = useMemo(() => {
    const map = new Map<string, LanguageProgress>();
    for (const doc of allDocs) {
      const entry = map.get(doc.lang_id) ?? {
        langId: doc.lang_id,
        total: 0,
        learned: 0,
        bookmarked: 0,
      };
      entry.total += 1;
      const st = userStates.get(doc.id);
      if (st?.is_learned) entry.learned += 1;
      if (st?.is_bookmarked) entry.bookmarked += 1;
      map.set(doc.lang_id, entry);
    }
    return map;
  }, [allDocs, userStates]);

  const bookmarksCount = useMemo(() => {
    let count = 0;
    for (const doc of allDocs) {
      if (userStates.get(doc.id)?.is_bookmarked) count += 1;
    }
    return count;
  }, [allDocs, userStates]);

  function scrollReaderToTop() {
    mainContentRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function handleSelectLanguage(langId: string) {
    setSelectedLangId(langId);
    const firstDoc = allDocs
      .filter((d) => d.lang_id === langId)
      .sort((a, b) => a.sort_order - b.sort_order)[0];
    setSelectedDocId(firstDoc?.id ?? null);
    scrollReaderToTop();
  }

  function handleSelectArticle(docId: string, langId?: string) {
    if (langId && langId !== selectedLangId) {
      setSelectedLangId(langId);
    }
    setSelectedDocId(docId);
    setActiveView('reader');
    scrollReaderToTop();
  }

  const handleToggleBookmark = useCallback(async (docId: string) => {
    const backend = await ruDocsDb.getBackend();
    const current = userStates.get(docId)?.is_bookmarked ?? false;
    const nextState = await backend.setBookmark(docId, !current);
    setUserStates((prev) => {
      const next = new Map(prev);
      next.set(docId, nextState);
      return next;
    });
  }, [userStates]);

  const handleToggleLearned = useCallback(async (docId: string) => {
    const backend = await ruDocsDb.getBackend();
    const current = userStates.get(docId)?.is_learned ?? false;
    const nextState = await backend.setLearned(docId, !current);
    setUserStates((prev) => {
      const next = new Map(prev);
      next.set(docId, nextState);
      return next;
    });
  }, [userStates]);

  const handleSaveQuizResult = useCallback(
    async (questionId: string, selectedIndex: number, isCorrect: boolean) => {
      const backend = await ruDocsDb.getBackend();
      const prevCompleted = practiceStates.get(`quiz:${questionId}`)?.is_completed ?? false;
      const saved = await backend.savePracticeState({
        item_id: `quiz:${questionId}`,
        kind: 'quiz',
        is_completed: prevCompleted || isCorrect,
        last_answer: String(selectedIndex),
        updated_at: Date.now(),
      });
      setPracticeStates((prev) => {
        const next = new Map(prev);
        next.set(saved.item_id, saved);
        return next;
      });
    },
    [practiceStates]
  );

  const handleSaveTaskResult = useCallback(
    async (taskId: string, code: string, isCompleted: boolean) => {
      const backend = await ruDocsDb.getBackend();
      const prevCompleted = practiceStates.get(`task:${taskId}`)?.is_completed ?? false;
      const saved = await backend.savePracticeState({
        item_id: `task:${taskId}`,
        kind: 'task',
        is_completed: prevCompleted || isCompleted,
        last_answer: code,
        updated_at: Date.now(),
      });
      setPracticeStates((prev) => {
        const next = new Map(prev);
        next.set(saved.item_id, saved);
        return next;
      });
    },
    [practiceStates]
  );

  const handleSearch = useCallback(async (query: string, langFilter: string | null): Promise<DocSearchResult[]> => {
    const backend = await ruDocsDb.getBackend();
    return backend.searchDocs(query, langFilter);
  }, []);

  const handleInstallPackage = useCallback(
    async (pkg: RuDocsPackage): Promise<number> => {
      const backend = await ruDocsDb.getBackend();
      const { insertedCount } = await backend.installPackage(pkg);
      await refreshData(pkg.language.id, pkg.docs[0]?.id ?? null);
      return insertedCount;
    },
    [refreshData]
  );

  const handleRemovePackage = useCallback(
    async (langId: string) => {
      const backend = await ruDocsDb.getBackend();
      await backend.removeLanguagePackage(langId);
      const nextLang = selectedLangId === langId ? undefined : selectedLangId;
      const nextDoc = selectedLangId === langId ? null : selectedDocId;
      await refreshData(nextLang, nextDoc);
    },
    [refreshData, selectedLangId, selectedDocId]
  );

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center" style={{ backgroundColor: 'var(--bg-app)' }}>
        <div className="flex flex-col items-center gap-3 text-sm" style={{ color: 'var(--text-secondary)' }}>
          <div className="h-8 w-8 animate-spin rounded-full border-2 border-indigo-500 border-t-transparent" />
          <span>Загрузка локальной базы документации…</span>
        </div>
      </div>
    );
  }

  if (loadError) {
    return (
      <div className="flex min-h-screen items-center justify-center p-6" style={{ backgroundColor: 'var(--bg-app)' }}>
        <div
          className="max-w-md rounded-2xl border p-6 text-center"
          style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--danger)' }}
        >
          <h1 className="text-lg font-bold" style={{ color: 'var(--danger)' }}>
            Не удалось открыть базу данных
          </h1>
          <p className="mt-2 text-sm" style={{ color: 'var(--text-secondary)' }}>
            {loadError}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen flex-col overflow-hidden" style={{ backgroundColor: 'var(--bg-app)' }}>
      <TopBar
        theme={theme}
        activeView={activeView}
        onToggleTheme={() => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'))}
        onOpenSearch={() => setIsSearchOpen(true)}
        onOpenMobileMenu={() => setIsMobileMenuOpen(true)}
        onChangeView={setActiveView}
      />

      <div className="flex min-h-0 flex-1">
        <Sidebar
          languages={languages}
          selectedLangId={selectedLangId}
          docsForSelectedLang={docsForSelectedLang}
          selectedDocId={currentArticle?.id ?? null}
          userStates={userStates}
          progressByLang={progressByLang}
          bookmarksCount={bookmarksCount}
          activeView={activeView}
          isMobileOpen={isMobileMenuOpen}
          onCloseMobile={() => setIsMobileMenuOpen(false)}
          onSelectLanguage={handleSelectLanguage}
          onSelectDoc={(docId) => handleSelectArticle(docId)}
          onChangeView={setActiveView}
        />

        <main ref={mainContentRef} className="min-w-0 flex-1 overflow-y-auto">
          {activeView === 'packages' ? (
            <PackageManagerView
              languages={languages}
              allDocs={allDocs}
              progressByLang={progressByLang}
              storageEngineName={storageEngineName}
              onInstallPackage={handleInstallPackage}
              onRemovePackage={handleRemovePackage}
              onOpenLanguage={(langId) => {
                handleSelectLanguage(langId);
                setActiveView('reader');
              }}
            />
          ) : activeView === 'practice' ? (
            <PracticeView
              languages={languages}
              practiceStates={practiceStates}
              onSaveQuizResult={(id, idx, ok) => void handleSaveQuizResult(id, idx, ok)}
              onSaveTaskResult={(id, code, ok) => void handleSaveTaskResult(id, code, ok)}
              onOpenArticle={(docId, langId) => handleSelectArticle(docId, langId)}
            />
          ) : activeView === 'bookmarks' ? (
            <BookmarksView
              docs={allDocs}
              languagesMap={languagesMap}
              userStates={userStates}
              onOpenArticle={(docId, langId) => handleSelectArticle(docId, langId)}
              onToggleBookmark={(docId) => void handleToggleBookmark(docId)}
            />
          ) : currentArticle ? (
            <ArticleReader
              article={currentArticle}
              language={languagesMap.get(currentArticle.lang_id)}
              userState={userStates.get(currentArticle.id)}
              practiceStates={practiceStates}
              prevArticle={prevArticle}
              nextArticle={nextArticle}
              onToggleBookmark={(docId) => void handleToggleBookmark(docId)}
              onToggleLearned={(docId) => void handleToggleLearned(docId)}
              onSaveQuizResult={(id, idx, ok) => void handleSaveQuizResult(id, idx, ok)}
              onSaveTaskResult={(id, code, ok) => void handleSaveTaskResult(id, code, ok)}
              onSelectArticle={(docId) => handleSelectArticle(docId)}
            />
          ) : (
            <div className="flex h-full items-center justify-center p-6">
              <div
                className="max-w-md rounded-2xl border p-8 text-center"
                style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}
              >
                <BookOpen className="mx-auto mb-3 h-9 w-9" style={{ color: 'var(--text-muted)' }} />
                <h2 className="text-lg font-bold" style={{ color: 'var(--text-primary)' }}>
                  Документация не загружена
                </h2>
                <p className="mt-1.5 text-sm" style={{ color: 'var(--text-secondary)' }}>
                  Скачайте один из доступных языков или импортируйте свой JSON-пакет со шпаргалками.
                </p>
                <button
                  type="button"
                  onClick={() => setActiveView('packages')}
                  className="mt-5 inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-500 cursor-pointer"
                >
                  <Package className="h-4 w-4" />
                  <span>Открыть пакеты</span>
                </button>
              </div>
            </div>
          )}
        </main>
      </div>

      <SearchModal
        isOpen={isSearchOpen}
        languages={languages}
        onClose={() => setIsSearchOpen(false)}
        onSearch={handleSearch}
        onSelectResult={(docId, langId) => handleSelectArticle(docId, langId)}
      />
    </div>
  );
}

export default App;
