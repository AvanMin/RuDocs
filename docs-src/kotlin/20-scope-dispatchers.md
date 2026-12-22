---
title: CoroutineScope, Job, SupervisorJob и Dispatchers
category: Корутины и Flow
order: 25
tags: CoroutineScope, Job, SupervisorJob, Dispatchers, withContext
---

# `CoroutineScope`, `Job`, `SupervisorJob` и `Dispatchers`

Каждая корутина выполняется в своём `CoroutineContext`, который включает `Job`, `CoroutineDispatcher` и опционально `CoroutineName` / `CoroutineExceptionHandler`.

## Диспетчеры (`Dispatchers`)

| Диспетчер | Назначение |
| --- | --- |
| `Dispatchers.Main` | UI-поток (Android Main Thread, обновление Compose/Views) |
| `Dispatchers.IO` | Блокирующий ввод-вывод: файлы, SQLite, сеть (пул потоков) |
| `Dispatchers.Default` | Интенсивные вычисления: сортировка, парсинг больших JSON, криптография |
| `Dispatchers.Unconfined` | Не привязан к конкретному потоку (в продакшне почти не используется) |

## Переключение контекста через `withContext`

```kotlin
class DocsRepository {
    suspend fun readFromDisk(path: String): String = withContext(Dispatchers.IO) {
        // выполняется в IO-пуле, а результат вернётся в вызывающий контекст (например, Main)
        "Содержимое $path"
    }
}
```

## `Job` vs `SupervisorJob`

- В обычном `Job` ошибка в одном ребёнке отменяет родителя и всех «братьев».
- В **`SupervisorJob`** (и `supervisorScope`) ошибка в одной дочерней корутине **не отменяет** остальные дочерние корутины. Именно `SupervisorJob` используют в `viewModelScope` в Android!

```kotlin
val appScope = CoroutineScope(SupervisorJob() + Dispatchers.Default)

fun syncWidgets() {
    appScope.launch {
        // Если эта корутина упадёт, вторая продолжит работать
    }
    appScope.launch {
        // Независимая задача
    }
}
```
