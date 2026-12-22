---
title: INSERT, UPDATE, DELETE, RETURNING и UPSERT
category: Изменение данных
order: 5
tags: INSERT, UPDATE, DELETE, UPSERT, ON CONFLICT, RETURNING
---

# `INSERT`, `UPDATE`, `DELETE`, `RETURNING` и `UPSERT`

## `UPSERT` (`ON CONFLICT DO UPDATE`)

Идеально для импорта или обновления пакетов документации без потери внешних связей:

```sql
INSERT INTO docs (id, lang_id, category, title, slug, content_md, tags, sort_order)
VALUES ('kt-1', 'kotlin', 'Основы', 'Введение', 'intro', '# Введение', '["intro"]', 1)
ON CONFLICT(id) DO UPDATE SET
  category = excluded.category,
  title = excluded.title,
  content_md = excluded.content_md,
  tags = excluded.tags,
  sort_order = excluded.sort_order;
```

## `RETURNING` (SQLite 3.35+)

Позволяет получить вставленные, обновлённые или удалённые строки одним запросом без повторного `SELECT`:

```sql
UPDATE doc_state
SET is_learned = 1, updated_at = unixepoch()
WHERE doc_id = 'kotlin-coroutines'
RETURNING doc_id, is_learned, updated_at;
```

## Безопасный `UPDATE` и `DELETE`

Перед выполнением `DELETE FROM table WHERE ...` в консоли полезно сначала запустить `SELECT * FROM table WHERE ...`, чтобы убедиться в условии фильтрации.
