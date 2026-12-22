---
title: Виртуальные окружения, pip, pyproject.toml и uv
category: Инструменты
order: 11
tags: venv, pip, pyproject, uv, ruff, dependencies
---

# Виртуальные окружения, `pip`, `pyproject.toml` и `uv`

Изолируйте зависимости каждого проекта с помощью виртуального окружения (`venv`), чтобы пакеты разных проектов не конфликтовали.

## Стандартный `venv` и `pip`

```bash
# Создание и активация (Windows PowerShell)
python -m venv .venv
.\.venv\Scripts\Activate.ps1

# Linux / macOS
python3 -m venv .venv
source .venv/bin/activate

# Установка и фиксация зависимостей
python -m pip install --upgrade pip
pip install fastapi pytest
pip freeze > requirements.txt
```

## Современный стандарт `pyproject.toml`

```toml
[project]
name = "rudocs-tools"
version = "0.1.0"
requires-python = ">=3.11"
dependencies = [
    "httpx>=0.27",
]

[project.optional-dependencies]
dev = ["pytest>=8.0", "ruff>=0.8"]
```

## Быстрый менеджер `uv`

`uv` заменяет `venv`, `pip` и `pyenv`, работая в 10–100 раз быстрее:

```bash
uv venv
uv pip install -r requirements.txt
uv run pytest
```
