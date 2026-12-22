---
title: Переменные, числа, беззнаковые типы и побитовые операции
category: Основы
order: 2
tags: val, var, const, Int, Long, Float, Double, UInt, boxing, bitwise
---

# Переменные, числа и беззнаковые типы

В Kotlin на уровне синтаксиса всё представлено объектами, но компилятор автоматически использует примитивные типы JVM (`int`, `long`, `double`) для non-null переменных, устраняя накладные расходы на память.

## `val`, `var` и `const val`

| Объявление | Изменяемость | Особенности |
| --- | --- | --- |
| `val` | Неизменяемая ссылка (read-only) | Значение может вычисляться в рантайме; само содержимое мутабельного объекта можно менять |
| `var` | Изменяемая переменная | Можно переназначать новое значение совместимого типа |
| `const val` | Константа времени компиляции | Только top-level или внутри `object` / `companion object`; только примитивы и `String` |

```kotlin
const val APP_VERSION = "2.1.0"

fun main() {
    val language = "Kotlin"      // String выведен автоматически
    var progress: Int = 10       // явный тип
    progress += 15
    println("$language: $progress%")
}
```

## Целочисленные и вещественные типы (точные диапазоны)

| Тип | Бит | Диапазон / точность (IEEE 754) | Суффикс / пример |
| --- | --- | --- | --- |
| `Byte` | 8 | `-128 .. 127` | `val b: Byte = 127` |
| `Short` | 16 | `-32 768 .. 32 767` | `val s: Short = 32_000` |
| `Int` | 32 | `-2 147 483 648 .. 2 147 483 647` | `val i = 1_000_000` |
| `Long` | 64 | `-2^63 .. 2^63 - 1` | `val l = 1_000_000L` |
| `Float` | 32 | ~6–7 десятичных знаков точности | `val f = 3.14f` |
| `Double` | 64 | ~15–16 десятичных знаков точности | `val d = 3.1415926535` |

### Отсутствие неявного расширения и деление целых чисел

В Kotlin **нет автоматического преобразования** `Int` в `Long` или `Double`:

```kotlin
val a: Int = 5
val b: Long = a.toLong()          // требуется явный вызов toLong()
val intDiv = 5 / 2                // 2 (дробная часть отбрасывается)
val realDiv = 5 / 2.toDouble()    // 2.5
```

### Представление на JVM и упаковка (`Int?`)

Nullable-ссылка (`Int?`) или generic (`List<Int>`) упаковываются в `java.lang.Integer`. На JVM числа в диапазоне `-128..127` кешируются:

```kotlin
val a: Int = 1000
val boxedA: Int? = a
val anotherBoxedA: Int? = a

println(boxedA == anotherBoxedA)   // true  (одинаковое значение)
println(boxedA === anotherBoxedA)  // false (разные объекты в памяти!)
```

## Беззнаковые целые числа (`UByte`, `UShort`, `UInt`, `ULong`)

Стабильны с Kotlin 1.5, реализованы как inline `value class` без лишних аллокаций:

```kotlin
val uByte: UByte = 255u
val uInt: UInt = 4_000_000_000u
val uLong: ULong = 100uL
```

## Полный набор побитовых операций (для `Int` и `Long`)

```kotlin
val x = 0b0010_1100
val shl = x shl 2    // сдвиг влево (<<)
val shr = x shr 2    // арифметический сдвиг вправо с сохранением знака (>>)
val ushr = x ushr 2  // логический беззнаковый сдвиг вправо (>>>)
val and = x and 0x0F // побитовое И (&)
val or = x or 0x01   // побитовое ИЛИ (|)
val xor = x xor 0xFF // исключающее ИЛИ (^)
val inv = x.inv()    // побитовая инверсия (~)
```
