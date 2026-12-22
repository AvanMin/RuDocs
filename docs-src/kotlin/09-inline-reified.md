---
title: Inline-функции, reified и создание DSL
category: Функции и DSL
order: 12
tags: inline, noinline, crossinline, reified, dsl, DslMarker
---

# `inline`-функции, `reified` и создание DSL

Модификатор `inline` указывает компилятору встроить байткод функции и переданных ей лямбд прямо в место вызова. Это устраняет создание лишних объектов-функций и открывает доступ к `reified`-типам.

## `inline` и `reified` (сохранение типа generic в рантайме)

Из-за стирания типов на JVM (Type Erasure) внутри обычной функции нельзя написать `value is T` или `T::class.java`. С `inline` и `reified` это работает:

```kotlin
inline fun <reified T> List<*>.filterByType(): List<T> =
    filterIsInstance<T>()

inline fun <reified T : Any> parseJsonPlaceholder(json: String): String {
    return "Парсим ${T::class.simpleName} из $json"
}
```

## `noinline` и `crossinline`

- `noinline` — запрещает инлайнить конкретный лямбда-параметр (например, если её нужно сохранить в переменную).
- `crossinline` — разрешает передать лямбду в другой контекст выполнения (например, внутрь `Runnable`), запрещая нелокальный `return`.

```kotlin
inline fun runAsync(crossinline task: () -> Unit, noinline onDone: () -> Unit) {
    Thread {
        task() // здесь нельзя сделать return из внешней функции
        onDone()
    }.start()
}
```

## Типобезопасный DSL с `Lambda with Receiver`

Лямбда с получателем `HtmlBuilder.() -> Unit` делает `this` внутри блока ссылкой на `HtmlBuilder`:

```kotlin
@DslMarker
annotation class DocDsl

@DocDsl
class SectionBuilder(val title: String) {
    private val items = mutableListOf<String>()
    fun item(text: String) { items += text }
    override fun toString() = "$title: $items"
}

fun section(title: String, block: SectionBuilder.() -> Unit): SectionBuilder =
    SectionBuilder(title).apply(block)

val built = section("Основы Kotlin") {
    item("Null Safety")
    item("Корутины")
}
```
