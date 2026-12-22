import Database from '@tauri-apps/plugin-sql';
import seedData from '../data/seedDocs.json';
import kotlinFullPackage from '../data/kotlinFullPackage.json';
import { PACKAGE_CATALOG } from '../data/packageCatalog';
import type {
  DocArticle,
  DocSearchResult,
  DocUserState,
  Language,
  PracticeProgressState,
  RuDocsPackage,
  SeedDataFile,
} from '../types/docs';
import { buildFts5Query, buildSearchSnippet, extractCodeText } from './searchUtils';
import { computeSeedSignature } from './seedSignature';
import type { DocsStorageBackend } from './types';

interface LanguageRow {
  id: string;
  name: string;
  version: string;
  icon: string;
  color: string;
  description: string | null;
  is_downloaded: number;
  is_custom: number;
}

interface DocRow {
  id: string;
  lang_id: string;
  category: string;
  title: string;
  slug: string;
  content_md: string;
  tags: string;
  sort_order: number;
}

interface StateRow {
  doc_id: string;
  is_bookmarked: number;
  is_learned: number;
  updated_at: number;
}

function mapLanguageRow(row: LanguageRow): Language {
  return {
    id: row.id,
    name: row.name,
    version: row.version,
    icon: row.icon,
    color: row.color,
    description: row.description ?? undefined,
    is_downloaded: row.is_downloaded === 1,
    is_custom: row.is_custom === 1,
  };
}

function mapDocRow(row: DocRow): DocArticle {
  let tags: string[] = [];
  try {
    const parsed = JSON.parse(row.tags);
    if (Array.isArray(parsed)) tags = parsed.filter((t): t is string => typeof t === 'string');
  } catch {
    tags = [];
  }
  return {
    id: row.id,
    lang_id: row.lang_id,
    category: row.category,
    title: row.title,
    slug: row.slug,
    content_md: row.content_md,
    tags,
    sort_order: row.sort_order ?? 0,
  };
}

export class SqliteBackend implements DocsStorageBackend {
  readonly backendName = 'sqlite-fts5' as const;
  private db: Database | null = null;

  private async getDb(): Promise<Database> {
    if (!this.db) {
      this.db = await Database.load('sqlite:rudocs.db');
    }
    return this.db;
  }

