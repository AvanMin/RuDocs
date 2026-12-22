---
title: EXPLAIN QUERY PLAN и миграции схемы БД
category: SQLite
order: 10
tags: EXPLAIN QUERY PLAN, SCAN, SEARCH, migrations, user_version
---

# `EXPLAIN QUERY PLAN` и миграции схемы БД

## Анализ производительности запросов

```sql
EXPLAIN QUERY PLAN
SELECT id, title FROM docs
WHERE lang_id = 'kotlin'
ORDER BY sort_order ASC;
```

На что смотреть в выводе:
- **`SEARCH docs USING INDEX idx_docs_lang_order`** — отлично, используется индекс!
- **`SCAN docs`** — полный перебор всех строк таблицы (добавьте индекс на поля из `WHERE` / `JOIN`).
- **`USE TEMP B-TREE FOR ORDER BY`** — дополнительная сортировка в памяти (можно устранить составным индексом).

## Версионирование миграций через `PRAGMA user_version`

SQLite хранит целое число версии схемы прямо в заголовке файла БД:

```sql
PRAGMA user_version; -- возвращает 0 для новой БД

-- После применения миграции v1 -> v2:
PRAGMA user_version = 2;
```
