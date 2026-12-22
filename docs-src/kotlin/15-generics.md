---
title: Обобщения (Generics), out / in и where
category: Коллекции и Generics
order: 20
tags: generics, variance, out, in, star-projection, where
---

# Обобщения (Generics): `out`, `in` и `where`

Generics позволяют писать универсальные классы и функции с проверкой типов на этапе компиляции.

## Ограничения типов (`:` и `where`)

```kotlin
fun <T : Comparable<T>> maxOfTwo(a: T, b: T): T = if (a >= b) a else b

// Несколько ограничений через where
fun <T> serializeIfValid(item: T): String where T : CharSequence, T : Comparable<T> {
    return item.toString()
}
```

## Вариантность: `out` (ковариантность) и `in` (контравариантность)

Удобное мнемоническое правило: **Producer = `out`**, **Consumer = `in`**.

- `out T` — тип `T` только **возвращается** (читается). Поэтому `Source<String>` является подтипом `Source<Any>`.
- `in T` — тип `T` только **принимается** в параметры. Поэтому `Sink<Any>` является подтипом `Sink<String>`.

```kotlin
interface Producer<out T> {
    fun get(): T
}

interface Consumer<in T> {
    fun accept(item: T)
}

fun demoVariance(strProducer: Producer<String>, anyConsumer: Consumer<Any>) {
    val anyProducer: Producer<Any> = strProducer     // безопасно благодаря out
    val strConsumer: Consumer<String> = anyConsumer  // безопасно благодаря in
    strConsumer.accept(anyProducer.get().toString())
}
```

## Звёздная проекция (`*`)

Используется, когда конкретный тип параметра не важен (аналог `List<?>` в Java):

```kotlin
fun printSize(items: List<*>) {
    println("Элементов: ${items.size}")
}
```
