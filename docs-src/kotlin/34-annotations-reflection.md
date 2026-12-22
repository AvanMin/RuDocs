---
title: Аннотации и рефлексия (Annotations & Reflection)
category: Интероперабельность и Stdlib
order: 33
tags: annotation, reflection, KClass, Target, Retention, use-site
---

# Аннотации и рефлексия

## Объявление и мета-аннотации

Аннотации прикрепляют метаданные к коду. Для настройки поведения аннотации используются мета-аннотации:

- `@Target` — к каким элементам можно применять (`CLASS`, `FUNCTION`, `PROPERTY`, `VALUE_PARAMETER` и т.д.).
- `@Retention` — где сохраняется (`SOURCE` — только в исходнике, `BINARY` — в `.class`/dex, `RUNTIME` — доступна через рефлексию; по умолчанию `RUNTIME`).
- `@Repeatable` — разрешает применять одну аннотацию многократно к одному элементу.
- `@MustBeDocumented` — включает аннотацию в сгенерированную документацию (Dokka).

```kotlin
@Target(AnnotationTarget.CLASS, AnnotationTarget.FUNCTION)
@Retention(AnnotationRetention.RUNTIME)
annotation class DocRoute(val path: String, val deprecatedIn: String = "")

@DocRoute(path = "/kotlin/basics")
class BasicsScreen
```

## Use-site targets (для свойств в конструкторе)

Одно свойство Kotlin в конструкторе генерирует на JVM сразу несколько элементов: поле, геттер, сеттер и параметр конструктора. Чтобы точно указать, куда повесить аннотацию (например, для Room, Dagger/Hilt или Jackson):

```kotlin
class UserForm(
    @field:Deprecated("Используйте displayName") val name: String,
    @get:JvmName("getUserAge") val age: Int
)
```

Доступные цели: `file`, `property`, `field`, `get`, `set`, `receiver`, `param`, `setparam`, `delegate`.

## Основы рефлексии (`kotlin-reflect`)

```kotlin
import kotlin.reflect.KClass

fun inspectClass(cls: KClass<*>) {
    println("Имя: ${cls.simpleName}, data=${cls.isData}, sealed=${cls.isSealed}")
}

// Ссылки на класс, функцию и свойство:
val kClass = BasicsScreen::class
val routeAnnotation = kClass.annotations.filterIsInstance<DocRoute>().firstOrNull()
```

> На Android избегайте тяжёлого `kotlin-reflect` в горячем коде — предпочитайте кодогенерацию на этапе компиляции (KSP, `kotlinx.serialization`, Room).
