---
title: Отмена изменений: restore, reset, revert и amend
category: Исправление ошибок
order: 5
tags: restore, reset, revert, amend, undo
---

# Отмена изменений: `restore`, `reset`, `revert` и `--amend`

## Откат несохранённых файлов (`restore`)

```bash
# Убрать файл из индекса (правки в файле сохранятся)
git restore --staged src/App.tsx

# Отменить локальные правки в файле (НЕОБРАТИМО!)
git restore src/App.tsx
```

## Поправить последний коммит (`--amend`)

```bash
git add forgotten-file.ts
git commit --amend --no-edit          # докинуть файл в последний коммит
git commit --amend -m "Новое сообщение"
```

## `reset` (для локальной истории) vs `revert` (для GitHub)

```bash
# Откатить последний коммит, оставив изменения в индексе (готовыми к коммиту)
git reset --soft HEAD~1

# Откатить коммит и индекс, но сохранить правки в файлах
git reset --mixed HEAD~1

# Жёсткий откат файлов и коммита (осторожно!)
git reset --hard HEAD~1

# Безопасная отмена коммита в общей ветке (создаёт новый обратный коммит)
git revert <commit-hash>
```
