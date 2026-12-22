---
title: Полнотекстовый поиск FTS5 и bm25()
category: SQLite
order: 8
tags: FTS5, bm25, snippet, unicode61, fulltext
---

# Полнотекстовый поиск FTS5 и `bm25()`

Расширение **FTS5** встроено в SQLite и строит инвертированный индекс для мгновенного полнотекстового поиска по тысячам статей.

## Создание FTS5-таблицы

```sql
CREATE VIRTUAL TABLE IF NOT EXISTS docs_fts USING fts5(
  doc_id UNINDEXED,
  lang_id UNINDEXED,
  title,
  tags,
  content_md,
  tokenize = 'unicode61'
);
```

- `UNINDEXED` хранит поле (например, `doc_id`) для быстрого `JOIN`, но не тратит место в поисковом индексе.
- `tokenize = 'unicode61'` корректно разбивает на токены как латиницу, так и кириллицу.

## Поиск с весами полей (`bm25`) и префиксами (`*`)

```sql
SELECT
  d.id,
  d.title,
  snippet(docs_fts, 4, '[', ']', '…', 16) AS preview,
  bm25(docs_fts, 0.0, 0.0, 10.0, 6.0, 1.0) AS rank
FROM docs_fts
INNER JOIN docs d ON d.id = docs_fts.doc_id
WHERE docs_fts MATCH '"корутин"* AND "flow"*'
ORDER BY rank ASC
LIMIT 25;
```

> В `bm25()` чем **меньше** число (более отрицательное), тем **выше** релевантность, поэтому сортировка всегда `ORDER BY rank ASC`.
