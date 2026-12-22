---
title: Измерение времени (kotlin.time) и AutoCloseable
category: Интероперабельность и Stdlib
order: 35
tags: Duration, TimeSource, measureTimedValue, AutoCloseable, use
---

# Измерение времени (`kotlin.time`) и `AutoCloseable`

## Типобезопасное время: `Duration` и `TimeSource`

Стандартная библиотека `kotlin.time` избавляет от путаницы между миллисекундами, секундами и наносекундами в `Long` (стабилизировано в Kotlin 1.6+, мультиплатформенно):

```kotlin
import kotlin.time.Duration
import kotlin.time.Duration.Companion.milliseconds
import kotlin.time.Duration.Companion.seconds
import kotlin.time.TimeSource
import kotlin.time.measureTimedValue

fun benchmarkSearch() {
    val timeout: Duration = 2.seconds + 500.milliseconds

    // Измерение длительности блока с возвратом результата:
    val (result, elapsed) = measureTimedValue {
        (1..100_000).sum()
    }
    println("Сумма: $result, время: ${elapsed.inWholeMilliseconds} мс (лимит: $timeout)")

    // Монотонный таймер (не зависит от перевода системных часов):
    val mark = TimeSource.Monotonic.markNow()
    // ... работа ...
    if (mark.elapsedNow() > timeout) {
        println("Превышен лимит времени")
    }
}
```

## Мультиплатформенный `AutoCloseable` и `.use {}`

Начиная с Kotlin 2.0 интерфейс `kotlin.AutoCloseable` и расширение `.use { ... }` доступны не только на JVM, но и в общем коде Kotlin Multiplatform:

```kotlin
class TempCursor : AutoCloseable {
    fun readRow() = "Строка 1"
    override fun close() {
        println("Ресурс закрыт")
    }
}

fun readSafely(): String = TempCursor().use { cursor ->
    cursor.readRow()
}
```
