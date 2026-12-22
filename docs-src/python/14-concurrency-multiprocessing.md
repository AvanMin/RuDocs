---
title: Потоки, процессы и concurrent.futures
category: Продвинутое
order: 14
tags: threading, multiprocessing, ThreadPoolExecutor, ProcessPoolExecutor, GIL
---

# Потоки, процессы и `concurrent.futures`

В стандартном CPython **GIL** (Global Interpreter Lock) не даёт нескольким потокам одновременно выполнять байткод Python в одном процессе, поэтому выбор инструмента зависит от типа нагрузки:

| Тип задачи | Рекомендуемый инструмент |
| --- | --- |
| Массовый I/O (сеть, файлы, БД) | `asyncio` или `ThreadPoolExecutor` |
| Тяжёлые вычисления CPU (парсинг, математика) | `ProcessPoolExecutor` (`multiprocessing`) |

## Единый интерфейс `concurrent.futures`

```python
from concurrent.futures import ProcessPoolExecutor, ThreadPoolExecutor, as_completed

def fetch_url(url: str) -> str:
    return f"OK: {url}"

def cpu_heavy(n: int) -> int:
    return sum(i * i for i in range(n))

# 1. Пул потоков для I/O
with ThreadPoolExecutor(max_workers=8) as pool:
    futures = [pool.submit(fetch_url, f"https://example.com/{i}") for i in range(4)]
    for future in as_completed(futures):
        print(future.result())

# 2. Пул процессов для CPU (на Windows обязательно внутри if __name__ == "__main__":)
if __name__ == "__main__":
    with ProcessPoolExecutor() as pool:
        results = list(pool.map(cpu_heavy, [100_000, 200_000]))
```
