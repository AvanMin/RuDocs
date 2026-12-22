---
title: Проверки типов (is), Smart Cast и приведение (as / as?)
category: Основы
order: 5
tags: is, as, smart-cast, type-erasure, cast
---

# Проверки типов (`is`), Smart Cast и приведение (`as` / `as?`)

## Проверка типа в рантайме (`is` / `!is`)

```kotlin
fun inspect(obj: Any) {
    if (obj is String) {
        println("Строка длиной ${obj.length}")
    }
    if (obj !is Int) {
        println("Не целое число")
    }
}
```

## Умное приведение (Smart Casts) и его ограничения

Компилятор Kotlin (особенно K2 начиная с 2.0) автоматически приводит тип переменной после проверки `is` или `!= null`, **если гарантировано, что значение не изменится между проверкой и использованием**:

| Объявление | Возможен ли Smart Cast? | Причина |
| --- | --- | --- |
| Локальный `val` | Да | Значение не может измениться |
| Локальный `var` | Да, если не захватывается изменяющей лямбдой | Компилятор отслеживает локальные изменения |
| `private val` без кастомного геттера | Да | Не может быть переопределено в другом модуле/наследнике |
| `open val` или свойство с кастомным `get()` | **Нет** | Каждый вызов геттера может вернуть другой объект |
| Изменяемое свойство класса `var` | **Нет** | Другой поток может изменить поле после проверки |

```kotlin
// Решение для var-свойства класса: скопировать в локальный val или использовать ?.let
class Holder {
    var payload: Any? = "Kotlin"

    fun printIfString() {
        val local = payload
        if (local is String) {
            println(local.uppercase())
        }
    }
}
```

## Явное приведение: небезопасное `as` и безопасное `as?`

```kotlin
val x: Any = 42
// val s: String = x as String // выбросит ClassCastException!
val safe: String? = x as? String // вернёт null без исключения
```

## Стирание типов (Type Erasure) и `*`

На JVM параметры generics стираются в рантайме, поэтому проверить `value is List<String>` напрямую нельзя — используйте звёздную проекцию:

```kotlin
fun handleCollection(value: Any) {
    if (value is List<*>) {
        value.forEach { println(it) }
    }
}
```
