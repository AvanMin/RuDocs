---
title: Opt-in API (@RequiresOptIn) и совместимость с Java
category: Интероперабельность и Stdlib
order: 34
tags: RequiresOptIn, OptIn, SubclassOptInRequired, JvmStatic, JvmOverloads, platform-types
---

# Opt-in API и совместимость с Java

## Механизм Opt-in (`@RequiresOptIn` и `@OptIn`)

Библиотеки (например, `kotlinx.coroutines` или Jetpack Compose) используют `@RequiresOptIn` для пометки экспериментальных или хрупких API:

```kotlin
@RequiresOptIn(
    message = "Экспериментальный API индексации, может измениться.",
    level = RequiresOptIn.Level.ERROR
)
@Retention(AnnotationRetention.BINARY)
@Target(AnnotationTarget.CLASS, AnnotationTarget.FUNCTION)
annotation class ExperimentalSearchApi

@ExperimentalSearchApi
fun rebuildFuzzyIndex() { /* ... */ }

// 1. Локальное согласие на использование:
@OptIn(ExperimentalSearchApi::class)
fun initSearch() {
    rebuildFuzzyIndex()
}
```

Начиная с **Kotlin 2.1**, можно требовать opt-in только при **наследовании/реализации** публичного класса или интерфейса через `@SubclassOptInRequired(...)` (вызов методов остаётся без предупреждений).

## Совместимость Kotlin ↔ Java

### Аннотации для удобного вызова Kotlin-кода из Java

| Аннотация | Зачем нужна в Java |
| --- | --- |
| `@JvmStatic` | Делает метод в `object`/`companion object` настоящим `static` методом в Java |
| `@JvmOverloads` | Генерирует перегрузки методов в Java для параметров со значениями по умолчанию |
| `@JvmField` | Открывает свойство как обычное поле Java без геттера/сеттера |
| `@JvmName("custom")` | Меняет имя сгенерированного метода/класса (спасает от конфликта сигнатур generics) |
| `@Throws(IOException::class)` | Добавляет `throws IOException` в байткод для Java-вызывающих |

### Платформенные типы (`String!`)

Когда Kotlin вызывает Java-метод без аннотаций `@Nullable` / `@NotNull`, компилятор не знает, может ли вернуться `null`, и отображает тип как **`String!`** (platform type). Правило: всегда сразу присваивайте результат из Java в явно типизированную `val s: String?` (если возможен `null`) или `val s: String` (тогда Kotlin вставит проверку на `null` сразу на границе вызова).
