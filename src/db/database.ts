import { IndexedDbBackend } from './indexedDbBackend';
import { SqliteBackend } from './sqliteBackend';
import type { DocsStorageBackend } from './types';

function isTauriRuntime(): boolean {
  return typeof window !== 'undefined' && '__TAURI_INTERNALS__' in window;
}

class RuDocsDatabase {
  private backend: DocsStorageBackend | null = null;
  private initPromise: Promise<DocsStorageBackend> | null = null;

  async getBackend(): Promise<DocsStorageBackend> {
    if (this.backend) return this.backend;
    if (this.initPromise) return this.initPromise;

    this.initPromise = (async () => {
      if (isTauriRuntime()) {
        try {
          const sqlite = new SqliteBackend();
          await sqlite.init();
          this.backend = sqlite;
          return sqlite;
        } catch (err) {
          console.warn('SQLite backend failed, falling back to IndexedDB:', err);
        }
      }

      const idb = new IndexedDbBackend();
      await idb.init();
      this.backend = idb;
      return idb;
    })();

    return this.initPromise;
  }
}

export const ruDocsDb = new RuDocsDatabase();
