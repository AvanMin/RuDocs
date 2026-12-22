---
title: Синтаксис, переменные, аннотации типов и f-строки
category: Основы
order: 1
tags: синтаксис, типы, f-строки, typing, None
---

# Синтаксис, переменные, аннотации типов и f-строки

Python использует отступы (стандарт — **4 пробела**) для обозначения блоков кода вместо фигурных скобок.

## Переменные и аннотации типов (Type Hints)

Типизация в Python динамическая, но с Python 3.10+ принято указывать подсказки типов для IDE и линтеров (`mypy`, `pyright`, `ruff`).

```python
app_name: str = "RuDocs"
version: float = 3.12
articles_count: int = 48
is_offline: bool = True
optional_note: str | None = None  # синтаксис объединения типов (Python 3.10+)
```

## Форматирование строк (f-strings)

```python
user = "Алексей"
progress = 0.845
amount = 1_250_000

print(f"Привет, {user}! Прогресс: {progress:.1%}")
print(f"Читаемое число: {amount:,}")
print(f"{user=}, {len(user)=}")  # быстрая отладка: user='Алексей', len(user)=7
```

## Истинность значений (Truthy / Falsy)

| Значение | Приводится к `bool` |
| --- | --- |
| `0`, `0.0`, `None`, `False` | `False` |
| `""`, `[]`, `()`, `{}`, `set()` | `False` |
| Непустые строки, числа ≠ 0, непустые коллекции | `True` |

> Совет: проверяйте на `None` строго через `if value is None:` или `if value is not None:`, чтобы не спутать `None` с `0` или `""`.
