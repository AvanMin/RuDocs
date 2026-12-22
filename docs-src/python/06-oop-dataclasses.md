---
title: ООП, @dataclass, Protocol и свойства
category: ООП
order: 6
tags: class, dataclass, property, Protocol, slots, abc
---

# ООП, `@dataclass`, `Protocol` и свойства

## `@dataclass` для моделей данных

В Python 3.10+ можно включать `slots=True` (экономит память и ускоряет доступ к атрибутам) и `frozen=True` (иммутабельность + автоматический `__hash__`).

```python
from dataclasses import dataclass, field

@dataclass(frozen=True, slots=True)
class Article:
    id: str
    title: str
    tags: tuple[str, ...] = field(default_factory=tuple)

    @property
    def short_title(self) -> str:
        return self.title[:30]
```

## Утиная типизация со статической проверкой (`Protocol`)

`Protocol` позволяет описывать интерфейсы структурно (класс не обязан явно наследоваться от `Protocol`, достаточно реализовать нужные методы):

```python
from typing import Protocol

class Searchable(Protocol):
    def search(self, query: str) -> list[str]: ...

class SqliteSearch:
    def search(self, query: str) -> list[str]:
        return [query]

def run_search(engine: Searchable, q: str) -> list[str]:
    return engine.search(q)
```
