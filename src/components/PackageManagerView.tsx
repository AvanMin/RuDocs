import {
  CheckCircle2,
  Database,
  Download,
  FileCode2,
  FileJson,
  FolderUp,
  Info,
  Trash2,
  Upload,
} from 'lucide-react';
import { useRef, useState } from 'react';
import { getCatalogPackage } from '../data/packageCatalog';
import { parseImportedJsonPackages } from '../db/packageParser';
import type { DocArticle, Language, LanguageProgress, RuDocsPackage } from '../types/docs';
import { LanguageBadge } from './LanguageBadge';

interface PackageManagerViewProps {
  languages: Language[];
  allDocs: DocArticle[];
  progressByLang: Map<string, LanguageProgress>;
  storageEngineName: 'sqlite-fts5' | 'indexeddb';
  onInstallPackage: (pkg: RuDocsPackage) => Promise<number>;
  onRemovePackage: (langId: string) => Promise<void>;
  onOpenLanguage: (langId: string) => void;
}

const SAMPLE_PACKAGE: RuDocsPackage = {
  schema_version: 1,
  language: {
    id: 'kotlin-notes',
    name: 'Kotlin (Мои шпаргалки)',
    version: '2.1',
    icon: 'kt',
    color: '#7F52FF',
    description: 'Пользовательский пакет заметок и рецептов по Kotlin.',
  },
  docs: [
    {
      id: 'kotlin-notes-1',
      category: 'Шпаргалки',
      title: 'Полезные паттерны Kotlin',
      slug: 'useful-kotlin-patterns',
      sort_order: 1,
      tags: ['kotlin', 'patterns', 'result'],
      content_md:
        '# Полезные паттерны Kotlin\n\n## Безопасный `runCatching`\n\n```kotlin\nval parsed: Result<Int> = runCatching { "42".toInt() }\nparsed.onSuccess { println("Число: $it") }\n      .onFailure { println("Ошибка: ${it.message}") }\n```',
    },
  ],
};