  async init(): Promise<void> {
    const db = await this.getDb();

    await db.execute('PRAGMA foreign_keys = ON');
    await db.execute(`
      CREATE TABLE IF NOT EXISTS languages (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        version TEXT NOT NULL,
        icon TEXT NOT NULL,
        color TEXT NOT NULL,
        description TEXT,
        is_downloaded INTEGER NOT NULL DEFAULT 0,
        is_custom INTEGER NOT NULL DEFAULT 0
      )
    `);
    await db.execute(`
      CREATE TABLE IF NOT EXISTS docs (
        id TEXT PRIMARY KEY,
        lang_id TEXT NOT NULL,
        category TEXT NOT NULL,
        title TEXT NOT NULL,
        slug TEXT NOT NULL,
        content_md TEXT NOT NULL,
        tags TEXT NOT NULL DEFAULT '[]',
        sort_order INTEGER NOT NULL DEFAULT 0,
        FOREIGN KEY (lang_id) REFERENCES languages(id) ON DELETE CASCADE
      )
    `);
    await db.execute('CREATE INDEX IF NOT EXISTS idx_docs_lang_order ON docs(lang_id, sort_order)');
    await db.execute(`
      CREATE TABLE IF NOT EXISTS doc_state (
        doc_id TEXT PRIMARY KEY,
        is_bookmarked INTEGER NOT NULL DEFAULT 0,
        is_learned INTEGER NOT NULL DEFAULT 0,
        updated_at INTEGER NOT NULL
      )
    `);
    await db.execute(`
      CREATE TABLE IF NOT EXISTS practice_state (
        item_id TEXT PRIMARY KEY,
        kind TEXT NOT NULL,
        is_completed INTEGER NOT NULL DEFAULT 0,
        last_answer TEXT,
        updated_at INTEGER NOT NULL
      )
    `);
    await db.execute(`
      CREATE VIRTUAL TABLE IF NOT EXISTS docs_fts USING fts5(
        doc_id UNINDEXED,
        lang_id UNINDEXED,
        title,
        tags,
        content_md,
        tokenize = 'unicode61'
      )
    `);
    await db.execute(`
      CREATE TABLE IF NOT EXISTS meta (
        key TEXT PRIMARY KEY,
        value TEXT NOT NULL
      )
    `);

    const seededRows = await db.select<Array<{ value: string }>>('SELECT value FROM meta WHERE key = $1', [
      'seed_version',
    ]);
    const countRows = await db.select<Array<{ cnt: number }>>('SELECT COUNT(*) AS cnt FROM languages');
    const langCount = countRows[0]?.cnt ?? 0;
    const typedKotlin = kotlinFullPackage as RuDocsPackage;

    const currentSeedVersion = computeSeedSignature();
    if (seededRows.length === 0 || langCount === 0) {
      const typedSeed = seedData as SeedDataFile;

      for (const lang of typedSeed.languages) {
        const targetLang = lang.id === 'kotlin' ? typedKotlin.language : lang;
        await db.execute(
          `INSERT OR REPLACE INTO languages (id, name, version, icon, color, description, is_downloaded, is_custom)
           VALUES ($1, $2, $3, $4, $5, $6, 1, 0)`,
          [
            targetLang.id,
            targetLang.name,
            targetLang.version,
            targetLang.icon,
            targetLang.color,
            targetLang.description ?? null,
          ]
        );
      }

      for (const pkg of PACKAGE_CATALOG) {
        const exists = typedSeed.languages.some((l) => l.id === pkg.language.id);
        if (!exists) {
          await db.execute(
            `INSERT OR IGNORE INTO languages (id, name, version, icon, color, description, is_downloaded, is_custom)
             VALUES ($1, $2, $3, $4, $5, $6, 0, 0)`,
            [
              pkg.language.id,
              pkg.language.name,
              pkg.language.version,
              pkg.language.icon,
              pkg.language.color,
              pkg.language.description ?? null,
            ]
          );
        }
      }

      for (const doc of typedSeed.docs) {
        if (doc.lang_id === 'kotlin') continue;
        const tagsJson = JSON.stringify(doc.tags);
        await db.execute(
          `INSERT OR REPLACE INTO docs (id, lang_id, category, title, slug, content_md, tags, sort_order)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
          [doc.id, doc.lang_id, doc.category, doc.title, doc.slug, doc.content_md, tagsJson, doc.sort_order]
        );
        await db.execute('DELETE FROM docs_fts WHERE doc_id = $1', [doc.id]);
        await db.execute(
          'INSERT INTO docs_fts (doc_id, lang_id, title, tags, content_md) VALUES ($1, $2, $3, $4, $5)',
          [doc.id, doc.lang_id, doc.title, doc.tags.join(' '), doc.content_md]
        );
      }

      await this.installPackage({ ...typedKotlin, language: { ...typedKotlin.language, is_downloaded: true } });
      await db.execute('INSERT OR REPLACE INTO meta (key, value) VALUES ($1, $2)', [
        'seed_version',
        currentSeedVersion,
      ]);
    } else if (seededRows[0]?.value !== currentSeedVersion) {
      const typedSeed = seedData as SeedDataFile;
      for (const lang of typedSeed.languages) {
        if (lang.id === 'kotlin') {
          await this.installPackage({ ...typedKotlin, language: { ...typedKotlin.language, is_downloaded: true } });
        } else {
          await this.installPackage({
            schema_version: 1,
            language: { ...lang, is_downloaded: true },
            docs: typedSeed.docs.filter((d) => d.lang_id === lang.id),
          });
        }
      }
      await db.execute('INSERT OR REPLACE INTO meta (key, value) VALUES ($1, $2)', [
        'seed_version',
        currentSeedVersion,
      ]);
    }
  }

  async getLanguages(): Promise<Language[]> {
    const db = await this.getDb();
    const rows = await db.select<LanguageRow[]>(
      'SELECT id, name, version, icon, color, description, is_downloaded, is_custom FROM languages ORDER BY is_downloaded DESC, name ASC'
    );
    return rows.map(mapLanguageRow);
  }

  async getDocsByLanguage(langId: string): Promise<DocArticle[]> {
    const db = await this.getDb();
    const rows = await db.select<DocRow[]>(
      'SELECT id, lang_id, category, title, slug, content_md, tags, sort_order FROM docs WHERE lang_id = $1 ORDER BY sort_order ASC, title ASC',
      [langId]
    );
    return rows.map(mapDocRow);
  }

  async getAllDownloadedDocs(): Promise<DocArticle[]> {
    const db = await this.getDb();
    const rows = await db.select<DocRow[]>(
      `SELECT d.id, d.lang_id, d.category, d.title, d.slug, d.content_md, d.tags, d.sort_order
       FROM docs d
       INNER JOIN languages l ON l.id = d.lang_id
       WHERE l.is_downloaded = 1
       ORDER BY d.sort_order ASC, d.title ASC`
    );
    return rows.map(mapDocRow);
  }

  async getDocById(docId: string): Promise<DocArticle | undefined> {
    const db = await this.getDb();
    const rows = await db.select<DocRow[]>(
      'SELECT id, lang_id, category, title, slug, content_md, tags, sort_order FROM docs WHERE id = $1 LIMIT 1',
      [docId]
    );
    return rows[0] ? mapDocRow(rows[0]) : undefined;
  }

  async getUserStates(): Promise<Map<string, DocUserState>> {
    const db = await this.getDb();
    const rows = await db.select<StateRow[]>(
      'SELECT doc_id, is_bookmarked, is_learned, updated_at FROM doc_state'
    );
    return new Map(
      rows.map((r) => [
        r.doc_id,
        {
          doc_id: r.doc_id,
          is_bookmarked: r.is_bookmarked === 1,
          is_learned: r.is_learned === 1,
          updated_at: r.updated_at,
        },
      ])
    );
  }

  private async upsertState(
    docId: string,
    patch: Partial<Pick<DocUserState, 'is_bookmarked' | 'is_learned'>>
  ): Promise<DocUserState> {
    const db = await this.getDb();
    const existingRows = await db.select<StateRow[]>(
      'SELECT doc_id, is_bookmarked, is_learned, updated_at FROM doc_state WHERE doc_id = $1',
      [docId]
    );
    const prev = existingRows[0];
    const next: DocUserState = {
      doc_id: docId,
      is_bookmarked: patch.is_bookmarked ?? (prev ? prev.is_bookmarked === 1 : false),
      is_learned: patch.is_learned ?? (prev ? prev.is_learned === 1 : false),
      updated_at: Date.now(),
    };
    await db.execute(
      `INSERT OR REPLACE INTO doc_state (doc_id, is_bookmarked, is_learned, updated_at)
       VALUES ($1, $2, $3, $4)`,
      [next.doc_id, next.is_bookmarked ? 1 : 0, next.is_learned ? 1 : 0, next.updated_at]
    );
    return next;
  }

  async setBookmark(docId: string, isBookmarked: boolean): Promise<DocUserState> {
    return this.upsertState(docId, { is_bookmarked: isBookmarked });
  }

  async setLearned(docId: string, isLearned: boolean): Promise<DocUserState> {
    return this.upsertState(docId, { is_learned: isLearned });
  }

  async getPracticeStates(): Promise<Map<string, PracticeProgressState>> {
    const db = await this.getDb();
    const rows = await db.select<
      Array<{
        item_id: string;
        kind: 'quiz' | 'task';
        is_completed: number;
        last_answer: string | null;
        updated_at: number;
      }>
    >('SELECT item_id, kind, is_completed, last_answer, updated_at FROM practice_state');

    return new Map(
      rows.map((r) => [
        r.item_id,
        {
          item_id: r.item_id,
          kind: r.kind,
          is_completed: r.is_completed === 1,
          last_answer: r.last_answer ?? undefined,
          updated_at: r.updated_at,
        },
      ])
    );
  }

  async savePracticeState(state: PracticeProgressState): Promise<PracticeProgressState> {
    const db = await this.getDb();
    await db.execute(
      `INSERT OR REPLACE INTO practice_state (item_id, kind, is_completed, last_answer, updated_at)
       VALUES ($1, $2, $3, $4, $5)`,
      [state.item_id, state.kind, state.is_completed ? 1 : 0, state.last_answer ?? null, state.updated_at]
    );
    return state;
  }

  async installPackage(pkg: RuDocsPackage): Promise<{ insertedCount: number }> {
    const db = await this.getDb();
    const lang = pkg.language;

    await db.execute(
      `INSERT OR REPLACE INTO languages (id, name, version, icon, color, description, is_downloaded, is_custom)
       VALUES ($1, $2, $3, $4, $5, $6, 1, $7)`,
      [
        lang.id,
        lang.name,
        lang.version,
        lang.icon,
        lang.color,
        lang.description ?? null,
        lang.is_custom ? 1 : 0,
      ]
    );

    await db.execute('DELETE FROM docs_fts WHERE lang_id = $1', [lang.id]);
    await db.execute('DELETE FROM docs WHERE lang_id = $1', [lang.id]);

    let insertedCount = 0;
    for (let i = 0; i < pkg.docs.length; i += 1) {
      const raw = pkg.docs[i];
      const doc: DocArticle = {
        id: raw.id,
        lang_id: raw.lang_id || lang.id,
        category: raw.category,
        title: raw.title,
        slug: raw.slug,
        content_md: raw.content_md,
        tags: raw.tags ?? [],
        sort_order: raw.sort_order ?? i + 1,
      };
      await db.execute(
        `INSERT OR REPLACE INTO docs (id, lang_id, category, title, slug, content_md, tags, sort_order)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
        [
          doc.id,
          doc.lang_id,
          doc.category,
          doc.title,
          doc.slug,
          doc.content_md,
          JSON.stringify(doc.tags),
          doc.sort_order,
        ]
      );
      await db.execute(
        'INSERT INTO docs_fts (doc_id, lang_id, title, tags, content_md) VALUES ($1, $2, $3, $4, $5)',
        [doc.id, doc.lang_id, doc.title, doc.tags.join(' '), doc.content_md]
      );
      insertedCount += 1;
    }

    return { insertedCount };
  }

  async removeLanguagePackage(langId: string, deleteLanguageEntry = false): Promise<void> {
    const db = await this.getDb();
    await db.execute('DELETE FROM docs_fts WHERE lang_id = $1', [langId]);
    await db.execute('DELETE FROM docs WHERE lang_id = $1', [langId]);

    const rows = await db.select<LanguageRow[]>(
      'SELECT id, name, version, icon, color, description, is_downloaded, is_custom FROM languages WHERE id = $1',
      [langId]
    );
    const existing = rows[0];
    if (deleteLanguageEntry || existing?.is_custom === 1) {
      await db.execute('DELETE FROM languages WHERE id = $1', [langId]);
    } else if (existing) {
      await db.execute('UPDATE languages SET is_downloaded = 0 WHERE id = $1', [langId]);
    }
  }

  async searchDocs(query: string, langFilter?: string | null): Promise<DocSearchResult[]> {
    const db = await this.getDb();
    const trimmed = query.trim();
    if (!trimmed) return [];

    const langs = await this.getLanguages();
    const langMap = new Map(langs.map((l) => [l.id, l]));
    const ftsQuery = buildFts5Query(trimmed);

    let rows: Array<DocRow & { rank?: number }> = [];

    if (ftsQuery) {
      const sql = langFilter
        ? `SELECT d.id, d.lang_id, d.category, d.title, d.slug, d.content_md, d.tags, d.sort_order,
                  bm25(docs_fts, 0.0, 0.0, 10.0, 6.0, 1.0) AS rank
           FROM docs_fts
           INNER JOIN docs d ON d.id = docs_fts.doc_id
           INNER JOIN languages l ON l.id = d.lang_id
           WHERE docs_fts MATCH $1 AND l.is_downloaded = 1 AND d.lang_id = $2
           ORDER BY rank ASC
           LIMIT 40`
        : `SELECT d.id, d.lang_id, d.category, d.title, d.slug, d.content_md, d.tags, d.sort_order,
                  bm25(docs_fts, 0.0, 0.0, 10.0, 6.0, 1.0) AS rank
           FROM docs_fts
           INNER JOIN docs d ON d.id = docs_fts.doc_id
           INNER JOIN languages l ON l.id = d.lang_id
           WHERE docs_fts MATCH $1 AND l.is_downloaded = 1
           ORDER BY rank ASC
           LIMIT 40`;

      rows = langFilter
        ? await db.select<Array<DocRow & { rank?: number }>>(sql, [ftsQuery, langFilter])
        : await db.select<Array<DocRow & { rank?: number }>>(sql, [ftsQuery]);
    }

    // Fallback LIKE для символов синтаксиса (например, "?.","*args","->"), которые пропускает токенизатор FTS5
    if (rows.length === 0) {
      const likeTerm = `%${trimmed}%`;
      const likeSql = langFilter
        ? `SELECT d.id, d.lang_id, d.category, d.title, d.slug, d.content_md, d.tags, d.sort_order
           FROM docs d
           INNER JOIN languages l ON l.id = d.lang_id
           WHERE l.is_downloaded = 1 AND d.lang_id = $2
             AND (d.title LIKE $1 OR d.tags LIKE $1 OR d.content_md LIKE $1)
           ORDER BY d.sort_order ASC
           LIMIT 40`
        : `SELECT d.id, d.lang_id, d.category, d.title, d.slug, d.content_md, d.tags, d.sort_order
           FROM docs d
           INNER JOIN languages l ON l.id = d.lang_id
           WHERE l.is_downloaded = 1
             AND (d.title LIKE $1 OR d.tags LIKE $1 OR d.content_md LIKE $1)
           ORDER BY d.sort_order ASC
           LIMIT 40`;
      rows = langFilter
        ? await db.select<DocRow[]>(likeSql, [likeTerm, langFilter])
        : await db.select<DocRow[]>(likeSql, [likeTerm]);
    }

    const qLower = trimmed.toLowerCase();
    return rows.map((row, idx) => {
      const doc = mapDocRow(row);
      let matchSource: DocSearchResult['matchSource'] = 'content';
      if (doc.title.toLowerCase().includes(qLower)) {
        matchSource = 'title';
      } else if (doc.tags.some((t) => t.toLowerCase().includes(qLower))) {
        matchSource = 'tags';
      } else if (extractCodeText(doc.content_md).toLowerCase().includes(qLower)) {
        matchSource = 'code';
      }

      return {
        doc,
        language: langMap.get(doc.lang_id),
        snippet: buildSearchSnippet(doc.content_md, trimmed),
        matchSource,
        score: typeof row.rank === 'number' ? -row.rank : 100 - idx,
      };
    });
  }
}
