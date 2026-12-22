---
title: Итераторы, генераторы (yield) и itertools
category: Продвинутое
order: 9
tags: yield, generator, iterator, itertools, batched
---

# Итераторы, генераторы (`yield`) и `itertools`

Генераторы вычисляют элементы лениво (по одному по запросу), что позволяет обрабатывать гигабайтные потоки данных с минимальным расходом памяти.

## Функции-генераторы и `yield from`

```python
from collections.abc import Iterator

def read_chunks(items: list[int], size: int) -> Iterator[list[int]]:
    for i in range(0, len(items), size):
        yield items[i : i + size]

def flatten(nested: list[list[str]]) -> Iterator[str]:
    for sublist in nested:
        yield from sublist  # делегирование вложенному итератору
```

## Генераторные выражения

```python
total = sum(x * x for x in range(1_000_000))  # память O(1)
```

## Полезные функции `itertools`

```python
from itertools import batched, chain, islice  # batched появился в Python 3.12

# Разбивка на пакеты по 3 элемента (Python 3.12+)
for batch in batched(range(10), 3):
    print(batch)  # (0, 1, 2), (3, 4, 5), ...

# Объединение нескольких итераторов и взятие первых 5 элементов
merged = list(islice(chain([1, 2], [3, 4, 5, 6]), 5))
```
