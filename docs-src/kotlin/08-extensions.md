---
title: Функции-расширения и свойства-расширения
category: Функции и DSL
order: 11
tags: extension, receiver, this, nullable-receiver
---

# Функции-расширения и свойства-расширения

Расширения (Extensions) позволяют добавлять новую функциональность к существующим классам (включая классы Android SDK или `String`) без наследования и паттерна Decorator.

## Функции-расширения

```kotlin
fun String.toSlug(): String =
    lowercase()
        .trim()
        .replace(Regex("[^a-zа-яё0-9]+"), "-")
        .trim('-')

val slug = "Kotlin для Android 2.1!".toSlug() // "kotlin-для-android-2-1"
```

## Расширения для nullable-типов

```kotlin
fun String?.orPlaceholder(fallback: String = "Нет данных"): String =
    if (this.isNullOrBlank()) fallback else this.trim()

val title: String? = null
println(title.orPlaceholder("Без заголовка"))
```

## Свойства-расширения

У свойств-расширений нет backing field (поля памяти), поэтому можно определять только `get()`:

```kotlin
val <T> List<T>.lastIndexOrZero: Int
    get() = if (isEmpty()) 0 else size - 1
```

## Важные особенности

- Расширения разрешаются **статически** (по объявленному типу переменной, а не по фактическому типу объекта в рантайме).
- Если у класса уже есть метод с такой же сигнатурой, приоритет всегда у собственного метода класса.
- Расширения не видят `private` и `protected` членов расширяемого класса.
