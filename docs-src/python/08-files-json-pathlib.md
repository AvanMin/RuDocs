---
title: Файлы, pathlib, JSON и CSV
category: Стандартная библиотека
order: 8
tags: pathlib, Path, json, csv, utf-8, files
---

# Файлы, `pathlib`, `json` и `csv`

Модуль `pathlib` заменяет устаревшие `os.path.join()` объектно-ориентированным API.

## Работа с путями и файлами через `Path`

```python
from pathlib import Path

docs_dir = Path("docs-src") / "kotlin"
md_files = sorted(docs_dir.rglob("*.md"))

out_file = Path("build/summary.txt")
out_file.parent.mkdir(parents=True, exist_ok=True)
out_file.write_text("Готово\n", encoding="utf-8")

content = out_file.read_text(encoding="utf-8")
```

> На Windows всегда явно указывайте `encoding="utf-8"`, иначе Python может использовать системную кодировку `cp1251`.

## Чтение и запись JSON

```python
import json
from pathlib import Path

data = {"lang": "kotlin", "chapters": 28, "tags": ["основы", "android"]}

# ensure_ascii=False сохраняет кириллицу читаемой без \u0410...
json_str = json.dumps(data, ensure_ascii=False, indent=2)
Path("meta.json").write_text(json_str, encoding="utf-8")

loaded = json.loads(Path("meta.json").read_text(encoding="utf-8"))
```

## Потоковая обработка больших файлов

```python
with Path("huge.log").open("r", encoding="utf-8") as f:
    for line in f:  # читает построчно, не загружая весь файл в RAM
        if "ERROR" in line:
            print(line.rstrip())
```
