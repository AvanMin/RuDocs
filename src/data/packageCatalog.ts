import seedData from './seedDocs.json';
import kotlinFullPackage from './kotlinFullPackage.json';
import type { RuDocsPackage, SeedDataFile } from '../types/docs';

const typedSeed = seedData as SeedDataFile;
const typedKotlinPkg = kotlinFullPackage as RuDocsPackage;

const extraPackages: RuDocsPackage[] = [
  {
    schema_version: 1,
    language: {
      id: 'typescript',
      name: 'TypeScript',
      version: '5.8',
      icon: 'ts',
      color: '#3178C6',
      description: 'Типизированное надмножество JavaScript: интерфейсы, дженерики и utility types.',
      is_downloaded: false,
    },
    docs: [
      {
        id: 'ts-types-interfaces',
        category: 'Основы',
        title: 'Типы, интерфейсы и Union Types',
        slug: 'types-interfaces-unions',
        sort_order: 1,
        tags: ['interface', 'type', 'union', 'narrowing'],
        content_md: `# Типы, интерфейсы и Union Types

TypeScript добавляет статическую проверку типов на этапе компиляции без накладных расходов в рантайме.

## \`interface\` vs \`type\`

\`\`\`ts
interface User {
  readonly id: string;
  name: string;
  role?: 'admin' | 'reader';
}

type SearchStatus =
  | { state: 'idle' }
  | { state: 'loading' }
  | { state: 'ready'; count: number };

function renderStatus(status: SearchStatus): string {
  switch (status.state) {
    case 'idle':
      return 'Введите запрос';
    case 'loading':
      return 'Поиск...';
    case 'ready':
      return \`Найдено: \${status.count}\`;
  }
}
\`\`\`

## Сужение типов (Type Narrowing)

\`\`\`ts
function formatInput(value: string | number | null): string {
  if (value === null) return '—';
  if (typeof value === 'number') return value.toFixed(2);
  return value.trim();
}
\`\`\``,
      },
      {
        id: 'ts-generics-utils',
        category: 'Продвинутое',
        title: 'Generics и встроенные Utility Types',
        slug: 'generics-utility-types',
        sort_order: 2,
        tags: ['generics', 'Partial', 'Pick', 'Omit', 'Record'],
        content_md: `# Generics и встроенные Utility Types

Обобщения (\`generics\`) позволяют переиспользовать логику с сохранением точных типов.

## Обобщённые функции и ограничения

\`\`\`ts
function groupBy<T, K extends string>(
  items: readonly T[],
  getKey: (item: T) => K
): Record<K, T[]> {
  const result = {} as Record<K, T[]>;
  for (const item of items) {
    const key = getKey(item);
    (result[key] ??= []).push(item);
  }
  return result;
}
\`\`\`

## Полезные Utility Types

| Утилита | Назначение |
| --- | --- |
| \`Partial<T>\` | Все поля делает необязательными |
| \`Required<T>\` | Все поля обязательные |
| \`Pick<T, K>\` | Выбирает указанные ключи |
| \`Omit<T, K>\` | Исключает указанные ключи |
| \`Record<K, V>\` | Словарь с ключами \`K\` и значениями \`V\` |`,
      },
    ],
  },
  {
    schema_version: 1,
    language: {
      id: 'gradle-kts',
      name: 'Gradle (Kotlin DSL)',
      version: '8.12',
      icon: 'gradle',
      color: '#02303A',
      description: 'Сборка Android и Kotlin-проектов с build.gradle.kts и Version Catalogs.',
      is_downloaded: false,
    },
    docs: [
      {
        id: 'gradle-kts-basics',
        category: 'Сборка Android/Kotlin',
        title: 'Основы build.gradle.kts и libs.versions.toml',
        slug: 'gradle-kotlin-dsl-basics',
        sort_order: 1,
        tags: ['gradle', 'kotlin-dsl', 'toml', 'dependencies', 'android'],
        content_md: `# Основы \`build.gradle.kts\` и \`libs.versions.toml\`

Современные Android и Kotlin-проекты используют Kotlin DSL вместо Groovy, что даёт автодополнение и проверку типов прямо в IDE.

## Version Catalog (\`gradle/libs.versions.toml\`)

\`\`\`toml
[versions]
kotlin = "2.1.0"
coroutines = "1.10.1"

[libraries]
kotlinx-coroutines-android = { group = "org.jetbrains.kotlinx", name = "kotlinx-coroutines-android", version.ref = "coroutines" }

[plugins]
kotlin-android = { id = "org.jetbrains.kotlin.android", version.ref = "kotlin" }
\`\`\`

## Подключение в \`app/build.gradle.kts\`

\`\`\`kotlin
plugins {
    alias(libs.plugins.kotlin.android)
}

dependencies {
    implementation(libs.kotlinx.coroutines.android)
    testImplementation(kotlin("test"))
}
\`\`\``,
      },
    ],
  },
];

function buildCatalog(): RuDocsPackage[] {
  const seedPackages: RuDocsPackage[] = typedSeed.languages.map((lang) => {
    if (lang.id === 'kotlin') {
      return {
        schema_version: 1,
        language: { ...typedKotlinPkg.language, is_downloaded: true },
        docs: typedKotlinPkg.docs,
      };
    }
    return {
      schema_version: 1,
      language: lang,
      docs: typedSeed.docs.filter((doc) => doc.lang_id === lang.id),
    };
  });

  return [...seedPackages, ...extraPackages];
}

export const PACKAGE_CATALOG: RuDocsPackage[] = buildCatalog();

export function getCatalogPackage(langId: string): RuDocsPackage | undefined {
  return PACKAGE_CATALOG.find((pkg) => pkg.language.id === langId);
}
