---
title: datetime (zoneinfo), logging, argparse и secrets
category: Стандартная библиотека
order: 13
tags: datetime, zoneinfo, logging, argparse, secrets, hashlib
---

# `datetime` (`zoneinfo`), `logging`, `argparse` и `secrets`

## Работа со временем и часовыми поясами (`zoneinfo`)

Начиная с Python 3.9 часовые пояса IANA встроены через модуль `zoneinfo`. Всегда храните время как **timezone-aware** (`datetime` с `tzinfo`, предпочтительно UTC):

```python
from datetime import datetime, timedelta, timezone
from zoneinfo import ZoneInfo

now_utc = datetime.now(timezone.utc)
moscow_time = now_utc.astimezone(ZoneInfo("Europe/Moscow"))
next_week = now_utc + timedelta(days=7)

iso = now_utc.isoformat()
parsed = datetime.fromisoformat(iso)
```

## Логирование (`logging`) вместо `print()`

```python
import logging

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s [%(levelname)s] %(name)s: %(message)s",
)
logger = logging.getLogger("rudocs.indexer")
logger.info("Индексация завершена: %d статей", 72)
```

## Безопасная генерация токенов (`secrets`)

Для паролей, ключей и токенов используйте `secrets`, а не `random`:

```python
import hashlib
import secrets

token = secrets.token_urlsafe(32)
digest = hashlib.sha256(b"RuDocs").hexdigest()
```
