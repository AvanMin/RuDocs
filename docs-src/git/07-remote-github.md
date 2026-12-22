---
title: Удалённые репозитории, GitHub, fetch, pull и push
category: Командная работа
order: 7
tags: remote, origin, fetch, pull, push, force-with-lease
---

# Удалённые репозитории, GitHub, `fetch`, `pull` и `push`

## Первая публикация локального проекта на GitHub

```bash
git remote add origin https://github.com/username/rudocs.git
git branch -M main
git push -u origin main
```

## Синхронизация изменений

```bash
# Скачать метаданные с GitHub и удалить локальные ссылки на уже удалённые ветки
git fetch --prune

# Подтянуть изменения с линейным перебазированием (без лишних merge-коммитов)
git pull --rebase
```

## Безопасный force-push после `rebase`

Если вы перебазировали **свою личную** ветку и нужно обновить её на GitHub, никогда не используйте `--force` — применяйте `--force-with-lease`:

```bash
git push --force-with-lease
```

`--force-with-lease` проверит, что за это время никто другой не запушил новые коммиты в эту ветку, и не даст случайно затереть чужую работу.
