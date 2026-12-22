---
title: Отмена корутин и обработка исключений
category: Корутины и Flow
order: 26
tags: cancellation, CancellationException, withTimeout, CoroutineExceptionHandler
---

# Отмена корутин и обработка исключений

Отмена корутины в Kotlin — **кооперативная**: корутина должна проверять флаг активности или вызывать стандартные `suspend`-функции (`delay`, `yield`, `ensureActive()`).

## Корректная поддержка отмены

```kotlin
suspend fun heavyLoop() = withContext(Dispatchers.Default) {
    for (i in 1..10_000) {
        ensureActive() // выбросит CancellationException, если Job отменён
        // полезная работа
    }
}
```

## Критическая ошибка с `catch (e: Exception)`

Если перехватить общее `Exception` внутри `suspend`-функции, можно случайно «проглотить» `CancellationException` и сломать отмену корутин!

```kotlin
suspend fun safeFetch(): Result<String> = try {
    delay(100)
    Result.success("OK")
} catch (e: CancellationException) {
    throw e // ОБЯЗАТЕЛЬНО пробрасывать CancellationException дальше!
} catch (e: Exception) {
    Result.failure(e)
}
```

## Таймауты (`withTimeout` и `withTimeoutOrNull`)

```kotlin
val result: String? = withTimeoutOrNull(1_500L) {
    delay(2_000L)
    "Успешно"
} // вернёт null по истечении 1.5 сек без исключения
```

## `NonCancellable` для очистки ресурсов в `finally`

Если нужно выполнить `suspend`-очистку в блоке `finally` уже отменяемой корутины:

```kotlin
try {
    // работа корутины
} finally {
    withContext(NonCancellable) {
        delay(50) // гарантированно выполнится даже при отмене
    }
}
```
