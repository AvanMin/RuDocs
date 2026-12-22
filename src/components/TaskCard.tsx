import {
  Check,
  CheckCircle2,
  Code2,
  Eye,
  EyeOff,
  Lightbulb,
  Play,
  RotateCcw,
  XCircle,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import type { DocPracticeTask, Language, PracticeProgressState } from '../types/docs';
import { LanguageBadge } from './LanguageBadge';

interface TaskCardProps {
  task: DocPracticeTask;
  language?: Language;
  savedState?: PracticeProgressState;
  onSaveResult: (taskId: string, code: string, isCompleted: boolean) => void;
  onOpenDoc?: (docId: string, langId: string) => void;
}

const DIFFICULTY_META: Record<
  DocPracticeTask['difficulty'],
  { label: string; bg: string; color: string }
> = {
  easy: { label: 'Лёгкая', bg: 'var(--success-soft)', color: 'var(--success)' },
  medium: { label: 'Средняя', bg: 'var(--warning-soft)', color: 'var(--warning)' },
  hard: { label: 'Сложная', bg: 'var(--danger-soft)', color: 'var(--danger)' },
};

function stripCommentsForCheck(code: string, lang: string): string {
  if (lang === 'python' || lang === 'bash') {
    return code.replace(/^\s*#.*$/gm, '');
  }
  if (lang === 'sql') {
    return code.replace(/--.*$/gm, '').replace(/\/\*[\s\S]*?\*\//g, '');
  }
  return code.replace(/\/\/.*$/gm, '').replace(/\/\*[\s\S]*?\*\//g, '');
}

export function TaskCard({
  task,
  language,
  savedState,
  onSaveResult,
  onOpenDoc,
}: TaskCardProps) {
  const [code, setCode] = useState<string>(savedState?.last_answer || task.starter_code);
  const [checkResults, setCheckResults] = useState<Array<{ label: string; passed: boolean }> | null>(
    null
  );
  const [hintsShown, setHintsShown] = useState(0);
  const [showSolution, setShowSolution] = useState(false);

  useEffect(() => {
    setCode(savedState?.last_answer || task.starter_code);
    setCheckResults(null);
    setHintsShown(0);
    setShowSolution(false);
  }, [task.id, task.starter_code, savedState?.last_answer]);

  const diffMeta = DIFFICULTY_META[task.difficulty];
  const allPassed = checkResults !== null && checkResults.every((r) => r.passed);

  function handleCheck() {
    const cleaned = stripCommentsForCheck(code, task.code_lang);
    const results = task.checks.map((chk) => {
      const re = new RegExp(chk.pattern, chk.flags ?? 'm');
      const matched = re.test(cleaned);
      const passed = chk.must_not_match ? !matched : matched;
      return { label: chk.label, passed };
    });

    setCheckResults(results);
    const passedAll = results.every((r) => r.passed);
    onSaveResult(task.id, code, passedAll || Boolean(savedState?.is_completed));
  }

  function handleReset() {
    setCode(task.starter_code);
    setCheckResults(null);
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === 'Tab') {
      e.preventDefault();
      const target = e.currentTarget;
      const start = target.selectionStart;
      const end = target.selectionEnd;
      const next = `${code.slice(0, start)}    ${code.slice(end)}`;
      setCode(next);
      window.requestAnimationFrame(() => {
        target.selectionStart = target.selectionEnd = start + 4;
      });
    }
  }

  return (
    <div
      className="rounded-2xl border p-5 transition-colors"
      style={{
        backgroundColor: 'var(--bg-surface)',
        borderColor: savedState?.is_completed ? 'var(--success)' : 'var(--border-subtle)',
      }}
    >
      {/* Header */}
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          {language && <LanguageBadge language={language} size="sm" />}
          <span
            className="inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[11px] font-semibold"
            style={{
              backgroundColor: 'var(--accent-soft)',
              color: 'var(--accent-text)',
            }}
          >
            <Code2 className="h-3 w-3" />
            Задача
          </span>
          <span
            className="rounded-md px-2 py-0.5 text-[11px] font-semibold"
            style={{ backgroundColor: diffMeta.bg, color: diffMeta.color }}
          >
            {diffMeta.label}
          </span>
          {savedState?.is_completed && (
            <span
              className="inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[11px] font-semibold"
              style={{ backgroundColor: 'var(--success-soft)', color: 'var(--success)' }}
            >
              <CheckCircle2 className="h-3 w-3" />
              Решено
            </span>
          )}
        </div>

        {onOpenDoc && (
          <button
            type="button"
            onClick={() => onOpenDoc(task.doc_id, task.lang_id)}
            className="text-xs font-medium underline underline-offset-2 cursor-pointer"
            style={{ color: 'var(--accent-text)' }}
          >
            Открыть главу
          </button>
        )}
      </div>

      <h3 className="text-base font-bold" style={{ color: 'var(--text-primary)' }}>
        {task.title}
      </h3>
      <p className="mt-1.5 text-xs leading-relaxed sm:text-sm" style={{ color: 'var(--text-secondary)' }}>
        {task.prompt}
      </p>

      {/* Code Editor */}
      <div
        className="mt-4 overflow-hidden rounded-xl border"
        style={{
          backgroundColor: 'var(--bg-code)',
          borderColor: 'var(--border-subtle)',
        }}
      >
        <div
          className="flex items-center justify-between border-b px-3.5 py-2 text-xs"
          style={{
            backgroundColor: 'var(--bg-code-header)',
            borderColor: 'var(--border-subtle)',
          }}
        >
          <span className="font-mono font-semibold uppercase" style={{ color: 'var(--text-muted)' }}>
            {task.code_lang} • Редактор
          </span>
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[11px] font-medium cursor-pointer"
            style={{ color: 'var(--text-secondary)' }}
          >
            <RotateCcw className="h-3 w-3" />
            Сбросить
          </button>
        </div>

        <textarea
          value={code}
          onChange={(e) => setCode(e.target.value)}
          onKeyDown={handleKeyDown}
          spellCheck={false}
          rows={7}
          className="w-full resize-y bg-transparent p-3.5 font-mono text-[13px] leading-relaxed outline-none"
          style={{ color: 'var(--text-primary)' }}
          aria-label={`Редактор кода для задачи ${task.title}`}
        />
      </div>

      {/* Action Buttons */}
      <div className="mt-3.5 flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={handleCheck}
          className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-indigo-500 cursor-pointer"
        >
          <Play className="h-3.5 w-3.5" />
          <span>Проверить решение</span>
        </button>

        {task.hints.length > 0 && (
          <button
            type="button"
            onClick={() => setHintsShown((prev) => Math.min(task.hints.length, prev + 1))}
            disabled={hintsShown >= task.hints.length}
            className="inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-medium disabled:opacity-50 cursor-pointer"
            style={{
              backgroundColor: 'var(--bg-elevated)',
              borderColor: 'var(--border-subtle)',
              color: 'var(--text-secondary)',
            }}
          >
            <Lightbulb className="h-3.5 w-3.5" />
            <span>
              Подсказка ({hintsShown}/{task.hints.length})
            </span>
          </button>
        )}

        <button
          type="button"
          onClick={() => setShowSolution((prev) => !prev)}
          className="inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-medium cursor-pointer"
          style={{
            backgroundColor: 'var(--bg-elevated)',
            borderColor: 'var(--border-subtle)',
            color: 'var(--text-secondary)',
          }}
        >
          {showSolution ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
          <span>{showSolution ? 'Скрыть решение' : 'Эталонное решение'}</span>
        </button>
      </div>

      {/* Hints */}
      {hintsShown > 0 && (
        <div
          className="mt-3 space-y-1.5 rounded-xl border p-3.5 text-xs"
          style={{
            backgroundColor: 'var(--warning-soft)',
            borderColor: 'var(--warning)',
            color: 'var(--text-primary)',
          }}
        >
          {task.hints.slice(0, hintsShown).map((hint, idx) => (
            <div key={idx}>
              <span className="font-semibold">Подсказка {idx + 1}: </span>
              <span>{hint}</span>
            </div>
          ))}
        </div>
      )}

      {/* Check Results */}
      {checkResults && (
        <div
          className="mt-3 rounded-xl border p-4"
          style={{
            backgroundColor: allPassed ? 'var(--success-soft)' : 'var(--bg-elevated)',
            borderColor: allPassed ? 'var(--success)' : 'var(--border-subtle)',
          }}
        >
          <div
            className="mb-2 text-xs font-bold"
            style={{ color: allPassed ? 'var(--success)' : 'var(--text-primary)' }}
          >
            {allPassed
              ? 'Отлично! Все критерии задачи выполнены.'
              : 'Часть критериев пока не выполнена:'}
          </div>
          <ul className="space-y-1.5 text-xs">
            {checkResults.map((res, idx) => (
              <li
                key={idx}
                className="flex items-center gap-2"
                style={{ color: res.passed ? 'var(--success)' : 'var(--danger)' }}
              >
                {res.passed ? (
                  <Check className="h-3.5 w-3.5 shrink-0" />
                ) : (
                  <XCircle className="h-3.5 w-3.5 shrink-0" />
                )}
                <span>{res.label}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Reference Solution */}
      {showSolution && (
        <div
          className="mt-3 rounded-xl border p-4"
          style={{
            backgroundColor: 'var(--bg-code)',
            borderColor: 'var(--border-subtle)',
          }}
        >
          <div className="mb-2 flex items-center justify-between">
            <span className="text-xs font-bold" style={{ color: 'var(--text-primary)' }}>
              Эталонное решение
            </span>
            <button
              type="button"
              onClick={() => setCode(task.solution_code)}
              className="text-xs font-medium underline cursor-pointer"
              style={{ color: 'var(--accent-text)' }}
            >
              Подставить в редактор
            </button>
          </div>
          <pre
            className="overflow-x-auto rounded-lg p-3 text-xs leading-relaxed"
            style={{ backgroundColor: 'var(--bg-surface)', color: 'var(--text-primary)' }}
          >
            <code>{task.solution_code}</code>
          </pre>
          <p className="mt-2.5 text-xs leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
            {task.explanation}
          </p>
        </div>
      )}
    </div>
  );
}
