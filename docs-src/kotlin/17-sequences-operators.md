---
title: Последовательности (Sequence) vs Iterable
category: Коллекции и Generics
order: 22
tags: Sequence, asSequence, Iterable, lazy, generateSequence
---

# Последовательности (`Sequence`) vs `Iterable`

Обычные методы коллекций (`Iterable`) работают **энергично (eagerly)**: каждый шаг (`filter`, `map`) проходит всю коллекцию и создаёт новый промежуточный список.

`Sequence<T>` работает **лениво (lazily)**: каждый элемент проходит всю цепочку преобразований по очереди, и вычисления останавливаются сразу, как только терминальная операция (`first`, `take`, `toList`) получила нужное.

## Сравнение порядка выполнения

```kotlin
val words = listOf("Основы", "ООП", "Корутины", "Compose", "Room")

// Sequence: проверит "Основы" (нет), "ООП" (нет), "Корутины" -> map -> take(1) и СТОП!
val firstLong = words.asSequence()
    .filter {
        println("filter: $it")
        it.length > 5
    }
    .map {
        println("map: $it")
        it.uppercase()
    }
    .take(2)
    .toList()
```

## Бесконечные последовательности (`generateSequence` и `sequence { yield(...) }`)

```kotlin
val powersOfTwo = generateSequence(1) { it * 2 }
    .takeWhile { it < 1000 }
    .toList() // [1, 2, 4, 8, 16, 32, 64, 128, 256, 512]

val fibonacci = sequence {
    var pair = 0 to 1
    while (true) {
        yield(pair.first)
        pair = pair.second to (pair.first + pair.second)
    }
}
val firstTenFib = fibonacci.take(10).toList()
```

> Правило: для коротких списков и 1–2 операций обычные коллекции быстрее (у `Sequence` есть накладные расходы на итераторы). Используйте `Sequence` для больших наборов данных или цепочек из 3+ шагов.
