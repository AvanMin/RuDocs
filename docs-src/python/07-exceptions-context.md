---
title: Исключения, менеджеры контекста (with) и contextlib
category: ООП
order: 7
tags: try, except, raise, with, contextmanager, Suppress
---

# Исключения, менеджеры контекста (`with`) и `contextlib`

## Обработка и цепочки исключений

```python
class PackageFormatError(ValueError):
    """Ошибка формата пакета документации."""

def parse_version(raw: str) -> int:
    try:
        return int(raw)
    except ValueError as exc:
        # from exc сохраняет исходную причину в traceback
        raise PackageFormatError(f"Некорректная версия: {raw}") from exc
```

## Контекстные менеджеры (`with` и `@contextmanager`)

Оператор `with` гарантирует освобождение ресурса (закрытие файла, соединения с БД, блокировки) при любом выходе из блока.

```python
from contextlib import contextmanager, suppress
import time
from typing import Iterator

@contextmanager
def timer(label: str) -> Iterator[None]:
    start = time.perf_counter()
    try:
        yield
    finally:
        print(f"{label}: {(time.perf_counter() - start) * 1000:.1f} мс")

with timer("Индексация"):
    sum(range(100_000))

# suppress аккуратно игнорирует ожидаемое исключение вместо пустого try/except/pass
with suppress(FileNotFoundError):
    open("missing.tmp").close()
```
