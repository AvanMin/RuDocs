import type { DocArticle, DocSearchResult, Language } from '../types/docs';

const CODE_BLOCK_RE = /```[\w-]*\n([\s\S]*?)```/g;

export function extractCodeText(markdown: string): string {
  const blocks: string[] = [];
  let match: RegExpExecArray | null;
  const re = new RegExp(CODE_BLOCK_RE.source, 'g');
  while ((match = re.exec(markdown)) !== null) {
    blocks.push(match[1]);
  }
  return blocks.join('\n');
}

export function stripMarkdownFormatting(text: string): string {
  return text
    .replace(/```[\w-]*\n?/g, ' ')
    .replace(/```/g, ' ')
    .replace(/`([^`]+)`/g, '$1')
    .replace(/^#{1,6}\s+/gm, '')
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/\*([^*]+)\*/g, '$1')
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/^>\s?/gm, '')
    .replace(/\s+/g, ' ')
    .trim();
}

export function buildSearchSnippet(contentMd: string, query: string, maxLen = 140): string {
  const clean = stripMarkdownFormatting(contentMd);
  if (!clean) return '';

  const terms = query
    .toLowerCase()
    .split(/\s+/)
    .map((t) => t.trim())
    .filter(Boolean);

  const lower = clean.toLowerCase();
  let hitIndex = -1;

  for (const term of terms) {
    const idx = lower.indexOf(term);
    if (idx !== -1 && (hitIndex === -1 || idx < hitIndex)) {
      hitIndex = idx;
    }
  }

  if (hitIndex === -1) {
    return clean.length > maxLen ? `${clean.slice(0, maxLen).trimEnd()}…` : clean;
  }

  const start = Math.max(0, hitIndex - 42);
  const end = Math.min(clean.length, start + maxLen);
  const prefix = start > 0 ? '…' : '';
  const suffix = end < clean.length ? '…' : '';

  return `${prefix}${clean.slice(start, end).trim()}${suffix}`;
}

export function buildFts5Query(rawQuery: string): string {
  // Оставляем буквы (кириллица/латиница), цифры и подчёркивания, преобразуя в prefix-поиск
  const tokens = rawQuery
    .trim()
    .split(/\s+/)
    .map((token) => token.replace(/[^\p{L}\p{N}_]/gu, ''))
    .filter((token) => token.length > 0);

  if (tokens.length === 0) return '';
  return tokens.map((token) => `"${token}"*`).join(' AND ');
}

export function searchDocsInMemory(
  docs: DocArticle[],
  languagesMap: Map<string, Language>,
  rawQuery: string,
  limit = 40
): DocSearchResult[] {
  const trimmed = rawQuery.trim().toLowerCase();
  if (!trimmed) return [];

  const terms = trimmed.split(/\s+/).filter(Boolean);
  const results: DocSearchResult[] = [];

  for (const doc of docs) {
    const lang = languagesMap.get(doc.lang_id);
    if (lang && !lang.is_downloaded) continue;

    const titleLower = doc.title.toLowerCase();
    const categoryLower = doc.category.toLowerCase();
    const tagsLower = doc.tags.map((t) => t.toLowerCase());
    const codeLower = extractCodeText(doc.content_md).toLowerCase();
    const contentLower = doc.content_md.toLowerCase();

    const matchesAllTerms = terms.every(
      (term) =>
        titleLower.includes(term) ||
        categoryLower.includes(term) ||
        tagsLower.some((t) => t.includes(term)) ||
        contentLower.includes(term)
    );

    if (!matchesAllTerms) continue;

    let score = 0;
    let matchSource: DocSearchResult['matchSource'] = 'content';

    if (titleLower.includes(trimmed)) {
      score += 120;
      matchSource = 'title';
    } else if (terms.some((t) => titleLower.includes(t))) {
      score += 75;
      matchSource = 'title';
    }

    if (tagsLower.some((t) => terms.some((term) => t.includes(term)))) {
      score += 55;
      if (matchSource === 'content') matchSource = 'tags';
    }

    if (terms.some((t) => codeLower.includes(t))) {
      score += 35;
      if (matchSource === 'content') matchSource = 'code';
    }

    if (categoryLower.includes(trimmed)) {
      score += 20;
    }

    score += 10;

    results.push({
      doc,
      language: lang,
      snippet: buildSearchSnippet(doc.content_md, trimmed),
      matchSource,
      score,
    });
  }

  return results
    .sort((a, b) => b.score - a.score || a.doc.sort_order - b.doc.sort_order)
    .slice(0, limit);
}
