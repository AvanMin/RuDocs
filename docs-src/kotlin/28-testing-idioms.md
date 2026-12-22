---
title: Тестирование и главные идиомы Kotlin
category: Интероперабельность и Stdlib
order: 36
tags: testing, kotlin-test, runTest, idioms, best-practices
---

# Тестирование и главные идиомы Kotlin

## Юнит-тесты с `kotlin.test` и корутинами (`runTest`)

`runTest` из библиотеки `kotlinx-coroutines-test` мгновенно прокручивает виртуальное время для `delay()`, не заставляя тесты ждать реальные секунды.

```kotlin
import kotlinx.coroutines.delay
import kotlinx.coroutines.test.runTest
import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertTrue

class SearchEngineTest {
    @Test
    fun `поиск возвращает релевантные статьи`() = runTest {
        delay(5_000) // выполнится мгновенно на виртуальном времени!
        val results = listOf("Корутины", "Flow")
        assertEquals(2, results.size)
        assertTrue("Flow" in results)
    }
}
```

## Шпаргалка главных идиом Kotlin

1. **Предпочитайте `val` и иммутабельные коллекции** (`List`, `Map`, `data class` с `copy()`).
2. **Используйте expression-body** для простых функций: `fun isValid() = count > 0`.
3. **Заменяйте сложные `if-else` цепочки на `when`** (особенно с `sealed`-типами).
4. **Ранний возврат с Элвис-оператором:** `val user = currentUser ?: return`.
5. **Не пишите `!!`** — используйте `?.`, `?:`, `let` или `requireNotNull`.
6. **Используйте `buildString` / `buildList` / `buildMap`** вместо создания изменяемых коллекций вручную и возврата наружу.
7. **Используйте именованные аргументы**, если у функции 2+ булевых флага или много параметров одного типа.
8. **В Android** храните состояние экрана в одном `StateFlow<UiState>`, собирайте его через `collectAsStateWithLifecycle()` и держите `CoroutineScope` в `viewModelScope`.
