---
title: Введение в Kotlin и структура программы
category: Основы
order: 1
tags: intro, main, package, import, jvm, android
---

# Введение в Kotlin и структура программы

**Kotlin** — современный статически типизированный язык программирования от JetBrains, полностью совместимый с Java/JVM, а также компилируемый в Android (ART/DEX), JS, Wasm и Native (iOS/Desktop). С 2019 года Kotlin является **официальным приоритетным языком для Android-разработки**.

## Почему Kotlin удобен на практике

- **Безопасность типов и Null Safety:** защита от `NullPointerException` встроена прямо в систему типов.
- **Лаконичность:** меньше шаблонного кода (`data class`, вывод типов, свойства вместо геттеров/сеттеров).
- **100% совместимость с Java:** можно вызывать любой Java-код из Kotlin и наоборот.
- **Встроенная асинхронность:** корутины (`kotlinx.coroutines`) и потоки `Flow`.

## Первая программа и точка входа `main`

Точка в конце строки (`;`) в Kotlin не обязательна.

```kotlin
package dev.rudocs.kotlin.basics

import kotlin.math.PI

fun main() {
    println("Привет, Kotlin!")
    println("Число Пи ≈ $PI")
}
```

Начиная с Kotlin 1.3 параметр `args: Array<String>` в `main` можно опускать, если аргументы командной строки не используются:

```kotlin
fun main(args: Array<String>) {
    println("Аргументов передано: ${args.size}")
}
```

## Пакеты (`package`) и импорты (`import`)

- Пакет объявляется в первой строке файла. В отличие от Java, структура папок не обязана строго совпадать с именем пакета, хотя это рекомендуется.
- Псевдонимы импорта (`as`) помогают избежать конфликтов одинаковых имён:

```kotlin
import java.sql.Date as SqlDate
import java.util.Date as UtilDate

fun showDates() {
    val today = UtilDate()
    val sqlDate = SqlDate(today.time)
    println("$today -> $sqlDate")
}
```
