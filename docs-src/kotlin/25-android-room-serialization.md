---
title: Room (SQLite) и kotlinx.serialization в Android
category: Kotlin для Android
order: 30
tags: android, room, sqlite, kotlinx-serialization, dao, json
---

# Room (SQLite) и `kotlinx.serialization` в Android

## Локальная БД с Room + Coroutines + `Flow`

Room генерирует типобезопасный SQL-код на этапе компиляции (через KSP).

```kotlin
import androidx.room.*
import kotlinx.coroutines.flow.Flow

@Entity(tableName = "articles")
data class ArticleEntity(
    @PrimaryKey val id: String,
    val title: String,
    val contentMd: String,
    val isLearned: Boolean = false
)

@Dao
interface ArticleDao {
    @Query("SELECT * FROM articles ORDER BY title ASC")
    fun observeAll(): Flow<List<ArticleEntity>>

    @Upsert
    suspend fun upsertAll(items: List<ArticleEntity>)

    @Query("UPDATE articles SET isLearned = :learned WHERE id = :id")
    suspend fun setLearned(id: String, learned: Boolean)
}
```

## Типобезопасный JSON с `kotlinx.serialization`

Не использует медленную рефлексию в рантайме — сериализаторы генерируются компилятором Kotlin:

```kotlin
import kotlinx.serialization.*
import kotlinx.serialization.json.Json

@Serializable
data class DocPackageDto(
    val id: String,
    val title: String,
    @SerialName("sort_order") val sortOrder: Int = 0,
    val tags: List<String> = emptyList()
)

val jsonConfig = Json {
    ignoreUnknownKeys = true
    prettyPrint = true
}

fun parsePackage(raw: String): DocPackageDto =
    jsonConfig.decodeFromString<DocPackageDto>(raw)
```
