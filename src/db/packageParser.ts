import type { DocArticle, Language, RuDocsPackage } from '../types/docs';

function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-zа-яё0-9]+/gi, '-')
    .replace(/^-+|-+$/g, '');
}

function normalizeLanguage(raw: Partial<Language>, index = 0): Language {
  const name = typeof raw.name === 'string' && raw.name.trim() ? raw.name.trim() : `Пакет ${index + 1}`;
  const id =
    typeof raw.id === 'string' && raw.id.trim()
      ? raw.id.trim().toLowerCase()
      : slugify(name) || `custom-${Date.now()}-${index}`;

  return {
    id,
    name,
    version: typeof raw.version === 'string' && raw.version.trim() ? raw.version.trim() : '1.0',
    icon: typeof raw.icon === 'string' && raw.icon.trim() ? raw.icon.trim() : id.slice(0, 3),
    color: typeof raw.color === 'string' && raw.color.trim() ? raw.color.trim() : '#6366F1',
    description: typeof raw.description === 'string' ? raw.description.trim() : undefined,
    is_downloaded: raw.is_downloaded ?? true,
    is_custom: raw.is_custom,
  };
}

function normalizeDoc(
  raw: Record<string, unknown>,
  fallbackLangId: string,
  index: number
): DocArticle {
  const title =
    typeof raw.title === 'string' && raw.title.trim() ? raw.title.trim() : `Статья ${index + 1}`;
  const langId =
    typeof raw.lang_id === 'string' && raw.lang_id.trim()
      ? raw.lang_id.trim().toLowerCase()
      : fallbackLangId;
  const slug =
    typeof raw.slug === 'string' && raw.slug.trim() ? raw.slug.trim() : slugify(title) || `doc-${index + 1}`;
  const id =
    typeof raw.id === 'string' && raw.id.trim() ? raw.id.trim() : `${langId}-${slug}`;
  const category =
    typeof raw.category === 'string' && raw.category.trim() ? raw.category.trim() : 'Общее';
  const content_md =
    typeof raw.content_md === 'string'
      ? raw.content_md
      : typeof raw.content === 'string'
        ? raw.content
        : '';

  let tags: string[] = [];
  if (Array.isArray(raw.tags)) {
    tags = raw.tags.filter((t): t is string => typeof t === 'string' && t.trim().length > 0).map((t) => t.trim());
  } else if (typeof raw.tags === 'string') {
    tags = raw.tags
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean);
  }

  const sort_order = typeof raw.sort_order === 'number' && Number.isFinite(raw.sort_order) ? raw.sort_order : index + 1;

  if (!content_md.trim()) {
    throw new Error(`Статья «${title}» не содержит текста (content_md).`);
  }

  return {
    id,
    lang_id: langId,
    category,
    title,
    slug,
    content_md,
    tags,
    sort_order,
  };
}

export function parseImportedJsonPackages(rawText: string): RuDocsPackage[] {
  let parsed: unknown;
  try {
    parsed = JSON.parse(rawText);
  } catch {
    throw new Error('Некорректный JSON-файл: проверьте синтаксис скобок и кавычек.');
  }

  if (Array.isArray(parsed)) {
    if (parsed.length === 0) {
      throw new Error('JSON-массив пуст.');
    }
    return parsed.flatMap((item, idx) => parseSingleObject(item, idx));
  }

  return parseSingleObject(parsed, 0);
}

function parseSingleObject(obj: unknown, idx: number): RuDocsPackage[] {
  if (!obj || typeof obj !== 'object') {
    throw new Error('Ожидался JSON-объект пакета документации.');
  }

  const record = obj as Record<string, unknown>;

  // Format A: { language: {...}, docs: [...] }
  if (record.language && typeof record.language === 'object' && Array.isArray(record.docs)) {
    const language = normalizeLanguage(
      { ...(record.language as Partial<Language>), is_downloaded: true, is_custom: true },
      idx
    );
    if (record.docs.length === 0) {
      throw new Error(`В пакете «${language.name}» нет ни одной статьи в массиве docs.`);
    }
    const docs = record.docs.map((d, docIdx) =>
      normalizeDoc((d ?? {}) as Record<string, unknown>, language.id, docIdx)
    );
    return [{ schema_version: 1, language, docs }];
  }

  // Format B (seedDocs-compatible): { languages: [...], docs: [...] }
  if (Array.isArray(record.languages) && Array.isArray(record.docs)) {
    if (record.languages.length === 0) {
      throw new Error('Массив languages пуст.');
    }
    const languages = record.languages.map((lang, lIdx) =>
      normalizeLanguage({ ...(lang as Partial<Language>), is_downloaded: true, is_custom: true }, lIdx)
    );
    const docsByLang = new Map<string, DocArticle[]>();
    for (const lang of languages) {
      docsByLang.set(lang.id, []);
    }
    record.docs.forEach((rawDoc, docIdx) => {
      const docObj = (rawDoc ?? {}) as Record<string, unknown>;
      const fallbackId = languages[0].id;
      const doc = normalizeDoc(docObj, fallbackId, docIdx);
      const bucket = docsByLang.get(doc.lang_id);
      if (bucket) {
        bucket.push(doc);
      } else {
        docsByLang.set(doc.lang_id, [doc]);
      }
    });

    return languages.map((language) => ({
      schema_version: 1,
      language,
      docs: docsByLang.get(language.id) ?? [],
    }));
  }

  throw new Error(
    'Неизвестный формат пакета. Ожидается { "language": {...}, "docs": [...] } или { "languages": [...], "docs": [...] }.'
  );
}
