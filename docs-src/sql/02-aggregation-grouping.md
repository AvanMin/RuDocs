---
title: Агрегация, GROUP BY, HAVING и CASE
category: Запросы
order: 2
tags: COUNT, SUM, GROUP BY, HAVING, CASE, FILTER
---

# Агрегация, `GROUP BY`, `HAVING` и `CASE`

`WHERE` фильтрует отдельные строки **до** группировки, а `HAVING` фильтрует уже сформированные группы **после** агрегации.

## Группировка и агрегатные функции

```sql
SELECT
  lang_id,
  COUNT(*) AS total_docs,
  COUNT(DISTINCT category) AS categories_count,
  MIN(sort_order) AS first_order,
  MAX(sort_order) AS last_order
FROM docs
GROUP BY lang_id
HAVING COUNT(*) >= 4
ORDER BY total_docs DESC;
```

## Условная агрегация в SQLite (`FILTER (WHERE ...)`)

SQLite поддерживает элегантный синтаксис `FILTER` вместо громоздкого `SUM(CASE WHEN ... END)`:

```sql
SELECT
  d.lang_id,
  COUNT(*) AS total,
  COUNT(*) FILTER (WHERE s.is_learned = 1) AS learned_count,
  COUNT(*) FILTER (WHERE s.is_bookmarked = 1) AS bookmarked_count
FROM docs d
LEFT JOIN doc_state s ON s.doc_id = d.id
GROUP BY d.lang_id;
```

## Условные выражения (`CASE`)

```sql
SELECT
  title,
  CASE
    WHEN sort_order <= 5 THEN 'Базовый'
    WHEN sort_order <= 18 THEN 'Средний'
    ELSE 'Продвинутый'
  END AS difficulty
FROM docs
WHERE lang_id = 'kotlin';
```
