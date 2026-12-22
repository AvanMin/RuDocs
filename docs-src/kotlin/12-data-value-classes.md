---
title: Data Class и Inline Value Class
category: ООП
order: 16
tags: data-class, copy, destructuring, value-class, JvmInline
---

# `data class` и `value class`

## `data class` — модели данных без шаблонного кода

Для `data class` компилятор автоматически генерирует:
- `equals()` и `hashCode()` (по свойствам из первичного конструктора);
- `toString()` в читаемом формате;
- `copy()` для иммутабельного обновления;
- `component1()`, `component2()`, ... для деструктуризации.

```kotlin
data class LanguagePack(
    val id: String,
    val name: String,
    val version: String,
    val isDownloaded: Boolean = false
)

fun demo() {
    val kotlinPack = LanguagePack("kotlin", "Kotlin", "2.1")
    val installed = kotlinPack.copy(isDownloaded = true)

    val (id, name, ver) = installed
    println("$id: $name v$ver")
}
```

> Важно: свойства, объявленные внутри тела `data class` (а не в первичном конструкторе), **не участвуют** в `equals`, `hashCode` и `copy`.

## Inline `value class` (`@JvmInline`)

Позволяет создавать типобезопасные обёртки вокруг примитивов/строк **без аллокации лишнего объекта** в рантайме (в байткоде используется базовое значение):

```kotlin
@JvmInline
value class ArticleId(val raw: String) {
    init {
        require(raw.isNotBlank()) { "ArticleId не должен быть пустым" }
    }
}

@JvmInline
value class LanguageId(val raw: String)

fun openArticle(lang: LanguageId, article: ArticleId) {
    // Перепутать порядок аргументов на этапе компиляции невозможно!
    println("${lang.raw} / ${article.raw}")
}
```
