import { Check, Copy } from 'lucide-react';
import { isValidElement, useState, type ReactNode } from 'react';

function extractText(node: ReactNode): string {
  if (typeof node === 'string' || typeof node === 'number') {
    return String(node);
  }
  if (Array.isArray(node)) {
    return node.map(extractText).join('');
  }
  if (isValidElement<{ children?: ReactNode }>(node)) {
    return extractText(node.props.children);
  }
  return '';
}

interface CodeBlockProps {
  children?: ReactNode;
  className?: string;
}

export function CodeBlock({ children }: CodeBlockProps) {
  const [copied, setCopied] = useState(false);

  let langLabel = 'code';
  if (isValidElement<{ className?: string }>(children)) {
    const match = /language-([\w-]+)/.exec(children.props.className || '');
    if (match?.[1]) {
      langLabel = match[1];
    }
  }

  const rawCode = extractText(children).replace(/\n$/, '');

  async function handleCopy() {
    if (!rawCode) return;
    try {
      await navigator.clipboard.writeText(rawCode);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = rawCode;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    }
  }

  return (
    <div
      className="my-4 overflow-hidden rounded-xl border shadow-sm"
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
        <span
          className="font-mono font-semibold uppercase tracking-wider"
          style={{ color: 'var(--text-muted)' }}
        >
          {langLabel}
        </span>

        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer"
          style={{
            backgroundColor: copied ? 'var(--success-soft)' : 'var(--bg-surface)',
            borderColor: copied ? 'var(--success)' : 'var(--border-subtle)',
            color: copied ? 'var(--success)' : 'var(--text-secondary)',
          }}
          aria-label="Копировать код"
        >
          {copied ? (
            <>
              <Check className="h-3.5 w-3.5" />
              <span>Скопировано</span>
            </>
          ) : (
            <>
              <Copy className="h-3.5 w-3.5" />
              <span>Копировать</span>
            </>
          )}
        </button>
      </div>

      <pre className="m-0 overflow-x-auto p-4 text-[13.5px] leading-relaxed">
        {children}
      </pre>
    </div>
  );
}
