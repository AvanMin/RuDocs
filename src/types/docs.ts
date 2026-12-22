export interface Language {
  id: string;
  name: string;
  version: string;
  icon: string;
  color: string;
  description?: string;
  is_downloaded: boolean;
  is_custom?: boolean;
}

export interface DocArticle {
  id: string;
  lang_id: string;
  category: string;
  title: string;
  slug: string;
  content_md: string;
  tags: string[];
  sort_order: number;
}

export interface DocUserState {
  doc_id: string;
  is_bookmarked: boolean;
  is_learned: boolean;
  updated_at: number;
}

export interface DocQuizQuestion {
  id: string;
  doc_id: string;
  lang_id: string;
  question: string;
  code_snippet?: string;
  code_lang?: string;
  options: string[];
  correct_index: number;
  explanation: string;
}

export interface TaskPatternCheck {
  label: string;
  pattern: string;
  flags?: string;
  must_not_match?: boolean;
}

export interface DocPracticeTask {
  id: string;
  doc_id: string;
  lang_id: string;
  title: string;
  difficulty: 'easy' | 'medium' | 'hard';
  code_lang: string;
  prompt: string;
  starter_code: string;
  hints: string[];
  solution_code: string;
  explanation: string;
  checks: TaskPatternCheck[];
}

export interface PracticeProgressState {
  /** Ключ: quiz:<questionId> или task:<taskId> */
  item_id: string;
  kind: 'quiz' | 'task';
  is_completed: boolean;
  last_answer?: string;
  updated_at: number;
}

export interface DocSearchResult {
  doc: DocArticle;
  language?: Language;
  snippet: string;
  matchSource: 'title' | 'tags' | 'code' | 'content';
  score: number;
}

export interface RuDocsPackage {
  schema_version?: number;
  language: Omit<Language, 'is_downloaded'> & { is_downloaded?: boolean };
  docs: Array<
    Omit<DocArticle, 'lang_id' | 'sort_order'> & {
      lang_id?: string;
      sort_order?: number;
    }
  >;
}

export interface SeedDataFile {
  languages: Language[];
  docs: DocArticle[];
}

export interface LanguageProgress {
  langId: string;
  total: number;
  learned: number;
  bookmarked: number;
}

export type ThemeMode = 'dark' | 'light';
export type ActiveView = 'reader' | 'bookmarks' | 'practice' | 'packages';
