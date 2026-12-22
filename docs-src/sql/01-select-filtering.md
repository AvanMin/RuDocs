---
title: SELECT, фильтрация, NULL и сортировка
category: Запросы
order: 1
tags: SELECT, WHERE, NULL, LIKE, ORDER BY, LIMIT
---

# `SELECT`, фильтрация, `NULL` и сортировка

Логический порядок выполнения `SELECT`-запроса: `FROM` → `WHERE` → `GROUP BY` → `HAVING` → `SELECT` → `DISTINCT` → `ORDER BY` → `LIMIT`.

## Базовая выборка и операторы фильтрации

```sql
SELECT DISTINCT id, title, category
FROM docs
WHERE lang_id = 'kotlin'
  AND category IN ('Основы', 'Корутины и Flow')
  AND sort_order BETWEEN 1 AND 25
  AND title LIKE '%Flow%'
ORDER BY sort_order ASC, title ASC
LIMIT 20 OFFSET 0;
```

## Особое поведение `NULL`

В SQL `NULL` означает «неизвестное значение». Сравнение `col = NULL` всегда возвращает `UNKNOWN` (ложно).

```sql
-- Правильная проверка на NULL:
SELECT id, name FROM languages WHERE description IS NOT NULL;

-- Подстановка значения по умолчанию:
SELECT name, COALESCE(description, 'Описание отсутствует') AS desc_text
FROM languages;
```
