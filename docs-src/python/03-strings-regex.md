---
title: Строки, срезы и регулярные выражения (re)
category: Основы
order: 3
tags: str, slicing, split, join, regex, re
---

# Строки, срезы и регулярные выражения (`re`)

Строки в Python неизменяемы (`str`) и хранятся в Unicode.

## Срезы и частые методы

```python
text = "  Kotlin & Python  "
cleaned = text.strip().lower()          # "kotlin & python"
words = cleaned.replace("&", "").split() # ['kotlin', 'python']
joined = " | ".join(words)               # "kotlin | python"

# Проверка префикса/суффикса и удаление в Python 3.9+
filename = "article.md"
slug = filename.removesuffix(".md")       # "article"
is_md = filename.endswith((".md", ".txt"))
```

## Регулярные выражения (`re`)

Для регулярных выражений всегда используйте raw-строки `r"..."`, чтобы не экранировать `\d`, `\s`, `\w`.

```python
import re

pattern = re.compile(r"(?P<lang>[a-z]+)-(?P<num>\d+)", re.IGNORECASE)
match = pattern.search("Статья: kotlin-28 готово")

if match:
    print(match.group("lang"), match.group("num"))  # kotlin 28

# Замена и поиск всех вхождений
tags = re.findall(r"#([\wа-яё-]+)", "Изучаем #kotlin и #coroutines-flow")
normalized = re.sub(r"\s+", " ", "много   пробелов").strip()
```
