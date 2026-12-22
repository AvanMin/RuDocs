---
title: Stash, cherry-pick и git worktree
category: Командная работа
order: 8
tags: stash, cherry-pick, worktree
---

# `stash`, `cherry-pick` и `git worktree`

## Карман для незавершённых правок (`stash`)

```bash
# Спрятать изменения (включая новые untracked файлы -u) с понятным описанием
git stash push -u -m "wip: стили светлой темы"

git stash list            # список отложенных правок
git stash show -p stash@{0}
git stash pop             # применить последний stash и удалить его из списка
git stash apply stash@{1} # применить, не удаляя из списка
```

## Точечный перенос коммита (`cherry-pick`)

```bash
# Скопировать конкретный фикс из другой ветки в текущую
git cherry-pick a1b2c3d
```

## Несколько веток одновременно (`worktree`)

Чтобы не делать `stash` и не пересобирать проект при срочном хотфиксе, откройте другую ветку в соседней папке:

```bash
git worktree add ../rudocs-hotfix main
# после исправления:
git worktree remove ../rudocs-hotfix
```
