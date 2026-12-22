---
title: Схема БД, типы SQLite, STRICT и индексы
category: Схема БД
order: 6
tags: CREATE TABLE, STRICT, FOREIGN KEY, INDEX, CHECK
---

# Схема БД, типы SQLite, `STRICT` и индексы

В SQLite по умолчанию используется динамическая типизация столбцов (Type Affinity), но начиная с **SQLite 3.37+** можно добавлять ключевое слово `STRICT` для жёсткой проверки типов.

## Таблицы, ограничения и `FOREIGN KEY`

```sql
PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS languages (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  version TEXT NOT NULL,
  is_downloaded INTEGER NOT NULL DEFAULT 0 CHECK (is_downloaded IN (0, 1))
) STRICT;

CREATE TABLE IF NOT EXISTS docs (
  id TEXT PRIMARY KEY,
  lang_id TEXT NOT NULL,
  category TEXT NOT NULL,
  title TEXT NOT NULL,
  sort_order INTEGER NOT NULL DEFAULT 0,
  FOREIGN KEY (lang_id) REFERENCES languages(id) ON DELETE CASCADE
) STRICT;
```

## Индексы (обычные, составные и частичные)

```sql
-- Составной индекс ускоряет фильтрацию по lang_id + сортировку по sort_order
CREATE INDEX IF NOT EXISTS idx_docs_lang_order ON docs(lang_id, sort_order);

-- Частичный индекс занимает меньше места и индексирует только избранные записи
CREATE INDEX IF NOT EXISTS idx_bookmarked_only
ON doc_state(doc_id)
WHERE is_bookmarked = 1;
```
