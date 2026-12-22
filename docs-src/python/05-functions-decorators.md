---
title: Функции, *args/**kwargs, замыкания и декораторы
category: Функции
order: 5
tags: def, args, kwargs, decorators, wraps, lru_cache
---

# Функции, `*args`/`**kwargs`, замыкания и декораторы

## Параметры функций: позиционные и именованные

```python
def create_doc(
    title: str,
    /,                   # всё до / — строго позиционные аргументы
    category: str = "Общее",
    *,                   # всё после * — строго именованные аргументы
    tags: list[str] | None = None,
) -> dict:
    return {
        "title": title,
        "category": category,
        "tags": list(tags) if tags is not None else [],
    }
```

> Никогда не ставьте `[]` или `{}` значением аргумента по умолчанию — используйте `None`.

## `*args`, `**kwargs` и декораторы

```python
from functools import lru_cache, wraps
import time
from typing import Callable, ParamSpec, TypeVar

P = ParamSpec("P")
R = TypeVar("R")

def measure_time(fn: Callable[P, R]) -> Callable[P, R]:
    @wraps(fn)  # сохраняет __name__ и __doc__ исходной функции
    def wrapper(*args: P.args, **kwargs: P.kwargs) -> R:
        start = time.perf_counter()
        try:
            return fn(*args, **kwargs)
        finally:
            ms = (time.perf_counter() - start) * 1000
            print(f"{fn.__name__}: {ms:.2f} мс")
    return wrapper

@measure_time
@lru_cache(maxsize=128)  # встроенное мемоизирование
def fib(n: int) -> int:
    return n if n < 2 else fib(n - 1) + fib(n - 2)
```
