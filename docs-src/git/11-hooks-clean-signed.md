---
title: Git Hooks, clean, archive и подпись коммитов
category: Инструменты
order: 11
tags: hooks, clean, archive, signed-commits, gpg, ssh
---

# Git Hooks, `clean`, `archive` и подпись коммитов

## Локальные Git Hooks (`.git/hooks/`)

Хуки автоматически запускаются перед коммитом (`pre-commit`) или пушем (`pre-push`). Например, `.git/hooks/pre-commit`:

```bash
#!/bin/sh
npm run build
```

## Удаление неотслеживаемых файлов (`git clean`)

```bash
git clean -nd     # сухой прогон (покажет, что будет удалено, ничего не трогая!)
git clean -fd     # удалить неотслеживаемые файлы и папки
git clean -fdx    # удалить также файлы из .gitignore (осторожно, снесёт node_modules!)
```

## Экспорт чистого архива без папки `.git`

```bash
git archive --format=zip --output=rudocs-src.zip HEAD
```

## Подпись коммитов через SSH-ключ (Git 2.34+)

На GitHub значок **Verified** можно получить без настройки GPG — обычным SSH-ключом:

```bash
git config --global gpg.format ssh
git config --global user.signingkey ~/.ssh/id_ed25519.pub
git config --global commit.gpgsign true
```
