---
title: Условия, match/case, циклы и enumerate/zip
category: Основы
order: 2
tags: if, match, case, for, while, enumerate, zip
---

# Условия, `match/case`, циклы и `enumerate`/`zip`

## Условия и тернарное выражение

```python
score = 88
status = "Зачёт" if score >= 60 else "Пересдача"

if 90 <= score <= 100:  # цепные сравнения поддерживаются из коробки
    grade = "A"
elif score >= 75:
    grade = "B"
else:
    grade = "C"
```

## Структурный `match / case` (Python 3.10+)

```python
def handle_command(cmd: list[str]) -> str:
    match cmd:
        case ["open", doc_id]:
            return f"Открываем {doc_id}"
        case ["search", *terms] if terms:
            return f"Поиск: {' '.join(terms)}"
        case ["quit" | "exit"]:
            return "Выход"
        case _:
            return "Неизвестная команда"
```

## Циклы `for`, `enumerate`, `zip` и `else`

```python
langs = ["Python", "Kotlin", "SQL"]
versions = ["3.12", "2.1", "3.46"]

# Индекс + элемент
for idx, lang in enumerate(langs, start=1):
    print(f"{idx}. {lang}")

# Параллельный обход нескольких последовательностей
for lang, ver in zip(langs, versions, strict=True):
    print(f"{lang} v{ver}")

# Блок else у цикла выполнится, только если цикл НЕ был прерван через break
for item in langs:
    if item == "Rust":
        break
else:
    print("Rust не найден в списке")
```
