import { openDB, type DBSchema, type IDBPDatabase } from 'idb';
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
import { searchDocsInMemory } from './searchUtils';
import { computeSeedSignature } from './seedSignature';
import type { DocsStorageBackend } from './types';

interface RuDocsIdbSchema extends DBSchema {
  languages: {
    key: string;
    value: Language;
  };
  docs: {
    key: string;
    value: DocArticle;
    indexes: { 'by-lang': string };
  };
  doc_state: {
    key: string;
    value: DocUserState;
  };
  practice_state: {
    key: string;
    value: PracticeProgressState;
  };
  meta: {
    key: string;
    value: { key: string; value: string };
  };
}

const DB_NAME = 'rudocs-offline-db';
const DB_VERSION = 3;
const SEED_VERSION_KEY = 'seed_version';
const CURRENT_SEED_VERSION = computeSeedSignature();
const REQUIRED_STORES = ['languages', 'docs', 'doc_state', 'practice_state', 'meta'] as const;

function ensureStores(database: IDBPDatabase<RuDocsIdbSchema>) {
  if (!database.objectStoreNames.contains('languages')) {
    database.createObjectStore('languages', { keyPath: 'id' });
  }
  if (!database.objectStoreNames.contains('docs')) {
    const docsStore = database.createObjectStore('docs', { keyPath: 'id' });
    docsStore.createIndex('by-lang', 'lang_id');
  }
  if (!database.objectStoreNames.contains('doc_state')) {
    database.createObjectStore('doc_state', { keyPath: 'doc_id' });
  }
  if (!database.objectStoreNames.contains('practice_state')) {
    database.createObjectStore('practice_state', { keyPath: 'item_id' });
  }
  if (!database.objectStoreNames.contains('meta')) {
    database.createObjectStore('meta', { keyPath: 'key' });
  }
}

export class IndexedDbBackend implements DocsStorageBackend {
  readonly backendName = 'indexeddb' as const;
  private db: IDBPDatabase<RuDocsIdbSchema> | null = null;

  private async openAtVersion(version: number): Promise<IDBPDatabase<RuDocsIdbSchema>> {
    const opened = await openDB<RuDocsIdbSchema>(DB_NAME, version, {
      upgrade(database) {
        ensureStores(database);
      },
      blocking: () => {
        this.db?.close();
        this.db = null;
      },
      terminated: () => {
        this.db = null;
      },
    });
    return opened;
  }

  private async getDb(): Promise<IDBPDatabase<RuDocsIdbSchema>> {
    if (this.db) return this.db;
    let opened = await this.openAtVersion(DB_VERSION);

    const hasAllStores = REQUIRED_STORES.every((name) => opened.objectStoreNames.contains(name));
    if (!hasAllStores) {
      const nextVersion = opened.version + 1;
      opened.close();
      opened = await this.openAtVersion(nextVersion);
    }

    this.db = opened;
    return this.db;
  }

  async init(): Promise<void> {
    const db = await this.getDb();
    const seeded = await db.get('meta', SEED_VERSION_KEY);
    const existingLangs = await db.count('languages');
    const typedKotlin = kotlinFullPackage as RuDocsPackage;

    if (!seeded || existingLangs === 0) {
      const typedSeed = seedData as SeedDataFile;
      const tx = db.transaction(['languages', 'docs', 'meta'], 'readwrite');
      const langStore = tx.objectStore('languages');
      const docStore = tx.objectStore('docs');

      for (const lang of typedSeed.languages) {
        if (lang.id === 'kotlin') {
          await langStore.put({ ...typedKotlin.language, is_downloaded: true });
        } else {
          await langStore.put({ ...lang, is_downloaded: true });
        }
      }
      for (const pkg of PACKAGE_CATALOG) {
        const exists = typedSeed.languages.some((l) => l.id === pkg.language.id);
        if (!exists) {
          await langStore.put({ ...pkg.language, is_downloaded: false });
        }
      }
      for (const doc of typedSeed.docs) {
        if (doc.lang_id !== 'kotlin') {
          await docStore.put(doc);
        }
      }
      for (let i = 0; i < typedKotlin.docs.length; i += 1) {
        const raw = typedKotlin.docs[i];
        await docStore.put({
          id: raw.id,
          lang_id: raw.lang_id || 'kotlin',
          category: raw.category,
          title: raw.title,
          slug: raw.slug,
          content_md: raw.content_md,
          tags: raw.tags ?? [],
          sort_order: raw.sort_order ?? i + 1,
        });
      }
      await tx.objectStore('meta').put({ key: SEED_VERSION_KEY, value: CURRENT_SEED_VERSION });
      await tx.done;
    } else if (seeded.value !== CURRENT_SEED_VERSION) {
      // Обновление до актуальных пакетов (Python, SQL, Git, Kotlin) без потери закладок и прогресса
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
      await db.put('meta', { key: SEED_VERSION_KEY, value: CURRENT_SEED_VERSION });
    }
  }

