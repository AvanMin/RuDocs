# RuDocs

Кроссплатформенный оффлайн-справочник документации по языкам программирования на русском языке для **Desktop (Windows / Linux)** и **Android**.

## Возможности

- **Полная работа оффлайн:** локальная база **SQLite + FTS5** в Tauri v2 (`tauri-plugin-sql`) и автоматический fallback на **IndexedDB** для веб-превью в браузере.
- **Мгновенный поиск (`Ctrl+K` / `Cmd+K`):** полнотекстовый поиск по заголовкам, тегам, тексту и фрагментам кода с фильтром по языку.
- **Тёмная и светлая темы:** современная тёмная тема по умолчанию (в стиле VS Code / Linear) + переключатель на светлую.
- **Адаптивный интерфейс:** левый сайдбар с деревом разделов и оглавлением статьи на Desktop; выдвижная шторка и удобная навигация на Android / узких экранах.
- **Инструменты обучения:**
  - копирование блоков кода в один клик;
  - «Избранное / Закладки»;
  - отметки «Изучено» с прогресс-баром по каждому языку;
  - **Практика (мини-тесты и задачи с кодом):** квизы в конце статей и отдельный тренажёр с оффлайн-автопроверкой, подсказками и эталонными решениями;
  - навигация «Предыдущая / Следующая статья».
- **Управление пакетами и импорт JSON:** установка и удаление языковых пакетов, экспорт в JSON и импорт собственных шпаргалок или полной документации (например, по Kotlin).
- **Предзагруженная база (72 главы на русском):**
  - **Kotlin (36 глав):** полный справочник по Kotlin 2.1 и Kotlin для Android (числа/JVM boxing/unsigned/побитовые операции, массивы, multi-dollar строки, Smart Cast и `as?`, `when` с guard conditions, Null Safety, равенство `==`/`===` и `this@`, `tailrec`, расширения, `inline`/`reified`/DSL, деструктуризация и полная таблица операторов, классы и видимость, `data`/`value`/`sealed`/`enum`, `nested`/`inner`/`typealias`, делегирование, Generics `out`/`in`, коллекции и `Sequence`, Scope-функции, корутины и `Flow`/`StateFlow`, `ViewModel`, Compose, Room, `kotlinx.serialization`, Gradle Kotlin DSL, аннотации/рефлексия, `@OptIn` и Java Interop, `kotlin.time`/`AutoCloseable`, тестирование и идиомы);
  - **Python (14 глав):** синтаксис, `match/case`, строки и `re`, структуры данных, декораторы, `@dataclass` и `Protocol`, исключения и `with`, `pathlib`/`json`, генераторы, `asyncio`, потоки/процессы, `datetime`/`zoneinfo`/`logging`, `venv`/`uv`, `pytest`;
  - **SQL / SQLite (11 глав):** `SELECT` и `NULL`, агрегации и `FILTER`, `JOIN`, CTE и оконные функции, `UPSERT`/`RETURNING`, `STRICT`, транзакции WAL, FTS5 (`bm25`), JSON/даты, `EXPLAIN QUERY PLAN`, `VIEW`/`TRIGGER`/вычисляемые столбцы;
  - **Git (11 глав):** базовый цикл, `diff`/`log`/`blame`, ветвление `switch`, `merge`/`rebase`, `restore`/`reset`/`revert`, `reflog`, GitHub, `stash`/`cherry-pick`/`worktree`, `rebase -i`, теги/`bisect`, Git Hooks/`clean`/`archive` и подпись коммитов;
  - дополнительные пакеты **TypeScript** и **Gradle (Kotlin DSL)** в каталоге.

## Стек

- **Frontend:** React 19, Vite, TypeScript, Tailwind CSS v4, Lucide Icons
- **Markdown:** `react-markdown`, `remark-gfm`, `rehype-highlight` (`highlight.js`)
- **Desktop & Android:** Tauri v2, `tauri-plugin-sql` (SQLite + FTS5)
- **Web Fallback:** IndexedDB (`idb`)

## Быстрый старт (веб-превью)

```bash
npm install
npm run dev
```

Проверка типов и production-сборка фронтенда:

```bash
npm run build
```

## Запуск и сборка Tauri v2 (Desktop и Android)

### Предварительные требования
- **Node.js** >= 20 и **npm**
- **Rust** (`rustup`, `cargo`, `rustc`) и **Visual Studio C++ Build Tools** (на Windows)
- Для **Android:** Android Studio (SDK + NDK Side by side), переменные среды `ANDROID_HOME`, `NDK_HOME`, `JAVA_HOME`, а также Android-таргеты в Rust:
  ```bash
  rustup target add aarch64-linux-android armv7-linux-androideabi x86_64-linux-android i686-linux-android
  ```

### Desktop
```bash
npm run tauri dev
npm run tauri build
```

### Android
```bash
npm run tauri android init
npm run tauri android dev
npm run tauri android build
```

## Создание своих пакетов документации (Markdown → JSON)

Чтобы подготовить большой пакет документации (например, полную документацию по **Kotlin**), удобно писать главы в отдельных `.md`-файлах с frontmatter:

```markdown
---
title: Корутины и Flow
category: Асинхронность
order: 5
tags: coroutines, flow, suspend
---

# Корутины и Flow

Текст статьи с примерами кода...
```

Соберите папку с `.md`-файлами в один `.json`-пакет:

```bash
npm run pack:docs -- ./docs-src/kotlin ./kotlin-full.json --id kotlin --name Kotlin --version 2.1 --color "#7F52FF"
```

Полученный `kotlin-full.json` можно загрузить прямо в приложении через **Пакеты → Импортировать свой JSON**.

## Структура проекта

```text
├── docs-src/
│   ├── kotlin/                # 36 глав по Kotlin 2.1 и Android
│   ├── python/                # 14 глав по Python 3.12
│   ├── sql/                   # 11 глав по SQL и SQLite
│   └── git/                   # 11 глав по Git
├── scripts/
│   ├── pack-docs.mjs          # Конвертер папки .md -> JSON-пакет RuDocs
│   └── build-seed.mjs         # Пересборка всех встроенных пакетов (npm run pack:all)
├── src/
│   ├── components/            # UI-компоненты (Sidebar, Reader, SearchModal, Packages)
│   ├── data/
│   │   ├── kotlinFullPackage.json # Собранный пакет Kotlin (28 глав)
│   │   ├── seedDocs.json      # Стартовая база (Python, SQL, Git)
│   │   └── packageCatalog.ts  # Встроенный каталог оффлайн-пакетов
│   ├── db/                    # Слой БД (SQLite FTS5 + IndexedDB fallback + парсер JSON)
│   ├── styles/                # Tailwind CSS и адаптивные темы
│   └── types/                 # TypeScript-интерфейсы
└── src-tauri/                 # Конфигурация и Rust-бэкенд Tauri v2
```

## Лицензия

[MIT](LICENSE)
