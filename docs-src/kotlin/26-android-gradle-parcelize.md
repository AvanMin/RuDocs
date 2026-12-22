---
title: Gradle Kotlin DSL, libs.versions.toml, Parcelize и WorkManager
category: Kotlin для Android
order: 31
tags: android, gradle, kotlin-dsl, toml, parcelize, workmanager
---

# Gradle Kotlin DSL, `libs.versions.toml`, `@Parcelize` и `WorkManager`

## Version Catalog (`gradle/libs.versions.toml`)

```toml
[versions]
kotlin = "2.1.0"
coroutines = "1.10.1"
serialization = "1.8.0"

[libraries]
kotlinx-coroutines-android = { group = "org.jetbrains.kotlinx", name = "kotlinx-coroutines-android", version.ref = "coroutines" }
kotlinx-serialization-json = { group = "org.jetbrains.kotlinx", name = "kotlinx-serialization-json", version.ref = "serialization" }

[plugins]
kotlin-android = { id = "org.jetbrains.kotlin.android", version.ref = "kotlin" }
kotlin-parcelize = { id = "org.jetbrains.kotlin.plugin.parcelize", version.ref = "kotlin" }
kotlin-serialization = { id = "org.jetbrains.kotlin.plugin.serialization", version.ref = "kotlin" }
```

## Модуль приложения (`app/build.gradle.kts`)

```kotlin
plugins {
    alias(libs.plugins.kotlin.android)
    alias(libs.plugins.kotlin.parcelize)
    alias(libs.plugins.kotlin.serialization)
}

android {
    compileSdk = 35
    defaultConfig {
        minSdk = 24
        targetSdk = 35
    }
    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }
}

kotlin {
    jvmToolchain(17)
}

dependencies {
    implementation(libs.kotlinx.coroutines.android)
    implementation(libs.kotlinx.serialization.json)
}
```

## `@Parcelize` для передачи моделей между экранами

```kotlin
import android.os.Parcelable
import kotlinx.parcelize.Parcelize

@Parcelize
data class ArticleArgs(
    val langId: String,
    val articleId: String
) : Parcelable
```

## Фоновые задачи с `CoroutineWorker` (`WorkManager`)

Для гарантированного выполнения в фоне (даже после перезапуска приложения):

```kotlin
class SyncDocsWorker(
    context: android.content.Context,
    params: androidx.work.WorkerParameters
) : androidx.work.CoroutineWorker(context, params) {

    override suspend fun doWork(): Result {
        return try {
            // обновление локального индекса
            Result.success()
        } catch (e: Exception) {
            Result.retry()
        }
    }
}
```
