---
title: Транзакции, WAL-режим и оптимизация SQLite
category: SQLite
order: 7
tags: transactions, WAL, PRAGMA, performance, busy_timeout
---

# Транзакции, режим WAL и оптимизация SQLite

## Рекомендуемые `PRAGMA` при открытии базы

```sql
PRAGMA journal_mode = WAL;        -- параллельное чтение при записи
PRAGMA synchronous = NORMAL;      -- оптимальный баланс скорости и надёжности в WAL
PRAGMA foreign_keys = ON;         -- контроль внешних ключей
PRAGMA busy_timeout = 5000;       -- ждать до 5 сек вместо ошибки SQLITE_BUSY
```

## Зачем оборачивать массовые операции в транзакцию

Без явной транзакции каждый `INSERT` в SQLite — это отдельная транзакция с записью на диск. При импорте 300 статей без транзакции загрузка может занять несколько секунд, а **в одной транзакции — ~5–15 мс**:

```sql
BEGIN IMMEDIATE TRANSACTION;
-- 300 операций INSERT / UPDATE
COMMIT;
```

> Используйте `BEGIN IMMEDIATE` перед записью при конкурентном доступе, чтобы избежать тупика обновления блокировки (deadlock при апгрейде SHARED → RESERVED).
