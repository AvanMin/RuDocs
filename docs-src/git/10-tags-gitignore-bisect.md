---
title: Теги релизов, .gitignore, Conventional Commits и bisect
category: Инструменты
order: 10
tags: tag, gitignore, bisect, conventional-commits
---

# Теги релизов, `.gitignore`, Conventional Commits и `bisect`

## Аннотированные теги релизов

```bash
git tag -a v0.2.0 -m "Релиз RuDocs: полная документация Kotlin"
git push origin v0.2.0
git tag -l "v0.*"
```

## Очистка отслеживаемых файлов, попавших в `.gitignore`

Если вы добавили папку в `.gitignore` уже **после** того, как закоммитили её:

```bash
git rm -r --cached dist/
git commit -m "chore: убрать dist из отслеживания git"
```

## Поиск коммита с багом методом бинарного поиска (`bisect`)

```bash
git bisect start
git bisect bad              # текущий коммит сломан
git bisect good v0.1.0      # на этом теге всё работало
# Git переключается на середину истории; проверяйте и вводите good/bad, в конце:
git bisect reset
```

## Формат коммитов (Conventional Commits)

- `feat: ...` — новая функция;
- `fix: ...` — исправление ошибки;
- `docs: ...` — изменения в документации;
- `refactor: ...` — переработка кода;
- `chore: ...` — конфигурация, зависимости, скрипты.
