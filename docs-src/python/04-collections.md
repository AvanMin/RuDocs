---
title: Списки, словари, множества и comprehensions
category: Структуры данных
order: 4
tags: list, dict, set, tuple, comprehension, defaultdict, Counter
---

# Списки, словари, множества и comprehensions

## `list`, `tuple`, `set`, `dict`

```python
# Список (изменяемый) и срез
langs = ["Python", "Kotlin", "SQL", "Git"]
reversed_langs = langs[::-1]

# Кортеж (неизменяемый, часто для возврата нескольких значений)
coords: tuple[int, int] = (10, 20)

# Словарь (сохраняет порядок добавления начиная с Python 3.7+)
versions = {"python": "3.12", "kotlin": "2.1"}
sql_ver = versions.get("sql", "не указана")
merged = versions | {"git": "2.45"}  # объединение словарей (Python 3.9+)

# Множества (уникальные элементы, O(1) проверка вхождения)
a = {"python", "kotlin", "sql"}
b = {"kotlin", "git"}
common = a & b     # {'kotlin'}
union = a | b
diff = a - b       # {'python', 'sql'}
```

## Comprehensions

```python
squares = [x * x for x in range(10) if x % 2 == 0]
lengths = {lang: len(lang) for lang in langs}
unique_letters = {ch.lower() for word in langs for ch in word}
```

## Полезные структуры из `collections`

```python
from collections import Counter, defaultdict

# Подсчёт частоты элементов
counts = Counter(["kotlin", "sql", "kotlin", "git", "kotlin"])
print(counts.most_common(2))  # [('kotlin', 3), ('sql', 1)]

# Словарь со значением по умолчанию (без проверок if key not in d)
grouped: dict[str, list[str]] = defaultdict(list)
grouped["kotlin"].append("Корутины")
grouped["kotlin"].append("Compose")
```
