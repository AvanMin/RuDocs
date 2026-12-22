---
title: Object, Data Object, Companion Object и делегирование (by)
category: ООП
order: 18
tags: object, data-object, companion, delegation, by, lazy, observable, map
---

# `object`, `data object`, `companion` и делегирование (`by`)

## Синглтоны: `object`, `data object` и `companion object`

Начиная с Kotlin 1.9 используйте `data object` для синглтонов в `sealed`-иерархиях — компилятор сгенерирует аккуратный `toString()` (просто имя объекта без `@hashCode`) и `equals`/`hashCode`:

```kotlin
sealed interface Status {
    data object Loading : Status
    data object Empty : Status
}

class DocParser private constructor(val strict: Boolean) {
    companion object Factory {
        fun default(): DocParser = DocParser(strict = false)
    }
}
```

## Делегирование реализации интерфейса (`by`)

```kotlin
interface DocsStorage {
    fun count(): Int
    fun clear()
}

class LoggingStorage(private val inner: DocsStorage) : DocsStorage by inner {
    override fun clear() {
        println("Очистка хранилища...")
        inner.clear()
    }
}
```

## Делегированные свойства (`lazy`, `observable`, `vetoable`, `by map`)

```kotlin
import kotlin.properties.Delegates

class Settings(configMap: Map<String, Any?>) {
    // 1. Ленивая потокобезопасная инициализация (по умолчанию LazyThreadSafetyMode.SYNCHRONIZED)
    val heavyIndex: Map<String, Int> by lazy { mapOf("kotlin" to 1) }

    // 2. Наблюдение за изменением
    var currentLang: String by Delegates.observable("kotlin") { _, old, new ->
        println("$old -> $new")
    }

    // 3. Валидация перед записью (если лямбда вернёт false — новое значение отбросится)
    var fontSize: Int by Delegates.vetoable(16) { _, _, new -> new in 10..32 }

    // 4. Чтение значений прямо из Map по имени свойства!
    val theme: String by configMap
}
```
