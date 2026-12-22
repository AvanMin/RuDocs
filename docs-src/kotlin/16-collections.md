---
title: Коллекции (List, Set, Map) и операции над ними
category: Коллекции и Generics
order: 21
tags: List, Set, Map, filter, map, groupBy, associateBy
---

# Коллекции (`List`, `Set`, `Map`) и операции над ними

В Kotlin коллекции разделены на **неизменяемые для чтения** (`List`, `Set`, `Map`) и **изменяемые** (`MutableList`, `MutableSet`, `MutableMap`).

## Создание и базовые операции

```kotlin
val readOnly = listOf("Основы", "ООП", "Корутины")
val mutable = mutableListOf("Python", "SQL")
mutable += "Kotlin"

val tags = setOf("kotlin", "android", "kotlin") // уникальные: ["kotlin", "android"]
val versions = mapOf("kotlin" to "2.1", "python" to "3.12")
```

## Трансформация, фильтрация и группировка

```kotlin
data class Doc(val id: String, val category: String, val minutes: Int, val learned: Boolean)

val docs = listOf(
    Doc("1", "Основы", 5, true),
    Doc("2", "ООП", 10, false),
    Doc("3", "Async", 18, false)
)

// Фильтрация и преобразование
val unlearnedTitles = docs
    .filter { !it.learned }
    .sortedByDescending { it.minutes }
    .map { it.id }

// Группировка в Map<String, List<Doc>>
val byCategory = docs.groupBy { it.category }

// Быстрый индекс по ключу (Map<String, Doc>)
val byId = docs.associateBy { it.id }

// Разделение на два списка по условию
val (done, todo) = docs.partition { it.learned }

// Агрегация
val totalMinutes = docs.sumOf { it.minutes }
val hasLongArticle = docs.any { it.minutes > 15 }
```

## Безопасная работа с `Map` и `buildList` / `buildMap`

```kotlin
val config = buildMap<String, String> {
    put("theme", "dark")
    put("lang", "kotlin")
}

val lang = config.getOrDefault("lang", "python")
```
