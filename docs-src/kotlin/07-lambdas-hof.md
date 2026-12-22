---
title: Лямбды, функции высшего порядка и SAM
category: Функции и DSL
order: 10
tags: lambda, hof, it, sam, fun-interface, closure
---

# Лямбды, функции высшего порядка и SAM

В Kotlin функции можно хранить в переменных, передавать в параметры и возвращать из других функций.

## Синтаксис лямбда-выражений

- Если лямбда — **последний аргумент** функции, её можно вынести за круглые скобки (trailing lambda).
- Если у лямбды **один параметр**, его можно не объявлять, используя неявное имя `it`.
- Неиспользуемый параметр принято называть `_`.

```kotlin
val multiply: (Int, Int) -> Int = { a, b -> a * b }

fun processItems(items: List<String>, onMatch: (String) -> Unit) {
    items.filter { it.startsWith("K") }
        .forEach { onMatch(it) }
}

fun main() {
    processItems(listOf("Kotlin", "Java", "Ktor")) { item ->
        println("Найдено: $item")
    }

    val map = mapOf("kt" to "Kotlin", "py" to "Python")
    map.forEach { (_, name) -> println(name) }
}
```

## Ссылки на функции (`::`)

```kotlin
fun isEven(n: Int) = n % 2 == 0

val evens = listOf(1, 2, 3, 4).filter(::isEven)
```

## Функциональные интерфейсы (`fun interface` / SAM)

Если интерфейс имеет ровно один абстрактный метод (Single Abstract Method), его можно инстанцировать лямбдой:

```kotlin
fun interface OnArticleClickListener {
    fun onClick(articleId: String)
}

fun setListener(listener: OnArticleClickListener) {
    listener.onClick("kotlin-coroutines")
}

// Вызов через лямбду:
val setup = setListener { id -> println("Открыта статья: $id") }
```
