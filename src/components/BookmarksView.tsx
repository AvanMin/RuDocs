import { Bookmark, CheckCircle2, Trash2 } from 'lucide-react';
import type { DocArticle, DocUserState, Language } from '../types/docs';
import { LanguageBadge } from './LanguageBadge';

interface BookmarksViewProps {
  docs: DocArticle[];
  languagesMap: Map<string, Language>;
  userStates: Map<string, DocUserState>;
  onOpenArticle: (docId: string, langId: string) => void;
  onToggleBookmark: (docId: string) => void;
}

export function BookmarksView({
  docs,
  languagesMap,
  userStates,
  onOpenArticle,
  onToggleBookmark,
}: BookmarksViewProps) {
  const bookmarkedDocs = docs.filter((d) => userStates.get(d.id)?.is_bookmarked);

  return (
    <div className="mx-auto w-full max-w-4xl px-4 py-6 sm:px-8 sm:py-8">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight" style={{ color: 'var(--text-primary)' }}>
            Избранное и закладки
          </h1>
          <p className="mt-1 text-sm" style={{ color: 'var(--text-secondary)' }}>
            Быстрый доступ к важным шпаргалкам и статьям ({bookmarkedDocs.length})
          </p>
        </div>
      </div>

      {bookmarkedDocs.length === 0 ? (
        <div
          className="rounded-2xl border p-10 text-center"
          style={{
            backgroundColor: 'var(--bg-surface)',
            borderColor: 'var(--border-subtle)',
          }}
        >
          <Bookmark className="mx-auto mb-3 h-8 w-8" style={{ color: 'var(--text-muted)' }} />
          <h2 className="text-base font-semibold" style={{ color: 'var(--text-primary)' }}>
            Закладок пока нет
          </h2>
          <p className="mt-1 text-sm" style={{ color: 'var(--text-secondary)' }}>
            Откройте любую статью и нажмите «В закладки», чтобы сохранить её здесь.
          </p>
        </div>
      ) : (
        <div className="grid gap-3">
          {bookmarkedDocs.map((doc) => {
            const lang = languagesMap.get(doc.lang_id);
            const isLearned = userStates.get(doc.id)?.is_learned ?? false;

            return (
              <div
                key={doc.id}
                className="flex items-center justify-between gap-4 rounded-xl border p-4 transition-colors hover:border-indigo-500/40"
                style={{
                  backgroundColor: 'var(--bg-surface)',
                  borderColor: 'var(--border-subtle)',
                }}
              >
                <button
                  type="button"
                  onClick={() => onOpenArticle(doc.id, doc.lang_id)}
                  className="flex min-w-0 flex-1 items-start gap-3 text-left cursor-pointer"
                >
                  <LanguageBadge language={lang} size="md" />
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="truncate text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>
                        {doc.title}
                      </span>
                      {isLearned && (
                        <span
                          className="inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[11px] font-medium"
                          style={{
                            backgroundColor: 'var(--success-soft)',
                            color: 'var(--success)',
                          }}
                        >
                          <CheckCircle2 className="h-3 w-3" />
                          Изучено
                        </span>
                      )}
                    </div>
                    <div className="mt-0.5 text-xs" style={{ color: 'var(--text-muted)' }}>
                      {lang?.name ?? doc.lang_id} • {doc.category}
                    </div>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => onToggleBookmark(doc.id)}
                  className="rounded-lg p-2 transition-colors cursor-pointer"
                  style={{ color: 'var(--text-muted)' }}
                  title="Убрать из закладок"
                  aria-label="Убрать из закладок"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
