---
title: Тестирование (pytest) и продвинутая типизация
category: Инструменты
order: 12
tags: pytest, fixture, parametrize, Generic, TypeVar, TypedDict
---

# Тестирование (`pytest`) и продвинутая типизация

## `pytest`: фикстуры и параметризация

```python
import pytest

def slugify(text: str) -> str:
    return text.strip().lower().replace(" ", "-")

@pytest.mark.parametrize(
    ("raw", "expected"),
    [
        ("Kotlin Flow", "kotlin-flow"),
        ("  SQLite FTS5 ", "sqlite-fts5"),
    ],
)
def test_slugify(raw: str, expected: str) -> None:
    assert slugify(raw) == expected

@pytest.fixture
def sample_docs() -> list[str]:
    return ["python", "kotlin"]

def test_contains_kotlin(sample_docs: list[str]) -> None:
    assert "kotlin" in sample_docs
```

## Новый синтаксис Generics (Python 3.12+) и `TypedDict`

В Python 3.12 больше не нужно импортировать `TypeVar` и `Generic` для простых обобщений:

```python
from typing import TypedDict

class DocMeta(TypedDict):
    id: str
    title: str
    sort_order: int

def first_or_none[T](items: list[T]) -> T | None:
    return items[0] if items else None
```
