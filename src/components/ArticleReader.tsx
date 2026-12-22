import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  CheckCircle2,
  Circle,
  Clock,
  Hash,
  ListTree,
} from 'lucide-react';
import { isValidElement, useMemo, type ReactNode } from 'react';
import ReactMarkdown from 'react-markdown';
import rehypeHighlight from 'rehype-highlight';
import remarkGfm from 'remark-gfm';
import type { DocArticle, DocUserState, Language, PracticeProgressState } from '../types/docs';
import { ArticlePracticePanel } from './ArticlePracticePanel';
import { CodeBlock } from './CodeBlock';
import { LanguageBadge } from './LanguageBadge';

interface TocHeading {
  level: 2 | 3;
  text: string;
  id: string;
}

function headingSlug(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[`*_~]/g, '')
    .replace(/[^a-zа-яё0-9]+/gi, '-')
    .replace(/^-+|-+$/g, '');
}

function extractNodeText(node: ReactNode): string {
  if (typeof node === 'string' || typeof node === 'number') return String(node);
  if (Array.isArray(node)) return node.map(extractNodeText).join('');
  if (isValidElement<{ children?: ReactNode }>(node)) return extractNodeText(node.props.children);
  return '';
}

function extractHeadings(markdown: string): TocHeading[] {
  const withoutCode = markdown.replace(/```[\s\S]*?```/g, '');
  const lines = withoutCode.split('\n');
  const result: TocHeading[] = [];
  const usedIds = new Map<string, number>();

  for (const line of lines) {
    const match = /^(#{2,3})\s+(.+)$/.exec(line.trim());
    if (!match) continue;
    const level = match[1].length as 2 | 3;
    const text = match[2].replace(/[`*_~]/g, '').trim();
    const base = headingSlug(text) || 'section';
    const count = usedIds.get(base) ?? 0;
    usedIds.set(base, count + 1);
    const id = count === 0 ? base : `${base}-${count}`;
    result.push({ level, text, id });
  }

  return result;
}

function estimateReadingMinutes(markdown: string): number {
  const words = markdown.trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / 160));
}

interface ArticleReaderProps {
  article: DocArticle;
  language?: Language;
  userState?: DocUserState;
  practiceStates: Map<string, PracticeProgressState>;
  prevArticle?: DocArticle;
  nextArticle?: DocArticle;
  onToggleBookmark: (docId: string) => void;
  onToggleLearned: (docId: string) => void;
  onSaveQuizResult: (questionId: string, selectedIndex: number, isCorrect: boolean) => void;
  onSaveTaskResult: (taskId: string, code: string, isCompleted: boolean) => void;
  onSelectArticle: (docId: string) => void;
}

