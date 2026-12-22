---
title: Классы, порядок инициализации, свойства и видимость
category: ООП
order: 14
tags: class, constructor, init, getter, setter, backing-property, visibility
---

# Классы, порядок инициализации, свойства и видимость

## Первичный конструктор и порядок инициализации

Во время создания экземпляра блоки `init` и инициализаторы свойств выполняются **строго в порядке их объявления сверху вниз**:

```kotlin
class Article(
    val id: String,
    var title: String,
    category: String = "Общее"
) {
    val firstProp = "1. Категория: ${category.trim()}".also(::println)

    init {
        println("2. Первый блок init для $id")
        require(id.isNotBlank()) { "id не может быть пустым" }
    }

    val secondProp = "3. Длина заголовка: ${title.length}".also(::println)

    // Вторичный конструктор обязан делегировать первичному через this(...)
    // и выполняется ПОСЛЕ всех блоков init!
    constructor(title: String) : this(
        id = title.lowercase().replace(" ", "-"),
        title = title
    ) {
        println("4. Тело вторичного конструктора")
    }
}
```

## Backing Field (`field`) и Backing Property (`_items`)

```kotlin
class ProgressTracker {
    var percent: Int = 0
        set(value) {
            field = value.coerceIn(0, 100) // field обращается к полю памяти, без рекурсии
        }

    // Паттерн Backing Property: изменяемый внутри, read-only снаружи
    private val _history = mutableListOf<Int>()
    val history: List<Int>
        get() = _history

    fun record() { _history += percent }
}
```

## Полная таблица модификаторов видимости

| Модификатор | На верхнем уровне файла | Внутри класса / интерфейса |
| --- | --- | --- |
| `public` (по умолчанию) | Видно везде | Видно везде, где виден класс |
| `private` | Видно только внутри этого `.kt`-файла | Видно только внутри этого класса (в отличие от Java, не видно из того же пакета) |
| `protected` | Не применимо | Видно внутри класса и его подклассов (не видно из того же пакета!) |
| `internal` | Видно внутри одного модуля сборки | Видно везде внутри того же модуля, где виден класс |
