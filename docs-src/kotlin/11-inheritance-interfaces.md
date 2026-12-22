---
title: Наследование, абстрактные классы и интерфейсы
category: ООП
order: 15
tags: inheritance, open, abstract, interface, override
---

# Наследование, абстрактные классы и интерфейсы

Все классы и методы в Kotlin по умолчанию являются **`final`** — наследоваться от них и переопределять их нельзя без явного ключевого слова `open` (или `abstract`).

## `open`, `abstract` и `override`

```kotlin
abstract class BaseRepository(val dbName: String) {
    abstract fun loadCount(): Int

    open fun describe(): String = "Репозиторий $dbName"
}

class SqliteRepository : BaseRepository("rudocs.db") {
    override fun loadCount(): Int = 42

    override fun describe(): String = "${super.describe()} [FTS5]"
}
```

## Интерфейсы со свойствами и реализацией по умолчанию

В Kotlin интерфейсы могут содержать методы с реализацией и абстрактные свойства (но не могут хранить состояние в backing field).

```kotlin
interface Searchable {
    val indexName: String
    fun search(query: String): List<String>

    fun supportsEmptyQuery(): Boolean = false
}

interface Cacheable {
    fun clearCache()
    fun supportsEmptyQuery(): Boolean = true
}

class DocEngine : Searchable, Cacheable {
    override val indexName: String = "docs_fts"

    override fun search(query: String): List<String> = listOf(query)

    override fun clearCache() { /* ... */ }

    // Разрешение конфликта одинаковых методов по умолчанию:
    override fun supportsEmptyQuery(): Boolean = super<Searchable>.supportsEmptyQuery()
}
```
