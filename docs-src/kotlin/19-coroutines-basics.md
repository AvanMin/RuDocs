---
title: Основы корутин: suspend, launch и async
category: Корутины и Flow
order: 24
tags: coroutines, suspend, launch, async, await, coroutineScope
---

# Основы корутин: `suspend`, `launch` и `async`

Корутины (`kotlinx.coroutines`) — лёгковесные приостанавливаемые вычисления. В одном потоке могут работать тысячи корутин без блокировки UI или потоков ОС.

## `suspend`-функции

Модификатор `suspend` означает, что функция может приостановить выполнение (например, на сетевом запросе или чтении SQLite), освободив поток, а затем возобновиться с той же точки.

```kotlin
import kotlinx.coroutines.*

suspend fun fetchArticleTitle(id: String): String {
    delay(100) // неблокирующая пауза
    return "Статья $id"
}
```

## `launch` vs `async`

- **`launch`** — запускает корутину «fire-and-forget», возвращает `Job` (для управления и ожидания завершения через `join()`).
- **`async`** — запускает корутину, которая возвращает результат `Deferred<T>`, получаемый через `.await()`.

```kotlin
suspend fun loadScreenData(): Pair<String, Int> = coroutineScope {
    // Обе задачи выполняются параллельно!
    val titleDeferred = async { fetchArticleTitle("kt-1") }
    val countDeferred = async {
        delay(120)
        28
    }

    titleDeferred.await() to countDeferred.await()
}
```

## Почему важен `coroutineScope`

`coroutineScope { ... }` реализует **структурированную конкурентность**:
1. Не завершится, пока не закончатся все дочерние корутины внутри блока.
2. Если одна дочерняя корутина упадёт с исключением, остальные дочерние корутины автоматически отменяются.

> `runBlocking` блокирует текущий поток и применяется только в функции `main()` или в тестах — никогда не вызывайте его на Main-потоке Android.
