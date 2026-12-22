---
title: Символы (Char), логический тип и массивы (Array)
category: Основы
order: 3
tags: Char, Boolean, Array, IntArray, contentEquals, primitives
---

# Символы (`Char`), логический тип и массивы (`Array`)

## Логический тип (`Boolean`)

Тип `Boolean` принимает значения `true` или `false`. На JVM nullable-тип `Boolean?` упаковывается в объект `java.lang.Boolean`.

Встроенные операции:
- `||` — ленивое логическое ИЛИ (второй операнд не вычисляется, если первый `true`);
- `&&` — ленивое логическое И (второй операнд не вычисляется, если первый `false`);
- `!` — отрицание.

## Символы (`Char`)

Символ заключается в одинарные кавычки `'A'`. В отличие от Java/C, в Kotlin `Char` **не является числом** — напрямую присвоить `Char` переменной `Int` нельзя.

```kotlin
val letter: Char = 'K'
val unicodeChar: Char = '\u042F' // 'Я'

// Преобразование цифры-символа в число:
val digitChar = '7'
val digitInt: Int = digitChar.digitToInt() // 7 (безопасная альтернатива устаревшему toInt())
```

## Массивы (`Array<T>` и примитивные массивы)

В Kotlin используйте массивы только когда этого требует низкоуровневый API или производительность (в остальных случаях предпочтительнее `List`).

### Создание массивов

```kotlin
// 1. Из значений
val names = arrayOf("Kotlin", "Java")

// 2. Пустой массив заданного размера с null
val empty = arrayOfNulls<String>(3) // [null, null, null]

// 3. Через фабрику с индексом
val squares = Array(5) { i -> (i * i).toString() } // ["0", "1", "4", "9", "16"]
```

### Специализированные массивы без упаковки (boxing)

Для примитивов используйте `IntArray`, `LongArray`, `DoubleArray`, `ByteArray` и т.д. — они напрямую транслируются в `int[]`, `long[]`, `double[]`, `byte[]` на JVM:

```kotlin
val bytes = byteArrayOf(0xCA.toByte(), 0xFE.toByte())
val ints = IntArray(4) { it * 10 } // [0, 10, 20, 30]
```

### Сравнение массивов

Оператор `==` для массивов сравнивает **ссылки** (как в Java), а не содержимое! Для сравнения элементов используйте `contentEquals` и `contentDeepEquals`:

```kotlin
val a = intArrayOf(1, 2, 3)
val b = intArrayOf(1, 2, 3)

println(a == b)             // false (разные ссылки!)
println(a.contentEquals(b)) // true (одинаковое содержимое)
```
