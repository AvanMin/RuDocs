---
title: Вложенные (Nested), внутренние (Inner) классы и Type Aliases
category: ООП
order: 19
tags: nested, inner, anonymous, typealias
---

# Вложенные, внутренние классы и `typealias`

## Вложенные (`Nested`) vs Внутренние (`inner`) классы

По умолчанию класс внутри другого класса в Kotlin является **статическим вложенным** (как `static class` в Java) и **не хранит** скрытой ссылки на внешний объект.

Чтобы получить доступ к членам внешнего класса (и защититься от случайных утечек памяти в Android избегать `inner` без необходимости), добавьте модификатор `inner`:

```kotlin
class Outer {
    private val secret = 42

    // Статический вложенный класс — не видит secret и не держит ссылку на Outer
    class Nested {
        fun foo() = "Вложенный класс"
    }

    // Внутренний класс — держит ссылку на экземпляр Outer
    inner class Inner {
        fun foo() = "Секрет внешнего класса: $secret"
    }
}

fun demo() {
    val n = Outer.Nested().foo()       // создаётся без экземпляра Outer
    val i = Outer().Inner().foo()      // требует экземпляр Outer
}
```

## Анонимные внутренние классы (`object : ...`)

```kotlin
interface ClickCallback {
    fun onClick()
}

fun register(cb: ClickCallback) = cb.onClick()

val run = register(object : ClickCallback {
    override fun onClick() = println("Нажатие!")
})
```

## Псевдонимы типов (`typealias`)

`typealias` задаёт альтернативное имя существующему типу, не создавая новый класс в рантайме (в отличие от `value class`):

```kotlin
typealias ArticleIndex = Map<String, List<String>>
typealias ClickHandler = (articleId: String, isLongPress: Boolean) -> Unit

class Library {
    private val index: ArticleIndex = emptyMap()
    fun onSelect(handler: ClickHandler) {
        handler("kotlin-1", false)
    }
}
```
