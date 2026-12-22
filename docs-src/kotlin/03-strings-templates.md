---
title: Строки, шаблоны и Multi-dollar интерполяция (Kotlin 2.1)
category: Основы
order: 4
tags: String, templates, trimIndent, trimMargin, multi-dollar, buildString
---

# Строки, шаблоны и Multi-dollar интерполяция

Тип `String` в Kotlin неизменяем (`immutable`). Доступ к символам осуществляется по индексу `s[i]`, а перебор — через `for (ch in s)`.

## Escaped-строки и многострочные (raw) строки

```kotlin
val escaped = "Первая строка\nВторая строка\tс табуляцией"

// Тройные кавычки не обрабатывают \n и не требуют экранировать кавычки
val sql = """
    SELECT id, title
    FROM docs
    WHERE lang_id = 'kotlin'
    ORDER BY sort_order ASC;
""".trimIndent() // убирает общий минимальный отступ слева
```

Для явного маркера левой границы используйте `trimMargin()` (по умолчанию `|`):

```kotlin
val text = """
    |Строка 1
    |  Строка 2 с отступом
""".trimMargin()
```

## Строковые шаблоны и Multi-dollar интерполяция (`$$"..."`)

```kotlin
val lang = "Kotlin"
val version = 2.1
println("Язык: $lang, следующая: ${version + 0.1}")
```

### Новинка Kotlin 2.1: Multi-dollar string interpolation (Preview)

Когда в строке много буквальных символов `$` (например, JSON Schema, SQL, Regex или Bash-скрипты), префикс из нескольких `$` задаёт, сколько знаков доллара запускают подстановку:

```kotlin
val tableName = "docs"
val regexPattern = $$"""^\d+$$""" // оба $$ в конце трактуются как литерал $ (в данном случае один $ в конце: $$"..." требует $$ для интерполяции)

val jsonSchema = $$"""
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "title": "$${tableName}"
}
""".trimIndent()
```

> В обычной строке `"""..."""` символ `$` нужно было бы писать как `${'$'}`. Префикс `$$` делает одиночный `$` обычным текстом, а подстановку запускает только `$$name` или `$${expr}`.

## Эффективная сборка строк (`buildString`)

```kotlin
fun formatCatalog(items: List<String>): String = buildString {
    appendLine("# Каталог")
    items.forEachIndexed { idx, name ->
        appendLine("${idx + 1}. $name")
    }
}
```
