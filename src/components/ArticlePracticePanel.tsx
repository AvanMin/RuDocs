import { CheckCircle2, Code2, HelpCircle, Sparkles } from 'lucide-react';
import { useMemo, useState } from 'react';
import { getQuizzesForDoc, getTasksForDoc } from '../data/practiceData';
import type { Language, PracticeProgressState } from '../types/docs';
import { QuizCard } from './QuizCard';
import { TaskCard } from './TaskCard';

interface ArticlePracticePanelProps {
  docId: string;
  language?: Language;
  isLearned: boolean;
  practiceStates: Map<string, PracticeProgressState>;
  onSaveQuizResult: (questionId: string, selectedIndex: number, isCorrect: boolean) => void;
  onSaveTaskResult: (taskId: string, code: string, isCompleted: boolean) => void;
  onMarkLearned: () => void;
}

export function ArticlePracticePanel({
  docId,
  language,
  isLearned,
  practiceStates,
  onSaveQuizResult,
  onSaveTaskResult,
  onMarkLearned,
}: ArticlePracticePanelProps) {
  const quizzes = useMemo(() => getQuizzesForDoc(docId), [docId]);
  const tasks = useMemo(() => getTasksForDoc(docId), [docId]);

  const [tab, setTab] = useState<'quiz' | 'task'>(quizzes.length > 0 ? 'quiz' : 'task');

  if (quizzes.length === 0 && tasks.length === 0) {
    return null;
  }

  const activeTab = tab === 'quiz' && quizzes.length === 0 ? 'task' : tab === 'task' && tasks.length === 0 ? 'quiz' : tab;

  const allCompleted =
    quizzes.every((q) => practiceStates.get(`quiz:${q.id}`)?.is_completed) &&
    tasks.every((t) => practiceStates.get(`task:${t.id}`)?.is_completed);

  return (
    <section
      className="mt-10 rounded-2xl border p-5 sm:p-6"
      style={{
        backgroundColor: 'var(--bg-sidebar)',
        borderColor: 'var(--border-subtle)',
      }}
      aria-label="Закрепление материала"
    >
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Sparkles className="h-4 w-4" style={{ color: 'var(--accent-text)' }} />
          <h2 className="text-base font-bold" style={{ color: 'var(--text-primary)' }}>
            Закрепить материал
          </h2>
        </div>

        <div className="flex items-center gap-2">
          {quizzes.length > 0 && (
            <button
              type="button"
              onClick={() => setTab('quiz')}
              className="inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer"
              style={{
                backgroundColor: activeTab === 'quiz' ? 'var(--accent-soft)' : 'var(--bg-surface)',
                borderColor: activeTab === 'quiz' ? 'var(--accent)' : 'var(--border-subtle)',
                color: activeTab === 'quiz' ? 'var(--accent-text)' : 'var(--text-secondary)',
              }}
            >
              <HelpCircle className="h-3.5 w-3.5" />
              <span>Мини-тест ({quizzes.length})</span>
            </button>
          )}

          {tasks.length > 0 && (
            <button
              type="button"
              onClick={() => setTab('task')}
              className="inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer"
              style={{
                backgroundColor: activeTab === 'task' ? 'var(--accent-soft)' : 'var(--bg-surface)',
                borderColor: activeTab === 'task' ? 'var(--accent)' : 'var(--border-subtle)',
                color: activeTab === 'task' ? 'var(--accent-text)' : 'var(--text-secondary)',
              }}
            >
              <Code2 className="h-3.5 w-3.5" />
              <span>Задача ({tasks.length})</span>
            </button>
          )}
        </div>
      </div>

      <div className="space-y-4">
        {activeTab === 'quiz' &&
          quizzes.map((q) => (
            <QuizCard
              key={q.id}
              question={q}
              language={language}
              savedState={practiceStates.get(`quiz:${q.id}`)}
              onSaveResult={onSaveQuizResult}
            />
          ))}

        {activeTab === 'task' &&
          tasks.map((t) => (
            <TaskCard
              key={t.id}
              task={t}
              language={language}
              savedState={practiceStates.get(`task:${t.id}`)}
              onSaveResult={onSaveTaskResult}
            />
          ))}
      </div>

      {allCompleted && !isLearned && (
        <div
          className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border px-4 py-3 text-xs"
          style={{
            backgroundColor: 'var(--success-soft)',
            borderColor: 'var(--success)',
            color: 'var(--success)',
          }}
        >
          <span className="font-semibold">
            Вы успешно выполнили практику по этой статье! Отметить главу как изученную?
          </span>
          <button
            type="button"
            onClick={onMarkLearned}
            className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-500 cursor-pointer"
          >
            <CheckCircle2 className="h-3.5 w-3.5" />
            <span>Отметить изученным</span>
          </button>
        </div>
      )}
    </section>
  );
}
