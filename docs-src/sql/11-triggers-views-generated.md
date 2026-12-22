---
title: Представления (VIEW), триггеры, ROWID и GENERATED столбцы
category: Схема БД
order: 11
tags: VIEW, TRIGGER, ROWID, AUTOINCREMENT, GENERATED, FTS5
---

# `VIEW`, триггеры, `ROWID` и вычисляемые столбцы

## Представления (`VIEW`)

```sql
CREATE VIEW IF NOT EXISTS v_learned_articles AS
SELECT
  d.id,
  l.name AS language_name,
  d.category,
  d.title
FROM docs d
JOIN languages l ON l.id = d.lang_id
JOIN doc_state s ON s.doc_id = d.id
WHERE s.is_learned = 1;
```

## Триггеры для автосинхронизации FTS5

```sql
CREATE TRIGGER IF NOT EXISTS docs_ai AFTER INSERT ON docs BEGIN
  INSERT INTO docs_fts (doc_id, lang_id, title, tags, content_md)
  VALUES (new.id, new.lang_id, new.title, new.tags, new.content_md);
END;

CREATE TRIGGER IF NOT EXISTS docs_ad AFTER DELETE ON docs BEGIN
  DELETE FROM docs_fts WHERE doc_id = old.id;
END;
```

## `INTEGER PRIMARY KEY` vs `AUTOINCREMENT` и вычисляемые столбцы

- В SQLite столбец `INTEGER PRIMARY KEY` автоматически является псевдонимом быстрого 64-битного `ROWID` — ключевое слово `AUTOINCREMENT` **не нужно** в 99% случаев (оно добавляет лишнюю таблицу `sqlite_sequence` и замедляет вставку).
- **Вычисляемые столбцы (`GENERATED ALWAYS AS`, SQLite 3.31+):**

```sql
CREATE TABLE articles_meta (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  title_lower TEXT GENERATED ALWAYS AS (lower(title)) STORED
);
```
