---
title: Исключения, use (AutoCloseable) и Result / runCatching
category: Интероперабельность и Stdlib
order: 32
tags: exceptions, try-catch, use, Result, runCatching, require, check
---

# Исключения, `use` и `Result` / `runCatching`

В Kotlin **нет checked exceptions** (обязательных `throws` в сигнатуре метода, как в Java).

## `try / catch` как выражение и автоматическое закрытие ресурсов (`use`)

```kotlin
import java.io.File

fun readFirstLine(file: File): String? {
    if (!file.exists()) return null
    // use гарантированно закроет reader даже при исключении (аналог try-with-resources)
    return file.bufferedReader().use { reader ->
        reader.readLine()
    }
}
```

## Предусловия: `require`, `check`, `error`

| Функция | Что бросает | Когда применять |
| --- | --- | --- |
| `require(cond) { msg }` | `IllegalArgumentException` | Проверка аргументов функции |
| `requireNotNull(val) { msg }` | `IllegalArgumentException` | Аргумент не должен быть `null` |
| `check(cond) { msg }` | `IllegalStateException` | Проверка состояния объекта |
| `error(msg)` | `IllegalStateException` | Недостижимая ветка или критическое состояние |

## Функциональная обработка ошибок (`Result` и `runCatching`)

```kotlin
fun parsePort(raw: String): Result<Int> = runCatching {
    val port = raw.trim().toInt()
    require(port in 1..65535) { "Порт вне диапазона: $port" }
    port
}

fun demoResult() {
    val port = parsePort("8080")
        .onSuccess { println("Порт валиден: $it") }
        .onFailure { println("Ошибка: ${it.message}") }
        .getOrDefault(80)
    println(port)
}
```

> Предупреждение: в корутинах не оборачивайте `suspend`-вызовы в обычный `runCatching`, не перебрасывая `CancellationException` — это может перехватить отмену корутины.
