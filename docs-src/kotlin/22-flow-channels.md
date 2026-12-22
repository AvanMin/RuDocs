---
title: Flow, StateFlow, SharedFlow и Channel
category: Корутины и Flow
order: 27
tags: Flow, StateFlow, SharedFlow, Channel, debounce, flatMapLatest
---

# `Flow`, `StateFlow`, `SharedFlow` и `Channel`

`Flow<T>` — асинхронный реактивный поток, последовательно испускающий значения.

## Холодный `Flow` vs Горячие `StateFlow` / `SharedFlow`

| Тип | Поведение | Типичная роль |
| --- | --- | --- |
| `Flow<T>` | **Холодный:** запускается заново для каждого `collect` | Чтение из БД, сетевые потоки, поиск |
| `StateFlow<T>` | **Горячий:** всегда хранит текущее `value` и отдаёт его новым подписчикам | UI-состояние экрана в `ViewModel` |
| `SharedFlow<T>` | **Горячий:** рассылает события всем активным подписчикам (без обязательного начального значения) | Одноразовые события (Toast, навигация) |

## Операторы `Flow` (пример живого поиска)

```kotlin
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.flow.*

fun buildSearchStream(
    queries: Flow<String>,
    searchDb: suspend (String) -> List<String>
): Flow<List<String>> = queries
    .debounce(250)                 // ждём паузу ввода 250 мс
    .map { it.trim() }
    .distinctUntilChanged()        // не повторять одинаковый запрос
    .flatMapLatest { q ->          // отменить предыдущий поиск при новом вводе
        flow { emit(if (q.isEmpty()) emptyList() else searchDb(q)) }
    }
    .catch { emit(emptyList()) }
    .flowOn(Dispatchers.IO)        // всё выше выполняется на IO
```

## Каналы (`Channel`) для одноразовых событий

В отличие от `SharedFlow`, `Channel` гарантирует доставку события ровно одному получателю и буферизует их, если экран временно пересоздаётся:

```kotlin
sealed interface UiEvent {
    data class ShowMessage(val text: String) : UiEvent
}

val events = Channel<UiEvent>(Channel.BUFFERED)
// Отправка: events.send(UiEvent.ShowMessage("Сохранено"))
// Чтение в UI: events.receiveAsFlow().collect { ... }
```
