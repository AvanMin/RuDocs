import { Code2, Filter, HelpCircle, Trophy } from 'lucide-react';
import { useMemo, useState } from 'react';
import { PRACTICE_TASKS, QUIZ_QUESTIONS } from '../data/practiceData';
import type { Language, PracticeProgressState } from '../types/docs';
import { LanguageBadge } from './LanguageBadge';
import { QuizCard } from './QuizCard';
import { TaskCard } from './TaskCard';

interface PracticeViewProps {
  languages: Language[];
  practiceStates: Map<string, PracticeProgressState>;
  onSaveQuizResult: (questionId: string, selectedIndex: number, isCorrect: boolean) => void;
  onSaveTaskResult: (taskId: string, code: string, isCompleted: boolean) => void;
  onOpenArticle: (docId: string, langId: string) => void;
}

export function PracticeView({
  languages,
  practiceStates,
  onSaveQuizResult,
  onSaveTaskResult,
  onOpenArticle,
}: PracticeViewProps) {
  const [mode, setMode] = useState<'tasks' | 'quizzes'>('tasks');
  const [langFilter, setLangFilter] = useState<string>('all');
  const [onlyUnsolved, setOnlyUnsolved] = useState(false);

  const downloadedLanguages = useMemo(() => languages.filter((l) => l.is_downloaded), [languages]);
  const downloadedIds = useMemo(
    () => new Set(downloadedLanguages.map((l) => l.id)),
    [downloadedLanguages]
  );
  const langMap = useMemo(() => new Map(languages.map((l) => [l.id, l])), [languages]);

  const availableTasks = useMemo(
    () => PRACTICE_TASKS.filter((t) => downloadedIds.has(t.lang_id)),
    [downloadedIds]
  );
  const availableQuizzes = useMemo(
    () => QUIZ_QUESTIONS.filter((q) => downloadedIds.has(q.lang_id)),
    [downloadedIds]
  );

  const solvedTasksCount = availableTasks.filter(
    (t) => practiceStates.get(`task:${t.id}`)?.is_completed
  ).length;
  const passedQuizzesCount = availableQuizzes.filter(
    (q) => practiceStates.get(`quiz:${q.id}`)?.is_completed
  ).length;

  const filteredTasks = useMemo(
    () =>
      availableTasks.filter((t) => {
        if (langFilter !== 'all' && t.lang_id !== langFilter) return false;
        if (onlyUnsolved && practiceStates.get(`task:${t.id}`)?.is_completed) return false;
        return true;
      }),
    [availableTasks, langFilter, onlyUnsolved, practiceStates]
  );

  const filteredQuizzes = useMemo(
    () =>
      availableQuizzes.filter((q) => {
        if (langFilter !== 'all' && q.lang_id !== langFilter) return false;
        if (onlyUnsolved && practiceStates.get(`quiz:${q.id}`)?.is_completed) return false;
        return true;
      }),
    [availableQuizzes, langFilter, onlyUnsolved, practiceStates]
  );

  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-6 sm:px-8 sm:py-8">
      {/* Header */}
      <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight" style={{ color: 'var(--text-primary)' }}>
            Практика: задачи и мини-тесты
          </h1>
          <p className="mt-1 text-sm" style={{ color: 'var(--text-secondary)' }}>
            Закрепляйте прочитанную документацию с мгновенной оффлайн-проверкой и подсказками.
          </p>
        </div>

        <div
          className="inline-flex items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-semibold"
          style={{
            backgroundColor: 'var(--bg-surface)',
            borderColor: 'var(--border-subtle)',
            color: 'var(--text-primary)',
          }}
        >
          <Trophy className="h-4 w-4" style={{ color: 'var(--warning)' }} />
          <span>
            Задачи: {solvedTasksCount}/{availableTasks.length} • Тесты: {passedQuizzesCount}/
            {availableQuizzes.length}
          </span>
        </div>
      </div>

      {/* Mode & Filters */}
      <div className="mb-6 flex flex-col gap-3 rounded-2xl border p-4" style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setMode('tasks')}
              className="inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-semibold transition-colors cursor-pointer"
              style={{
                backgroundColor: mode === 'tasks' ? 'var(--accent-soft)' : 'var(--bg-elevated)',
                borderColor: mode === 'tasks' ? 'var(--accent)' : 'var(--border-subtle)',
                color: mode === 'tasks' ? 'var(--accent-text)' : 'var(--text-secondary)',
              }}
            >
              <Code2 className="h-4 w-4" />
              <span>Задачи с кодом ({availableTasks.length})</span>
            </button>

            <button
              type="button"
              onClick={() => setMode('quizzes')}
              className="inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-semibold transition-colors cursor-pointer"
              style={{
                backgroundColor: mode === 'quizzes' ? 'var(--accent-soft)' : 'var(--bg-elevated)',
                borderColor: mode === 'quizzes' ? 'var(--accent)' : 'var(--border-subtle)',
                color: mode === 'quizzes' ? 'var(--accent-text)' : 'var(--text-secondary)',
              }}
            >
              <HelpCircle className="h-4 w-4" />
              <span>Мини-тесты ({availableQuizzes.length})</span>
            </button>
          </div>

          <button
            type="button"
            onClick={() => setOnlyUnsolved((prev) => !prev)}
            className="inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer"
            style={{
              backgroundColor: onlyUnsolved ? 'var(--accent-soft)' : 'transparent',
              borderColor: onlyUnsolved ? 'var(--accent)' : 'var(--border-subtle)',
              color: onlyUnsolved ? 'var(--accent-text)' : 'var(--text-secondary)',
            }}
          >
            <Filter className="h-3.5 w-3.5" />
            <span>Только нерешённые</span>
          </button>
        </div>

        {/* Language chips */}
        <div className="flex flex-wrap items-center gap-1.5 border-t pt-3" style={{ borderColor: 'var(--border-subtle)' }}>
          <button
            type="button"
            onClick={() => setLangFilter('all')}
            className="rounded-lg px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer"
            style={{
              backgroundColor: langFilter === 'all' ? 'var(--accent-soft)' : 'transparent',
              color: langFilter === 'all' ? 'var(--accent-text)' : 'var(--text-secondary)',
            }}
          >
            Все языки
          </button>
          {downloadedLanguages.map((lang) => (
            <button
              key={lang.id}
              type="button"
              onClick={() => setLangFilter(lang.id)}
              className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer"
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
      </div>

      {/* Content List */}
      {mode === 'tasks' ? (
        filteredTasks.length === 0 ? (
          <div
            className="rounded-2xl border p-10 text-center text-sm"
            style={{
              backgroundColor: 'var(--bg-surface)',
              borderColor: 'var(--border-subtle)',
              color: 'var(--text-secondary)',
            }}
          >
            По выбранному фильтру нерешённых задач нет.
          </div>
        ) : (
          <div className="space-y-4">
            {filteredTasks.map((task) => (
              <TaskCard
                key={task.id}
                task={task}
                language={langMap.get(task.lang_id)}
                savedState={practiceStates.get(`task:${task.id}`)}
                onSaveResult={onSaveTaskResult}
                onOpenDoc={onOpenArticle}
              />
            ))}
          </div>
        )
      ) : filteredQuizzes.length === 0 ? (
        <div
          className="rounded-2xl border p-10 text-center text-sm"
          style={{
            backgroundColor: 'var(--bg-surface)',
            borderColor: 'var(--border-subtle)',
            color: 'var(--text-secondary)',
          }}
        >
          По выбранному фильтру непройденных мини-тестов нет.
        </div>
      ) : (
        <div className="space-y-4">
          {filteredQuizzes.map((q) => (
            <QuizCard
              key={q.id}
              question={q}
              language={langMap.get(q.lang_id)}
              savedState={practiceStates.get(`quiz:${q.id}`)}
              onSaveResult={onSaveQuizResult}
              onOpenDoc={onOpenArticle}
            />
          ))}
        </div>
      )}
    </div>
  );
}
