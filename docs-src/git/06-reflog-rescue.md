---
title: Восстановление потерянных коммитов через reflog
category: Исправление ошибок
order: 6
tags: reflog, rescue, reset, recovery
---

# Восстановление потерянных коммитов через `reflog`

Даже после неудачного `git reset --hard` или случайного удаления ветки Git ещё около 30 дней хранит локальный журнал всех перемещений `HEAD` — **reflog**.

## Пошаговое спасение

```bash
# 1. Посмотрите историю перемещений HEAD
git reflog

# Пример вывода:
# a1b2c3d HEAD@{0}: reset: moving to HEAD~2
# f9e8d7c HEAD@{1}: commit: feat: полная документация Kotlin
# 4567890 HEAD@{2}: commit: fix: поиск FTS5

# 2. Вернитесь на нужный коммит (или создайте от него новую ветку для безопасности)
git switch -c rescue-kotlin f9e8d7c
```

## Сброс текущей ветки обратно

Если нужно просто отменить последний локальный `reset --hard`:

```bash
git reset --hard HEAD@{1}
```
