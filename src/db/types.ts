import type {
  DocArticle,
  DocSearchResult,
  DocUserState,
  Language,
  PracticeProgressState,
  RuDocsPackage,
} from '../types/docs';

export interface DocsStorageBackend {
  readonly backendName: 'sqlite-fts5' | 'indexeddb';
  init(): Promise<void>;
  getLanguages(): Promise<Language[]>;
  getDocsByLanguage(langId: string): Promise<DocArticle[]>;
  getAllDownloadedDocs(): Promise<DocArticle[]>;
  getDocById(docId: string): Promise<DocArticle | undefined>;
  getUserStates(): Promise<Map<string, DocUserState>>;
  setBookmark(docId: string, isBookmarked: boolean): Promise<DocUserState>;
  setLearned(docId: string, isLearned: boolean): Promise<DocUserState>;
  getPracticeStates(): Promise<Map<string, PracticeProgressState>>;
  savePracticeState(state: PracticeProgressState): Promise<PracticeProgressState>;
  installPackage(pkg: RuDocsPackage): Promise<{ insertedCount: number }>;
  removeLanguagePackage(langId: string, deleteLanguageEntry?: boolean): Promise<void>;
  searchDocs(query: string, langFilter?: string | null): Promise<DocSearchResult[]>;
}
