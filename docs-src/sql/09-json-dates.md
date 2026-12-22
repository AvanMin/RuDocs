---
title: JSON-функции и работа с датами в SQLite
category: SQLite
order: 9
tags: json, json_extract, json_each, datetime, unixepoch
---

# JSON-функции и работа с датами в SQLite

SQLite умеет парсить и запрашивать JSON прямо в SQL (расширение JSON1 встроено по умолчанию).

## Работа с JSON (`->`, `->>`, `json_each`)

```sql
-- Стрелка ->> извлекает значение как SQL-текст/число (без JSON-кавычек)
SELECT
  id,
  tags ->> '$[0]' AS primary_tag
FROM docs
WHERE lang_id = 'kotlin';

-- Разворачивание JSON-массива tags в отдельные строки для поиска или статистики
SELECT
  j.value AS tag,
  COUNT(*) AS usage_count
FROM docs d, json_each(d.tags) j
GROUP BY j.value
ORDER BY usage_count DESC
LIMIT 10;
```

## Даты и время в SQLite

В SQLite нет отдельного типа `DATETIME` — время хранят либо в ISO-8601 строке (`TEXT`), либо как Unix timestamp (`INTEGER`).

```sql
SELECT
  unixepoch() AS now_sec,
  datetime('now', 'localtime') AS local_iso,
  datetime(updated_at, 'unixepoch', 'localtime') AS formatted_updated
FROM doc_state;
```
