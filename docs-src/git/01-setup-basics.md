---
title: Первичная настройка, init, status, add и commit
category: Основы
order: 1
tags: config, init, status, add, commit, autocrlf
---

# Первичная настройка, `init`, `status`, `add` и `commit`

В Git файлы проходят три состояния: **Working Directory** (рабочая папка) → **Staging Area** (индекс) → **Repository** (история коммитов).

## Настройка профиля и окончаний строк

```bash
git config --global user.name "Ваше Имя"
git config --global user.email "you@example.com"
git config --global init.defaultBranch main

# Рекомендация для кроссплатформенных проектов на Windows:
git config --global core.autocrlf input
```

## Базовый цикл фиксации изменений

```bash
git init
git status -sb           # компактный статус

git add src/App.tsx      # добавить конкретный файл
git add -p               # интерактивно выбрать отдельные фрагменты (hunks)
git add .                # добавить все изменения (с учётом .gitignore)

git commit -m "feat: добавить поиск по документации"
```
