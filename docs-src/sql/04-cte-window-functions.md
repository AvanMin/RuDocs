---
title: CTE (WITH) и оконные функции (Window Functions)
category: Продвинутые запросы
order: 4
tags: CTE, WITH, RECURSIVE, OVER, PARTITION BY, ROW_NUMBER
---

# CTE (`WITH`) и оконные функции

## Обобщённые табличные выражения (`WITH`)

```sql
WITH progress AS (
  SELECT
    d.lang_id,
    COUNT(*) AS total,
    COUNT(*) FILTER (WHERE s.is_learned = 1) AS learned
  FROM docs d
  LEFT JOIN doc_state s ON s.doc_id = d.id
  GROUP BY d.lang_id
)
SELECT
  l.name,
  p.learned || ' / ' || p.total AS ratio,
  ROUND(100.0 * p.learned / p.total, 1) AS percent
FROM languages l
JOIN progress p ON p.lang_id = l.id;
```

## Оконные функции (`OVER`, `PARTITION BY`, `ROW_NUMBER`)

В отличие от `GROUP BY`, оконные функции **не схлопывают строки**, а вычисляют агрегат или ранг по «окну» вокруг каждой строки:

```sql
SELECT
  lang_id,
  category,
  title,
  ROW_NUMBER() OVER (PARTITION BY lang_id ORDER BY sort_order ASC) AS num_in_lang,
  COUNT(*) OVER (PARTITION BY lang_id, category) AS docs_in_category
FROM docs;
```

## Популярные оконные функции

| Функция | Назначение |
| --- | --- |
| `ROW_NUMBER()` | Сквозной номер строки `1, 2, 3, ...` в окне |
| `RANK()` / `DENSE_RANK()` | Ранг с пропусками (`1,1,3`) или без пропусков (`1,1,2`) |
| `LAG(col)` / `LEAD(col)` | Значение из предыдущей / следующей строки окна |
| `SUM(x) OVER (ORDER BY ...)` | Накопительный итог (running total) |
