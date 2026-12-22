---
title: Равенство (== vs ===) и выражения this
category: Основы
order: 8
tags: equality, equals, ===, this, qualified-this
---

# Равенство (`==` vs `===`) и выражения `this`

## Структурное (`==`) и ссылочное (`===`) равенство

В Kotlin оператор `==` переведён в вызов `equals()`, а не сравнивает ссылки как в Java!

| Оператор | Что проверяет | Поведение с `null` |
| --- | --- | --- |
| `a == b` | Структурное равенство (`a?.equals(b) ?: (b === null)`) | Безопасен для `null`, не бросит NPE |
| `a != b` | Обратное к `a == b` | Безопасен для `null` |
| `a === b` | Ссылочное равенство (указывают ли на один объект в памяти) | Сравнивает ссылки напрямую |
| `a !== b` | Обратное к `a === b` | Сравнивает ссылки напрямую |

```kotlin
val s1 = String("Kotlin".toCharArray())
val s2 = String("Kotlin".toCharArray())

println(s1 == s2)   // true  (одинаковое содержимое)
println(s1 === s2)  // false (два разных объекта в куче)
```

> Особенность JVM: для чисел `Int` в диапазоне `-128..127` упаковка `Int?` кешируется JVM, поэтому `100 === 100` может дать `true`, а `1000 === 1000` для `Int?` вернёт `false`. Всегда сравнивайте числа через `==`.

### Равенство чисел с плавающей точкой (IEEE 754)

При статическом типе `Float`/`Double` оператор `==` следует стандарту IEEE 754 (`NaN == NaN` равно `false`, `-0.0 == 0.0` равно `true`). При сравнении через `Any` или `Comparable` используется `equals()`, где `Double.NaN.equals(Double.NaN)` равно `true`.

## Выражения `this` и квалифицированный `this@label`

Внутри вложенных классов или лямбд с получателем (extension lambdas) может быть несколько областей видимости `this`:

```kotlin
class Outer { // неявная метка @Outer
    inner class Inner { // неявная метка @Inner
        fun Int.extensionMethod() { // получатель Int — метка @extensionMethod
            val a = this@Outer         // ссылка на экземпляр Outer
            val b = this@Inner         // ссылка на экземпляр Inner
            val c = this               // ссылка на получателя Int (42)
            val d = this@extensionMethod // то же самое, что c

            val lambda = lambdaLabel@{ s: String ->
                val strReceiver = this@lambdaLabel // ошибка, если лямбда без receiver; в receiver-лямбде это String
                println("$a $b $c $d $s")
            }
            lambda("ok")
        }
    }
}
```
