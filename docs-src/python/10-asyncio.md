---
title: Асинхронность: async/await, TaskGroup и таймауты
category: Продвинутое
order: 10
tags: async, await, asyncio, TaskGroup, timeout, to_thread
---

# Асинхронность: `async`/`await`, `TaskGroup` и таймауты

`asyncio` позволяет выполнять множество I/O-операций конкурентно в одном потоке без создания тяжёлых OS-потоков.

## Конкурентный запуск через `asyncio.TaskGroup` (Python 3.11+)

`TaskGroup` автоматически отменяет все остальные задачи, если одна из них упала с исключением:

```python
import asyncio

async def fetch_pack(name: str, delay: float) -> str:
    await asyncio.sleep(delay)
    return f"Пакет {name} готов"

async def main() -> None:
    async with asyncio.TaskGroup() as tg:
        t1 = tg.create_task(fetch_pack("kotlin", 0.2))
        t2 = tg.create_task(fetch_pack("sql", 0.15))

    print(t1.result(), "|", t2.result())

asyncio.run(main())
```

## Таймауты и запуск блокирующего кода

```python
import time

def blocking_hash(data: str) -> int:
    time.sleep(0.1)
    return hash(data)

async def run_safe() -> str:
    try:
        async with asyncio.timeout(1.0):
            # Вынос синхронной блокирующей функции в пул потоков:
            h = await asyncio.to_thread(blocking_hash, "rudocs")
            return f"hash={h}"
    except TimeoutError:
        return "Таймаут"
```
