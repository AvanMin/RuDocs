---
title: Scope-функции (let, run, with, apply, also)
category: Коллекции и Generics
order: 23
tags: let, run, with, apply, also, takeIf, takeUnless
---

# Scope-функции: `let`, `run`, `with`, `apply`, `also`

Scope-функции создают временную область видимости вокруг объекта и делают код компактнее. Они различаются двумя параметрами: как обращаться к объекту (`this` или `it`) и что возвращается (сам объект или результат лямбды).

## Сводная таблица

| Функция | Контекст | Возвращает | Когда применять |
| --- | --- | --- | --- |
| `let` | `it` | Результат лямбды | Null-проверка (`x?.let { ... }`) и преобразование значения |
| `apply` | `this` | **Сам объект** | Конфигурация объекта при создании (Builder-стиль) |
| `also` | `it` | **Сам объект** | Побочные действия: логирование, валидация в цепочке |
| `run` | `this` | Результат лямбды | Настройка объекта + вычисление результата |
| `with` | `this` | Результат лямбды | Группировка вызовов на существующем non-null объекте |

## Практические примеры

```kotlin
data class RequestConfig(var url: String = "", var timeoutMs: Long = 3000)

fun buildConfig(rawUrl: String?): RequestConfig? {
    return rawUrl?.trim()
        ?.takeIf { it.startsWith("https://") }
        ?.let { safeUrl ->
            RequestConfig().apply {
                url = safeUrl
                timeoutMs = 5000
            }
        }
        ?.also { cfg ->
            println("Создана конфигурация для ${cfg.url}")
        }
}
```

## `takeIf` и `takeUnless`

- `x.takeIf { условие }` возвращает `x`, если условие истинно, иначе `null`.
- `x.takeUnless { условие }` возвращает `x`, если условие ложно, иначе `null`.
