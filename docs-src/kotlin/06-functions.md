---
title: Функции, аргументы по умолчанию, vararg и tailrec
category: Функции и DSL
order: 9
tags: fun, default-args, named-args, vararg, infix, tailrec, Unit
---

# Функции, параметры, `infix` и `tailrec`

## Объявление, `Unit` и однострочные функции

```kotlin
fun double(x: Int): Int = x * 2 // return-тип может выводиться для expression-body

// Для функций с телом в { ... } тип Unit можно не писать, а любой другой тип указывать обязательно
fun logMessage(text: String) {
    println(text)
}
```

## Аргументы по умолчанию, именованные параметры и `vararg`

```kotlin
fun formatHeader(
    title: String,
    level: Int = 1,
    prefix: String = "#"
): String = "${prefix.repeat(level)} $title"

// Именованные параметры можно передавать в любом порядке (обязательно после позиционных)
val h2 = formatHeader(title = "Корутины", level = 2)

fun collectTags(vararg items: String, uppercase: Boolean = false): List<String> =
    items.map { if (uppercase) it.uppercase() else it }

val extra = arrayOf("flow", "suspend")
val tags = collectTags("kotlin", *extra, uppercase = true) // * — spread-оператор
```

## Инфиксные функции (`infix`)

Требования: функция-член класса или расширение, ровно **1** параметр (не `vararg` и без значения по умолчанию). Приоритет `infix` ниже арифметических операторов, но выше `&&`/`||`:

```kotlin
infix fun Int.pow(exp: Int): Long {
    var res = 1L
    repeat(exp) { res *= this }
    return res
}

val eight = 2 pow 3 // 8
```

## Хвостовая рекурсия (`tailrec`)

Компилятор преобразует `tailrec`-функцию в цикл без риска `StackOverflowError`, если рекурсивный вызов является **последней** операцией:

```kotlin
tailrec fun findRoot(x: Double, eps: Double = 1e-10): Double {
    val next = 0.5 * (x + 2.0 / x)
    return if (kotlin.math.abs(x - next) < eps) next else findRoot(next, eps)
}
```
