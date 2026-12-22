import type { Language } from '../types/docs';

interface LanguageBadgeProps {
  language?: Pick<Language, 'id' | 'name' | 'icon' | 'color'>;
  size?: 'sm' | 'md' | 'lg';
}

const LABELS: Record<string, string> = {
  py: 'PY',
  python: 'PY',
  sql: 'SQL',
  kt: 'KT',
  kotlin: 'KT',
  git: 'GIT',
  ts: 'TS',
  typescript: 'TS',
  gradle: 'GR',
};

export function LanguageBadge({ language, size = 'md' }: LanguageBadgeProps) {
  const key = (language?.icon || language?.id || 'doc').toLowerCase();
  const shortText = LABELS[key] ?? key.slice(0, 3).toUpperCase();
  const color = language?.color || '#6366F1';

  const sizeClass =
    size === 'sm'
      ? 'h-5 min-w-6 px-1.5 text-[10px]'
      : size === 'lg'
        ? 'h-10 min-w-10 px-2.5 text-sm'
        : 'h-7 min-w-7 px-2 text-xs';

  return (
    <span
      className={`inline-flex shrink-0 items-center justify-center rounded-md font-mono font-bold tracking-tight text-white shadow-xs ${sizeClass}`}
      style={{ backgroundColor: color }}
      aria-hidden="true"
    >
      {shortText}
    </span>
  );
}
