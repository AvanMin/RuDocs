---
title: Sealed-иерархии и Enum-классы
category: ООП
order: 17
tags: sealed, sealed-interface, enum, when, state
---

# `sealed`-иерархии и `enum class`

## `sealed class` и `sealed interface`

Запечатанные (`sealed`) классы и интерфейсы ограничивают набор всех возможных наследников рамками текущего модуля/пакета. Благодаря этому компилятор проверяет полноту ветвлений в `when` без `else`.

```kotlin
sealed interface LoadState<out T> {
    data object Idle : LoadState<Nothing>
    data object Loading : LoadState<Nothing>
    data class Content<T>(val items: List<T>) : LoadState<T>
    data class Failure(val reason: String, val retryable: Boolean = true) : LoadState<Nothing>
}

fun renderUi(state: LoadState<String>): String = when (state) {
    LoadState.Idle -> "Ожидание"
    LoadState.Loading -> "Загрузка из базы..."
    is LoadState.Content -> "Загружено элементов: ${state.items.size}"
    is LoadState.Failure -> "Ошибка: ${state.reason}"
}
```

## Перечисления (`enum class`)

`enum` в Kotlin может иметь свойства, методы и реализовывать интерфейсы. Начиная с Kotlin 1.9 предпочтительно использовать `.entries` вместо `.values()` (не создаёт новый массив при каждом обращении).

```kotlin
enum class ThemeMode(val labelRu: String, val isDark: Boolean) {
    DARK("Тёмная", true),
    LIGHT("Светлая", false);

    fun toggle(): ThemeMode = if (this == DARK) LIGHT else DARK
}

fun listThemes() {
    for (mode in ThemeMode.entries) {
        println("${mode.name}: ${mode.labelRu}")
    }
}
```
