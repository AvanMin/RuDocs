import { CheckCircle2, HelpCircle, RotateCcw, XCircle } from 'lucide-react';
import { useEffect, useState } from 'react';
import type { DocQuizQuestion, Language, PracticeProgressState } from '../types/docs';
import { LanguageBadge } from './LanguageBadge';

interface QuizCardProps {
  question: DocQuizQuestion;
  language?: Language;
  savedState?: PracticeProgressState;
  onSaveResult: (questionId: string, selectedIndex: number, isCorrect: boolean) => void;
  onOpenDoc?: (docId: string, langId: string) => void;
}

export function QuizCard({
  question,
  language,
  savedState,
  onSaveResult,
  onOpenDoc,
}: QuizCardProps) {
  const initialSelected =
    savedState?.last_answer !== undefined && savedState.last_answer !== ''
      ? Number(savedState.last_answer)
      : null;

  const [selectedIndex, setSelectedIndex] = useState<number | null>(
    Number.isFinite(initialSelected) ? initialSelected : null
  );

  useEffect(() => {
    const parsed =
      savedState?.last_answer !== undefined && savedState.last_answer !== ''
        ? Number(savedState.last_answer)
        : null;
    setSelectedIndex(Number.isFinite(parsed) ? parsed : null);
  }, [question.id, savedState?.last_answer]);

  const isAnswered = selectedIndex !== null;
  const isCorrect = selectedIndex === question.correct_index;

  function handleSelect(idx: number) {
    if (isAnswered) return;
    setSelectedIndex(idx);
    onSaveResult(question.id, idx, idx === question.correct_index);
  }

  function handleReset() {
    setSelectedIndex(null);
  }

  return (
    <div
      className="rounded-2xl border p-5 transition-colors"
      style={{
        backgroundColor: 'var(--bg-surface)',
        borderColor: isAnswered
          ? isCorrect
            ? 'var(--success)'
            : 'var(--danger)'
          : 'var(--border-subtle)',
      }}
    >
      {/* Header */}
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          {language && <LanguageBadge language={language} size="sm" />}
          <span
            className="inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[11px] font-semibold"
            style={{
              backgroundColor: 'var(--accent-soft)',
              color: 'var(--accent-text)',
            }}
          >
            <HelpCircle className="h-3 w-3" />
            Мини-тест
          </span>
          {savedState?.is_completed && (
            <span
              className="inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[11px] font-semibold"
              style={{
                backgroundColor: 'var(--success-soft)',
                color: 'var(--success)',
              }}
            >
              <CheckCircle2 className="h-3 w-3" />
              Пройден
            </span>
          )}
        </div>

        <div className="flex items-center gap-2">
          {onOpenDoc && (
            <button
              type="button"
              onClick={() => onOpenDoc(question.doc_id, question.lang_id)}
              className="text-xs font-medium underline underline-offset-2 cursor-pointer"
              style={{ color: 'var(--accent-text)' }}
            >
              Открыть теорию
            </button>
          )}
          {isAnswered && (
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-1 rounded-lg border px-2 py-1 text-[11px] font-medium cursor-pointer"
              style={{
                backgroundColor: 'var(--bg-elevated)',
                borderColor: 'var(--border-subtle)',
                color: 'var(--text-secondary)',
              }}
            >
              <RotateCcw className="h-3 w-3" />
              Заново
            </button>
          )}
        </div>
      </div>

      {/* Question */}
      <h3 className="text-sm font-semibold leading-snug sm:text-base" style={{ color: 'var(--text-primary)' }}>
        {question.question}
      </h3>

      {question.code_snippet && (
        <pre
          className="mt-3 overflow-x-auto rounded-xl border p-3.5 text-xs leading-relaxed"
          style={{
            backgroundColor: 'var(--bg-code)',
            borderColor: 'var(--border-subtle)',
            color: 'var(--text-primary)',
          }}
        >
          <code>{question.code_snippet}</code>
        </pre>
      )}

      {/* Options */}
      <div className="mt-4 space-y-2">
        {question.options.map((opt, idx) => {
          const isThisSelected = selectedIndex === idx;
          const isThisCorrect = idx === question.correct_index;

          let bg = 'var(--bg-elevated)';
          let border = 'var(--border-subtle)';
          let textColor = 'var(--text-primary)';

          if (isAnswered) {
            if (isThisCorrect) {
              bg = 'var(--success-soft)';
              border = 'var(--success)';
              textColor = 'var(--success)';
            } else if (isThisSelected) {
              bg = 'var(--danger-soft)';
              border = 'var(--danger)';
              textColor = 'var(--danger)';
            }
          }

          return (
            <button
              key={idx}
              type="button"
              disabled={isAnswered}
              onClick={() => handleSelect(idx)}
              className="flex w-full items-center justify-between gap-3 rounded-xl border px-3.5 py-2.5 text-left text-xs sm:text-sm transition-all cursor-pointer disabled:cursor-default"
              style={{
                backgroundColor: bg,
                borderColor: border,
                color: textColor,
              }}
            >
              <span className="flex items-start gap-2.5">
                <span
                  className="mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-md border text-[11px] font-bold"
                  style={{ borderColor: 'currentColor' }}
                >
                  {String.fromCharCode(65 + idx)}
                </span>
                <span className="leading-snug">{opt}</span>
              </span>

              {isAnswered && isThisCorrect && <CheckCircle2 className="h-4 w-4 shrink-0" />}
              {isAnswered && isThisSelected && !isThisCorrect && (
                <XCircle className="h-4 w-4 shrink-0" />
              )}
            </button>
          );
        })}
      </div>

      {/* Explanation */}
      {isAnswered && (
        <div
          className="mt-4 rounded-xl border px-4 py-3 text-xs leading-relaxed sm:text-sm"
          style={{
            backgroundColor: isCorrect ? 'var(--success-soft)' : 'var(--bg-elevated)',
            borderColor: isCorrect ? 'var(--success)' : 'var(--border-subtle)',
            color: 'var(--text-primary)',
          }}
        >
          <span className="font-semibold">
            {isCorrect ? 'Верно! ' : 'Не совсем так. '}
          </span>
          <span style={{ color: 'var(--text-secondary)' }}>{question.explanation}</span>
        </div>
      )}
    </div>
  );
}