  async getLanguages(): Promise<Language[]> {
    const db = await this.getDb();
    const langs = await db.getAll('languages');
    return langs.sort((a, b) => Number(b.is_downloaded) - Number(a.is_downloaded) || a.name.localeCompare(b.name, 'ru'));
  }

  async getDocsByLanguage(langId: string): Promise<DocArticle[]> {
    const db = await this.getDb();
    const docs = await db.getAllFromIndex('docs', 'by-lang', langId);
    return docs.sort((a, b) => a.sort_order - b.sort_order || a.title.localeCompare(b.title, 'ru'));
  }

  async getAllDownloadedDocs(): Promise<DocArticle[]> {
    const db = await this.getDb();
    const [langs, docs] = await Promise.all([db.getAll('languages'), db.getAll('docs')]);
    const downloadedIds = new Set(langs.filter((l) => l.is_downloaded).map((l) => l.id));
    return docs
      .filter((d) => downloadedIds.has(d.lang_id))
      .sort((a, b) => a.sort_order - b.sort_order || a.title.localeCompare(b.title, 'ru'));
  }

  async getDocById(docId: string): Promise<DocArticle | undefined> {
    const db = await this.getDb();
    return db.get('docs', docId);
  }

  async getUserStates(): Promise<Map<string, DocUserState>> {
    const db = await this.getDb();
    const states = await db.getAll('doc_state');
    return new Map(states.map((s) => [s.doc_id, s]));
  }

  private async upsertState(
    docId: string,
    patch: Partial<Pick<DocUserState, 'is_bookmarked' | 'is_learned'>>
  ): Promise<DocUserState> {
    const db = await this.getDb();
    const existing = await db.get('doc_state', docId);
    const next: DocUserState = {
      doc_id: docId,
      is_bookmarked: patch.is_bookmarked ?? existing?.is_bookmarked ?? false,
      is_learned: patch.is_learned ?? existing?.is_learned ?? false,
      updated_at: Date.now(),
    };
    await db.put('doc_state', next);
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
    const rows = await db.getAll('practice_state');
    return new Map(rows.map((r) => [r.item_id, r]));
  }

  async savePracticeState(state: PracticeProgressState): Promise<PracticeProgressState> {
    const db = await this.getDb();
    await db.put('practice_state', state);
    return state;
  }

  async installPackage(pkg: RuDocsPackage): Promise<{ insertedCount: number }> {
    const db = await this.getDb();
    const lang: Language = {
      ...pkg.language,
      is_downloaded: true,
    };

    const existingDocs = await db.getAllFromIndex('docs', 'by-lang', lang.id);
    const tx = db.transaction(['languages', 'docs'], 'readwrite');
    await tx.objectStore('languages').put(lang);

    const docStore = tx.objectStore('docs');
    for (const oldDoc of existingDocs) {
      await docStore.delete(oldDoc.id);
    }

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
      await docStore.put(doc);
      insertedCount += 1;
    }

    await tx.done;
    return { insertedCount };
  }

  async removeLanguagePackage(langId: string, deleteLanguageEntry = false): Promise<void> {
    const db = await this.getDb();
    const existingDocs = await db.getAllFromIndex('docs', 'by-lang', langId);
    const existingLang = await db.get('languages', langId);

    const tx = db.transaction(['languages', 'docs'], 'readwrite');
    const docStore = tx.objectStore('docs');
    for (const doc of existingDocs) {
      await docStore.delete(doc.id);
    }

    if (deleteLanguageEntry || existingLang?.is_custom) {
      await tx.objectStore('languages').delete(langId);
    } else if (existingLang) {
      await tx.objectStore('languages').put({ ...existingLang, is_downloaded: false });
    }

    await tx.done;
  }

  async searchDocs(query: string, langFilter?: string | null): Promise<DocSearchResult[]> {
    const db = await this.getDb();
    const [langs, docs] = await Promise.all([db.getAll('languages'), db.getAll('docs')]);
    const langMap = new Map(langs.map((l) => [l.id, l]));
    const filteredDocs = langFilter ? docs.filter((d) => d.lang_id === langFilter) : docs;
    return searchDocsInMemory(filteredDocs, langMap, query);
  }
}
