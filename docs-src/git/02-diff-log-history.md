---
title: Просмотр истории и изменений (log, diff, show, blame)
category: Основы
order: 2
tags: log, diff, show, blame, grep
---

# Просмотр истории и изменений (`log`, `diff`, `show`, `blame`)

## Сравнение изменений (`diff`)

```bash
git diff                  # изменения в рабочей папке (не в индексе)
git diff --staged         # изменения, уже добавленные в индекс (готовы к коммиту)
git diff main..feature    # разница между двумя ветками
git diff --stat           # только список изменённых файлов и число строк
```

## Удобный просмотр истории (`log` и `show`)

```bash
git log --oneline --graph --decorate -n 20
git log -p -n 3 src/App.tsx           # история правок конкретного файла с диффами
git log --grep="kotlin" --oneline     # поиск коммитов по тексту сообщения
git log -S "fts5" --oneline           # поиск коммитов, где добавили/удалили строку "fts5"

git show HEAD                         # содержимое последнего коммита
```

## Кто и когда изменил строку (`blame`)

```bash
git blame -L 10,35 src/db/sqliteBackend.ts
```
