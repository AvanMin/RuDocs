---
title: Условия, when (Guard conditions), циклы и переходы
category: Основы
order: 6
tags: if, when, guard-conditions, for, while, break, continue, return
---

# Условия, `when`, циклы и переходы

## `if` как выражение

```kotlin
val max = if (a > b) {
    println("Выбран a")
    a
} else {
    b
}
```

## Выражение `when` и Guard Conditions (Kotlin 2.1)

Когда `when` используется как выражение (его результат присваивается или возвращается), ветки должны быть **исчерпывающими** (покрывать все возможные случаи через `else` или `sealed`/`enum`).

```kotlin
sealed interface Response {
    data class Ok(val code: Int, val body: String) : Response
    data class Error(val code: Int) : Response
}

// Guard conditions (Kotlin 2.1 Preview): дополнительное условие `if` прямо в ветке с субъектом!
fun describeResponse(res: Response): String = when (res) {
    is Response.Ok if res.body.isEmpty() -> "Пустой ответ (${res.code})"
    is Response.Ok -> "Данные: ${res.body}"
    is Response.Error if res.code >= 500 -> "Серверная ошибка ${res.code}"
    is Response.Error -> "Клиентская ошибка ${res.code}"
}
```

## Циклы `for`, прогрессии и итераторы

`for` работает с любым объектом, у которого есть метод `iterator()` (массивы, коллекции, диапазоны):

```kotlin
for (i in 1..5) print("$i ")       // 1 2 3 4 5
for (i in 1..<5) print("$i ")      // 1 2 3 4 (открытый сверху диапазон)
for (i in 6 downTo 0 step 2) print("$i ") // 6 4 2 0

val items = listOf("a", "b", "c")
for (i in items.indices) {
    println("$i: ${items[i]}")
}
```

## Метки (`@label`) и нелокальные `break` / `continue`

```kotlin
outer@ for (i in 1..5) {
    for (j in 1..5) {
        if (j == 3) continue@outer // переход к следующей итерации внешнего цикла
        if (i == 4 && j == 2) break@outer
    }
}

// В Kotlin 2.1 (Preview) break и continue поддерживаются также внутри inline-лямбд (например, forEach):
fun findFirstPositive(nums: List<Int>): Int? {
    for (n in nums) {
        run {
            if (n <= 0) return@run // локальный возврат из лямбды run
        }
        if (n > 0) return n        // нелокальный возврат из всей функции findFirstPositive
    }
    return null
}
```