export function ArticleReader({
  article,
  language,
  userState,
  practiceStates,
  prevArticle,
  nextArticle,
  onToggleBookmark,
  onToggleLearned,
  onSaveQuizResult,
  onSaveTaskResult,
  onSelectArticle,
}: ArticleReaderProps) {
  const isBookmarked = userState?.is_bookmarked ?? false;
  const isLearned = userState?.is_learned ?? false;

  const headings = useMemo(() => extractHeadings(article.content_md), [article.content_md]);
  const readMinutes = useMemo(() => estimateReadingMinutes(article.content_md), [article.content_md]);

  // Синхронизация ID заголовков с extractHeadings при рендере
  let hIdx = 0;
  function nextHeadingId(text: string): string {
    const candidate = headings[hIdx];
    if (candidate && candidate.text === text.replace(/[`*_~]/g, '').trim()) {
      hIdx += 1;
      return candidate.id;
    }
    return headingSlug(text);
  }

  return (
    <div className="mx-auto flex w-full max-w-6xl gap-8 px-4 py-6 sm:px-8 sm:py-8">
      <article className="min-w-0 flex-1 max-w-3xl">
        {/* Top meta bar */}
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border-b pb-4" style={{ borderColor: 'var(--border-subtle)' }}>
          <div className="flex flex-wrap items-center gap-2.5 text-xs sm:text-sm">
            <LanguageBadge language={language} size="sm" />
            <span className="font-medium" style={{ color: 'var(--text-primary)' }}>
              {language?.name ?? article.lang_id}
            </span>
            <span style={{ color: 'var(--text-muted)' }}>/</span>
            <span
              className="rounded-md px-2 py-0.5 text-xs font-medium"
              style={{
                backgroundColor: 'var(--bg-elevated)',
                color: 'var(--text-secondary)',
              }}
            >
              {article.category}
            </span>
            <span className="inline-flex items-center gap-1 text-xs" style={{ color: 'var(--text-muted)' }}>
              <Clock className="h-3.5 w-3.5" />
              ~{readMinutes} мин
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onToggleBookmark(article.id)}
              className="inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition-all cursor-pointer"
              style={{
                backgroundColor: isBookmarked ? 'var(--warning-soft)' : 'var(--bg-surface)',
                borderColor: isBookmarked ? 'var(--warning)' : 'var(--border-subtle)',
                color: isBookmarked ? 'var(--warning)' : 'var(--text-secondary)',
              }}
            >
              <Bookmark className="h-3.5 w-3.5" fill={isBookmarked ? 'currentColor' : 'none'} />
              <span>{isBookmarked ? 'В закладках' : 'В закладки'}</span>
            </button>

            <button
              type="button"
              onClick={() => onToggleLearned(article.id)}
              className="inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition-all cursor-pointer"
              style={{
                backgroundColor: isLearned ? 'var(--success-soft)' : 'var(--bg-surface)',
                borderColor: isLearned ? 'var(--success)' : 'var(--border-subtle)',
                color: isLearned ? 'var(--success)' : 'var(--text-secondary)',
              }}
            >
              {isLearned ? (
                <CheckCircle2 className="h-3.5 w-3.5" />
              ) : (
                <Circle className="h-3.5 w-3.5" />
              )}
              <span>{isLearned ? 'Изучено' : 'Отметить изученным'}</span>
            </button>
          </div>
        </div>

        {/* Tags */}
        {article.tags.length > 0 && (
          <div className="mb-5 flex flex-wrap gap-1.5">
            {article.tags.map((tag) => (
              <span
                key={tag}
                className="inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-[11px] font-medium"
                style={{
                  backgroundColor: 'var(--bg-surface)',
                  borderColor: 'var(--border-subtle)',
                  color: 'var(--text-muted)',
                }}
              >
                <Hash className="h-2.5 w-2.5" />
                {tag}
              </span>
            ))}
          </div>
        )}

        {/* Markdown content */}
        <div className="rudocs-prose">
          <ReactMarkdown
            remarkPlugins={[remarkGfm]}
            rehypePlugins={[[rehypeHighlight, { detect: true, ignoreMissing: true }]]}
            components={{
              pre({ children }) {
                return <CodeBlock>{children}</CodeBlock>;
              },
              h2({ children }) {
                const text = extractNodeText(children);
                const id = nextHeadingId(text);
                return <h2 id={id}>{children}</h2>;
              },
              h3({ children }) {
                const text = extractNodeText(children);
                const id = nextHeadingId(text);
                return <h3 id={id}>{children}</h3>;
              },
            }}
          >
            {article.content_md}
          </ReactMarkdown>
        </div>

        {/* Inline Mini-quiz & Coding Task */}
        <ArticlePracticePanel
          docId={article.id}
          language={language}
          isLearned={isLearned}
          practiceStates={practiceStates}
          onSaveQuizResult={onSaveQuizResult}
          onSaveTaskResult={onSaveTaskResult}
          onMarkLearned={() => {
            if (!isLearned) onToggleLearned(article.id);
          }}
        />

        {/* Prev / Next Navigation */}
        {(prevArticle || nextArticle) && (
          <nav
            aria-label="Навигация по статьям"
            className="mt-10 grid grid-cols-1 gap-3 border-t pt-6 sm:grid-cols-2"
            style={{ borderColor: 'var(--border-subtle)' }}
          >
            {prevArticle ? (
              <button
                type="button"
                onClick={() => onSelectArticle(prevArticle.id)}
                className="group flex flex-col items-start rounded-xl border p-4 text-left transition-colors cursor-pointer hover:border-indigo-500/50"
                style={{
                  backgroundColor: 'var(--bg-surface)',
                  borderColor: 'var(--border-subtle)',
                }}
              >
                <span className="mb-1 inline-flex items-center gap-1 text-xs" style={{ color: 'var(--text-muted)' }}>
                  <ArrowLeft className="h-3.5 w-3.5" />
                  Предыдущая
                </span>
                <span className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>
                  {prevArticle.title}
                </span>
              </button>
            ) : (
              <div />
            )}

            {nextArticle && (
              <button
                type="button"
                onClick={() => onSelectArticle(nextArticle.id)}
                className="group flex flex-col items-end rounded-xl border p-4 text-right transition-colors cursor-pointer hover:border-indigo-500/50"
                style={{
                  backgroundColor: 'var(--bg-surface)',
                  borderColor: 'var(--border-subtle)',
                }}
              >
                <span className="mb-1 inline-flex items-center gap-1 text-xs" style={{ color: 'var(--text-muted)' }}>
                  Следующая
                  <ArrowRight className="h-3.5 w-3.5" />
                </span>
                <span className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>
                  {nextArticle.title}
                </span>
              </button>
            )}
          </nav>
        )}
      </article>

      {/* Right Table of Contents (Desktop XL+) */}
      {headings.length > 0 && (
        <aside className="hidden w-60 shrink-0 xl:block">
          <div className="sticky top-20">
            <div
              className="mb-3 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider"
              style={{ color: 'var(--text-muted)' }}
            >
              <ListTree className="h-3.5 w-3.5" />
              <span>На этой странице</span>
            </div>
            <ul className="space-y-1.5 border-l pl-3 text-xs" style={{ borderColor: 'var(--border-subtle)' }}>
              {headings.map((h) => (
                <li key={h.id} className={h.level === 3 ? 'pl-3' : ''}>
                  <a
                    href={`#${h.id}`}
                    onClick={(e) => {
                      e.preventDefault();
                      document.getElementById(h.id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                    }}
                    className="block py-0.5 leading-snug transition-colors hover:text-indigo-400"
                    style={{ color: 'var(--text-secondary)' }}
                  >
                    {h.text}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </aside>
      )}
    </div>
  );
}
