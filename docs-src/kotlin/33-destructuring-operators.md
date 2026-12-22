---
title: Деструктуризация и полная таблица перегрузки операторов
category: Функции и DSL
order: 13
tags: destructuring, componentN, operator, plus, compareTo, invoke
---

# Деструктуризация и перегрузка операторов

## Деструктурирующие объявления (`Destructuring`)

Деструктуризация разворачивает объект в несколько переменных с помощью функций `operator fun component1()`, `component2()`, ...

```kotlin
data class SearchMatch(val docId: String, val score: Double, val snippet: String)

fun showMatch(match: SearchMatch) {
    // Неиспользуемые поля пропускаем через _ (component2 не вызовется)
    val (id, _, text) = match
    println("$id: $text")
}

// Деструктуризация в циклах Map и лямбдах
fun iterate(map: Map<String, Int>) {
    for ((key, value) in map) {
        println("$key -> $value")
    }
    map.forEach { (key, _) -> println(key) }
}
```

## Полная таблица перегрузки операторов (`operator fun`)

### Унарные и инкремент/декремент

| Выражение | Вызываемая функция |
| --- | --- |
| `+a` / `-a` / `!a` | `a.unaryPlus()` / `a.unaryMinus()` / `a.not()` |
| `a++` / `a--` | `a.inc()` / `a.dec()` (возвращают новое значение, не мутируют!) |

### Бинарные, сравнение и доступ по индексу

| Выражение | Вызываемая функция |
| --- | --- |
| `a + b` / `a - b` / `a * b` / `a / b` / `a % b` | `plus` / `minus` / `times` / `div` / `rem` |
| `a..b` / `a..<b` | `a.rangeTo(b)` / `a.rangeUntil(b)` |
| `a in b` / `a !in b` | `b.contains(a)` / `!b.contains(a)` |
| `a[i]` / `a[i, j]` | `a.get(i)` / `a.get(i, j)` |
| `a[i] = v` | `a.set(i, v)` |
| `a(x, y)` | `a.invoke(x, y)` |
| `a += b` | `a.plusAssign(b)` (или `a = a.plus(b)`, если `plusAssign` нет) |
| `a > b`, `a <= b` | `a.compareTo(b) > 0`, `a.compareTo(b) <= 0` |
