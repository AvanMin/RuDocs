---
title: Объединения таблиц (JOIN), UNION и подзапросы
category: Запросы
order: 3
tags: JOIN, INNER JOIN, LEFT JOIN, UNION, EXISTS
---

# Объединения таблиц (`JOIN`), `UNION` и подзапросы

## Основные виды `JOIN`

| Тип | Результат |
| --- | --- |
| `INNER JOIN` | Только строки с совпадениями в обеих таблицах |
| `LEFT JOIN` | Все строки левой таблицы + совпадения из правой (или `NULL`) |
| `CROSS JOIN` | Все возможные пары строк (декартово произведение) |

```sql
SELECT
  l.name AS language,
  d.title,
  COALESCE(s.is_learned, 0) AS is_learned
FROM docs d
INNER JOIN languages l ON l.id = d.lang_id
LEFT JOIN doc_state s ON s.doc_id = d.id
WHERE l.is_downloaded = 1;
```

## Поиск отсутствующих связей через `NOT EXISTS`

`NOT EXISTS` обычно безопаснее `NOT IN` (т.к. `NOT IN` ломается при наличии `NULL` в подзапросе):

```sql
SELECT d.id, d.title
FROM docs d
WHERE NOT EXISTS (
  SELECT 1 FROM doc_state s
  WHERE s.doc_id = d.id AND s.is_learned = 1
);
```

## Объединение выборок (`UNION` vs `UNION ALL`)

- `UNION` удаляет дубликаты (требует дополнительной сортировки/хеширования).
- `UNION ALL` просто склеивает результаты и работает заметно быстрее.
