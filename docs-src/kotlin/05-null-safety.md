---
title: Null Safety, оператор !!, filterNotNull и lateinit
category: Основы
order: 7
tags: null-safety, nullable, elvis, let, filterNotNull, lateinit
---

# Null Safety, `filterNotNull` и `lateinit`

Система типов Kotlin различает ссылки, которые могут хранить `null` (`String?`), и те, которые не могут (`String`), устраняя большинство `NullPointerException` ещё до запуска программы.

## Операторы безопасной работы с `null`

```kotlin
fun processUser(name: String?, tags: List<String?>) {
    // 1. Безопасный вызов (?.) и цепочка вызовов
    val upperLength: Int? = name?.trim()?.uppercase()?.length

    // 2. Элвис-оператор (?:) — значение по умолчанию или ранний выход (throw/return — тип Nothing)
    val validName: String = name?.takeIf { it.isNotBlank() } ?: "Аноним"

    // 3. Безопасное приведение типов (as?)
    val raw: Any = validName
    val strOrNull: String? = raw as? String

    // 4. Очистка коллекции от null-элементов
    val cleanTags: List<String> = tags.filterNotNull()

    println("$validName (${upperLength ?: 0}): $cleanTags $strOrNull")
}
```

## Оператор не-null утверждения (`!!`)

`b!!` возвращает значение `b` или выбрасывает `NullPointerException`, если `b == null`. В продакшн-коде предпочтительнее `requireNotNull(b) { "Понятное сообщение" }` или `?: error("...")`.

## Отложенная инициализация (`lateinit var`)

Позволяет объявить non-null свойство без инициализации в конструкторе (например, при DI или в `onCreate` Android Activity):

```kotlin
class ArticleActivity {
    lateinit var viewModel: String

    fun onCreate() {
        viewModel = "DocsViewModel"
    }

    fun safeCheck() {
        if (::viewModel.isInitialized) {
            println(viewModel)
        }
    }
}
```

Ограничения `lateinit`:
- только `var` (для `val` используйте `by lazy`);
- не в первичном конструкторе;
- без кастомных `get()` / `set()`;
- тип не может быть nullable и не может быть примитивом (`Int`, `Double`, `Boolean`).