function downloadJsonFile(filename: string, data: unknown) {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function PackageManagerView({
  languages,
  allDocs,
  progressByLang,
  storageEngineName,
  onInstallPackage,
  onRemovePackage,
  onOpenLanguage,
}: PackageManagerViewProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(
    null
  );
  const [isDragging, setIsDragging] = useState(false);
  const [showSchemaHint, setShowSchemaHint] = useState(false);

  const downloadedCount = languages.filter((l) => l.is_downloaded).length;
  const totalArticles = allDocs.length;
  const totalLearned = Array.from(progressByLang.values()).reduce((acc, p) => acc + p.learned, 0);

  async function handleDownloadCatalogPackage(langId: string) {
    const pkg = getCatalogPackage(langId);
    if (!pkg) {
      setStatusMessage({
        type: 'error',
        text: 'Пакет не найден во встроенном каталоге. Попробуйте импортировать JSON-файл.',
      });
      return;
    }
    setBusyId(langId);
    setStatusMessage(null);
    try {
      const count = await onInstallPackage(pkg);
      setStatusMessage({
        type: 'success',
        text: `Пакет «${pkg.language.name}» загружен в локальную БД (${count} статей).`,
      });
    } catch (err) {
      setStatusMessage({
        type: 'error',
        text: err instanceof Error ? err.message : 'Не удалось установить пакет.',
      });
    } finally {
      setBusyId(null);
    }
  }

  async function handleRemove(lang: Language) {
    setBusyId(lang.id);
    setStatusMessage(null);
    try {
      await onRemovePackage(lang.id);
      setStatusMessage({
        type: 'success',
        text: `Пакет «${lang.name}» удалён из локального хранилища.`,
      });
    } catch (err) {
      setStatusMessage({
        type: 'error',
        text: err instanceof Error ? err.message : 'Ошибка при удалении пакета.',
      });
    } finally {
      setBusyId(null);
    }
  }

  async function processJsonFiles(files: FileList | null) {
    if (!files || files.length === 0) return;
    setBusyId('__import__');
    setStatusMessage(null);

    try {
      let totalPackages = 0;
      let totalDocs = 0;

      for (const file of Array.from(files)) {
        const text = await file.text();
        const packages = parseImportedJsonPackages(text);
        for (const pkg of packages) {
          const inserted = await onInstallPackage(pkg);
          totalPackages += 1;
          totalDocs += inserted;
        }
      }

      setStatusMessage({
        type: 'success',
        text: `Импорт завершён: загружено пакетов — ${totalPackages}, статей — ${totalDocs}.`,
      });
    } catch (err) {
      setStatusMessage({
        type: 'error',
        text: err instanceof Error ? err.message : 'Ошибка разбора JSON-файла.',
      });
    } finally {
      setBusyId(null);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  }

  function handleExportLanguage(lang: Language) {
    const langDocs = allDocs.filter((d) => d.lang_id === lang.id);
    const pkg: RuDocsPackage = {
      schema_version: 1,
      language: lang,
      docs: langDocs,
    };
    downloadJsonFile(`rudocs-${lang.id}.json`, pkg);
  }

  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-6 sm:px-8 sm:py-8">
      {/* Header */}
      <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight" style={{ color: 'var(--text-primary)' }}>
            Управление пакетами
          </h1>
          <p className="mt-1 text-sm" style={{ color: 'var(--text-secondary)' }}>
            Скачивайте встроенные справочники в локальную БД или импортируйте собственные JSON-шпаргалки.
          </p>
        </div>

        <div
          className="inline-flex items-center gap-2 rounded-lg border px-3 py-1.5 text-xs font-medium"
          style={{
            backgroundColor: 'var(--bg-surface)',
            borderColor: 'var(--border-subtle)',
            color: 'var(--text-secondary)',
          }}
        >
          <Database className="h-3.5 w-3.5" style={{ color: 'var(--accent-text)' }} />
          <span>
            БД: {storageEngineName === 'sqlite-fts5' ? 'SQLite + FTS5' : 'IndexedDB (Web-превью)'}
          </span>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="mb-6 grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div
          className="rounded-xl border p-4"
          style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}
        >
          <div className="text-xs" style={{ color: 'var(--text-muted)' }}>
            Установлено языков
          </div>
          <div className="mt-1 text-2xl font-bold" style={{ color: 'var(--text-primary)' }}>
            {downloadedCount} <span className="text-sm font-normal" style={{ color: 'var(--text-muted)' }}>/ {languages.length}</span>
          </div>
        </div>

        <div
          className="rounded-xl border p-4"
          style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}
        >
          <div className="text-xs" style={{ color: 'var(--text-muted)' }}>
            Статей в оффлайн-базе
          </div>
          <div className="mt-1 text-2xl font-bold" style={{ color: 'var(--text-primary)' }}>
            {totalArticles}
          </div>
        </div>

        <div
          className="rounded-xl border p-4"
          style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}
        >
          <div className="text-xs" style={{ color: 'var(--text-muted)' }}>
            Прогресс изучения
          </div>
          <div className="mt-1 text-2xl font-bold" style={{ color: 'var(--success)' }}>
            {totalLearned}{' '}
            <span className="text-sm font-normal" style={{ color: 'var(--text-muted)' }}>
              из {totalArticles}
            </span>
          </div>
        </div>
      </div>

      {/* Custom JSON Import Zone */}
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setIsDragging(false);
          void processJsonFiles(e.dataTransfer.files);
        }}
        className="mb-6 rounded-2xl border-2 border-dashed p-5 transition-colors"
        style={{
          backgroundColor: isDragging ? 'var(--accent-soft)' : 'var(--bg-surface)',
          borderColor: isDragging ? 'var(--accent)' : 'var(--border-strong)',
        }}
      >
        <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
          <div className="flex items-start gap-3.5">
            <div
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl"
              style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent-text)' }}
            >
              <FolderUp className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-sm font-semibold sm:text-base" style={{ color: 'var(--text-primary)' }}>
                Импортировать свой JSON
              </h2>
              <p className="mt-0.5 text-xs sm:text-sm" style={{ color: 'var(--text-secondary)' }}>
                Перетащите сюда `.json`-файл со шпаргалками или полной документацией (например, по Kotlin) или выберите файл с диска.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <input
              ref={fileInputRef}
              type="file"
              accept=".json,application/json"
              multiple
              className="hidden"
              onChange={(e) => void processJsonFiles(e.target.files)}
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={busyId === '__import__'}
              className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-indigo-500 disabled:opacity-60 cursor-pointer"
            >
              <Upload className="h-4 w-4" />
              <span>{busyId === '__import__' ? 'Импорт…' : 'Импортировать свой JSON'}</span>
            </button>

            <button
              type="button"
              onClick={() => downloadJsonFile('rudocs-template.json', SAMPLE_PACKAGE)}
              className="inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-medium transition-colors cursor-pointer"
              style={{
                backgroundColor: 'var(--bg-elevated)',
                borderColor: 'var(--border-subtle)',
                color: 'var(--text-secondary)',
              }}
            >
              <FileJson className="h-4 w-4" />
              <span>Шаблон JSON</span>
            </button>

            <button
              type="button"
              onClick={() => setShowSchemaHint((prev) => !prev)}
              className="inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-medium transition-colors cursor-pointer"
              style={{
                backgroundColor: 'var(--bg-elevated)',
                borderColor: 'var(--border-subtle)',
                color: 'var(--text-secondary)',
              }}
            >
              <Info className="h-4 w-4" />
              <span>Формат</span>
            </button>
          </div>
        </div>

        {showSchemaHint && (
          <div
            className="mt-4 rounded-xl border p-4 text-xs"
            style={{
              backgroundColor: 'var(--bg-code)',
              borderColor: 'var(--border-subtle)',
              color: 'var(--text-secondary)',
            }}
          >
            <div className="mb-2 flex items-center gap-1.5 font-semibold" style={{ color: 'var(--text-primary)' }}>
              <FileCode2 className="h-4 w-4" />
              <span>Совет: сборка из папки Markdown-файлов</span>
            </div>
            <p className="mb-2">
              Для большой документации (например, полной документации по Kotlin) удобно писать статьи в отдельных{' '}
              <code>.md</code>-файлах с YAML-шапкой и собирать пакет командой:
            </p>
            <pre className="overflow-x-auto rounded-lg p-2.5" style={{ backgroundColor: 'var(--bg-surface)' }}>
              <code>npm run pack:docs -- ./docs-src/kotlin ./kotlin-full.json --id kotlin --name Kotlin --version 2.1</code>
            </pre>
          </div>
        )}
      </div>

      {/* Status Alert */}
      {statusMessage && (
        <div
          className="mb-5 flex items-center justify-between rounded-xl border px-4 py-3 text-sm"
          style={{
            backgroundColor: statusMessage.type === 'success' ? 'var(--success-soft)' : 'var(--danger-soft)',
            borderColor: statusMessage.type === 'success' ? 'var(--success)' : 'var(--danger)',
            color: statusMessage.type === 'success' ? 'var(--success)' : 'var(--danger)',
          }}
        >
          <span>{statusMessage.text}</span>
          <button
            type="button"
            onClick={() => setStatusMessage(null)}
            className="ml-4 text-xs underline cursor-pointer"
          >
            Скрыть
          </button>
        </div>
      )}

      {/* Languages / Packages Grid */}
      <div className="grid grid-cols-1 gap-3.5 md:grid-cols-2">
        {languages.map((lang) => {
          const prog = progressByLang.get(lang.id);
          const catalogEntry = getCatalogPackage(lang.id);
          const articlesCount = prog?.total ?? catalogEntry?.docs.length ?? 0;
          const learnedCount = prog?.learned ?? 0;
          const pct = articlesCount > 0 ? Math.round((learnedCount / articlesCount) * 100) : 0;
          const isBusy = busyId === lang.id;

          return (
            <div
              key={lang.id}
              className="flex flex-col justify-between rounded-2xl border p-5 transition-colors"
              style={{
                backgroundColor: 'var(--bg-surface)',
                borderColor: 'var(--border-subtle)',
              }}
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <LanguageBadge language={lang} size="lg" />
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-base font-bold" style={{ color: 'var(--text-primary)' }}>
                          {lang.name}
                        </h3>
                        <span
                          className="rounded-md px-2 py-0.5 text-[11px] font-mono"
                          style={{
                            backgroundColor: 'var(--bg-elevated)',
                            color: 'var(--text-muted)',
                          }}
                        >
                          v{lang.version}
                        </span>
                        {lang.is_custom && (
                          <span
                            className="rounded-md px-2 py-0.5 text-[11px] font-medium"
                            style={{
                              backgroundColor: 'var(--accent-soft)',
                              color: 'var(--accent-text)',
                            }}
                          >
                            Импорт
                          </span>
                        )}
                      </div>
                      <div className="mt-0.5 text-xs" style={{ color: 'var(--text-muted)' }}>
                        {articlesCount} {articlesCount === 1 ? 'статья' : articlesCount < 5 ? 'статьи' : 'статей'}
                      </div>
                    </div>
                  </div>

                  {lang.is_downloaded && (
                    <span
                      className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold"
                      style={{
                        backgroundColor: 'var(--success-soft)',
                        color: 'var(--success)',
                      }}
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      Установлен
                    </span>
                  )}
                </div>

                {lang.description && (
                  <p className="mt-3 text-xs leading-relaxed sm:text-sm" style={{ color: 'var(--text-secondary)' }}>
                    {lang.description}
                  </p>
                )}

                {lang.is_downloaded && articlesCount > 0 && (
                  <div className="mt-4">
                    <div className="mb-1 flex justify-between text-[11px]" style={{ color: 'var(--text-muted)' }}>
                      <span>Изучено</span>
                      <span>
                        {learnedCount} / {articlesCount} ({pct}%)
                      </span>
                    </div>
                    <div
                      className="h-1.5 w-full overflow-hidden rounded-full"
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
                  </div>
                )}
              </div>

              <div
                className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t pt-3.5"
                style={{ borderColor: 'var(--border-subtle)' }}
              >
                {lang.is_downloaded ? (
                  <>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => onOpenLanguage(lang.id)}
                        className="rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-indigo-500 cursor-pointer"
                      >
                        Открыть
                      </button>
                      <button
                        type="button"
                        onClick={() => handleExportLanguage(lang)}
                        className="rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors cursor-pointer"
                        style={{
                          backgroundColor: 'var(--bg-elevated)',
                          borderColor: 'var(--border-subtle)',
                          color: 'var(--text-secondary)',
                        }}
                        title="Экспортировать пакет в JSON"
                      >
                        Экспорт JSON
                      </button>
                    </div>

                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => void handleRemove(lang)}
                      className="inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors disabled:opacity-60 cursor-pointer"
                      style={{
                        backgroundColor: 'var(--danger-soft)',
                        borderColor: 'transparent',
                        color: 'var(--danger)',
                      }}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      <span>{isBusy ? 'Удаление…' : 'Удалить'}</span>
                    </button>
                  </>
                ) : (
                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={() => void handleDownloadCatalogPackage(lang.id)}
                    className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-indigo-500 disabled:opacity-60 cursor-pointer"
                  >
                    <Download className="h-4 w-4" />
                    <span>{isBusy ? 'Загрузка…' : 'Скачать пакет'}</span>
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
