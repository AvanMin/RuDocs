import type { DocPracticeTask, DocQuizQuestion } from '../types/docs';

export const QUIZ_QUESTIONS: DocQuizQuestion[] = [
  // ======================== KOTLIN ========================
  {
    id: 'q-kt-intro-1',
    doc_id: 'kotlin-введение-в-kotlin-и-структура-программы',
    lang_id: 'kotlin',
    question: 'Как в Kotlin разрешить конфликт имён при импорте двух классов с одинаковым именем Date?',
    options: [
      'Использовать псевдоним импорта через ключевое слово as',
      'Импортировать оба класса через запятую',
      'Использовать директиву #alias перед package',
      'В Kotlin нельзя импортировать два класса с одинаковым именем',
    ],
    correct_index: 0,
    explanation:
      'Директива `import java.sql.Date as SqlDate` задаёт локальный псевдоним и позволяет использовать оба класса без длинных полных имён.',
  },
  {
    id: 'q-kt-numbers-1',
    doc_id: 'kotlin-переменные-числа-беззнаковые-типы-и-побитовые-операции',
    lang_id: 'kotlin',
    question: 'Что выведет этот код на JVM?',
    code_lang: 'kotlin',
    code_snippet: `val a: Int = 1000
val b1: Int? = a
val b2: Int? = a
println("\${b1 == b2} \${b1 === b2}")`,
    options: ['true true', 'true false', 'false false', 'Ошибку компиляции'],
    correct_index: 1,
    explanation:
      'Оператор `==` сравнивает значения (`true`), а `===` сравнивает ссылки на объекты. Nullable-тип `Int?` упаковывается в `Integer`, а JVM кеширует только диапазон `-128..127`.',
  },
  {
    id: 'q-kt-arrays-1',
    doc_id: 'kotlin-символы-char-логический-тип-и-массивы-array',
    lang_id: 'kotlin',
    question: 'Какой способ правильно сравнивает содержимое двух IntArray?',
    options: ['arr1 == arr2', 'arr1 === arr2', 'arr1.contentEquals(arr2)', 'arr1.equals(arr2)'],
    correct_index: 2,
    explanation:
      'У массивов на JVM оператор `==` (и `.equals()`) проверяет только ссылочное равенство. Для сравнения элементов используют `.contentEquals()` (или `.contentDeepEquals()` для вложенных массивов).',
  },
  {
    id: 'q-kt-strings-1',
    doc_id: 'kotlin-строки-шаблоны-и-multi-dollar-интерполяция-kotlin-2-1',
    lang_id: 'kotlin',
    question: 'Как в Kotlin 2.1 (Multi-dollar interpolation) сделать так, чтобы одиночный символ $ в raw-строке остался обычным текстом, а подстановка срабатывала только от $$?',
    options: [
      'Поставить два знака $$ перед открывающими кавычками: $$"""..."""',
      'Добавить аннотацию @RawDollar над переменной',
      'Использовать обратные кавычки вокруг строки',
      'Написать строку через StringBuilder',
    ],
    correct_index: 0,
    explanation:
      'Префикс `$$` перед строковым литералом задаёт порог в два доллара: одиночный `$` остаётся обычным текстом, а интерполяция срабатывает на `$$var` или `$${expr}`.',
  },
  {
    id: 'q-kt-casts-1',
    doc_id: 'kotlin-проверки-типов-is-smart-cast-и-приведение-as-as',
    lang_id: 'kotlin',
    question: 'Почему компилятор НЕ разрешит Smart Cast для свойства `open val item: Any`?',
    options: [
      'open-свойство может быть переопределено в наследнике с кастомным геттером, возвращающим разные типы',
      'Smart Cast работает только для примитивов',
      'Свойства с типом Any запрещено проверять через is',
      'В Kotlin Smart Cast работает только внутри блоков init',
    ],
    correct_index: 0,
    explanation:
      'Если свойство `open` или имеет кастомный `get()`, компилятор не может гарантировать, что между проверкой `is` и последующим обращением свойство вернёт то же значение.',
  },
  {
    id: 'q-kt-control-1',
    doc_id: 'kotlin-условия-when-guard-conditions-циклы-и-переходы',
    lang_id: 'kotlin',
    question: 'Что означает запись `is Response.Error if res.code >= 500 -> ...` в Kotlin 2.1?',
    options: [
      'Guard condition: ветка сработает только при совпадении типа И истинности условия if',
      'Синтаксическая ошибка: if нельзя писать в ветке when',
      'Обработчик исключений внутри when',
      'Асинхронная проверка ветки',
    ],
    correct_index: 0,
    explanation:
      'Guard conditions (новинка Kotlin 2.1) позволяют добавлять дополнительное булево условие `if` прямо в ветку `when` с субъектом.',
  },
  {
    id: 'q-kt-null-1',
    doc_id: 'kotlin-null-safety-оператор-filternotnull-и-lateinit',
    lang_id: 'kotlin',
    question: 'Что вернёт выражение `val len = name?.trim()?.length ?: 0`, если `name = null`?',
    options: ['null', '0', 'Выбросит NullPointerException', 'Не скомпилируется'],
    correct_index: 1,
    explanation:
      'Безопасный вызов `?.` при `name == null` сразу возвращает `null`, после чего Элвис-оператор `?:` подставляет значение справа (`0`).',
  },
  {
    id: 'q-kt-eq-1',
    doc_id: 'kotlin-равенство-vs-и-выражения-this',
    lang_id: 'kotlin',
    question: 'Как из метода внутреннего (`inner`) класса обратиться к экземпляру внешнего класса `Outer`?',
    options: ['outer.this', 'super.this', 'this@Outer', 'Outer.instance'],
    correct_index: 2,
    explanation:
      'Квалифицированное выражение `this@Outer` указывает на экземпляр внешнего класса с меткой `Outer`.',
  },
  {
    id: 'q-kt-fn-1',
    doc_id: 'kotlin-функции-аргументы-по-умолчанию-vararg-и-tailrec',
    lang_id: 'kotlin',
    question: 'Какое требование должно выполняться, чтобы модификатор `tailrec` оптимизировал рекурсию в цикл?',
    options: [
      'Рекурсивный вызов должен быть самой последней операцией функции',
      'Функция должна возвращать Unit',
      'Функция обязательно должна быть inline',
      'Функция должна принимать vararg',
    ],
    correct_index: 0,
    explanation:
      'Хвостовая рекурсия (`tailrec`) работает только тогда, когда после рекурсивного вызова не выполняется никаких дополнительных операций (даже сложения или `try/catch`).',
  },
  {
    id: 'q-kt-inline-1',
    doc_id: 'kotlin-inline-функции-reified-и-создание-dsl',
    lang_id: 'kotlin',
    question: 'Зачем нужен модификатор `reified` у generic-параметра `inline`-функции?',
    options: [
      'Чтобы сохранить информацию о типе T в рантайме (например, для T::class или is T)',
      'Чтобы сделать класс потокобезопасным',
      'Чтобы запретить наследование от класса',
      'Чтобы разрешить null в параметре типа',
    ],
    correct_index: 0,
    explanation:
      'Обычные generics на JVM стираются, но так как тело `inline`-функции встраивается в место вызова, компилятор знает конкретный тип `T` и подставляет его напрямую.',
  },
  {
    id: 'q-kt-classes-1',
    doc_id: 'kotlin-классы-порядок-инициализации-свойства-и-видимость',
    lang_id: 'kotlin',
    question: 'Что означает модификатор `private` у класса или функции на верхнем уровне файла `.kt`?',
    options: [
      'Доступно только внутри этого же .kt-файла',
      'Доступно во всём пакете',
      'Доступно во всём Gradle-модуле',
      'На верхнем уровне private запрещён',
    ],
    correct_index: 0,
    explanation:
      'Top-level объявления с модификатором `private` видны только внутри файла, где они объявлены (для видимости в пределах модуля используют `internal`).',
  },
  {
    id: 'q-kt-data-1',
    doc_id: 'kotlin-data-class-и-inline-value-class',
    lang_id: 'kotlin',
    question: 'Какие свойства `data class` участвуют в автоматически сгенерированных `equals()`, `hashCode()` и `copy()`?',
    options: [
      'Только свойства, объявленные в первичном конструкторе',
      'Все свойства класса, включая объявленные в теле',
      'Только var-свойства',
      'Только свойства с аннотацией @JvmField',
    ],
    correct_index: 0,
    explanation:
      'Компилятор учитывает в `equals`, `hashCode`, `toString`, `copy` и `componentN` исключительно свойства из первичного конструктора.',
  },
  {
    id: 'q-kt-sealed-1',
    doc_id: 'kotlin-sealed-иерархии-и-enum-классы',
    lang_id: 'kotlin',
    question: 'Почему в Kotlin 1.9+ для перебора всех элементов `enum` рекомендуют `.entries` вместо `.values()`?',
    options: [
      '.entries возвращает неизменяемый список без создания нового массива при каждом вызове',
      '.values() удалён из языка в Kotlin 2.0',
      '.entries автоматически сортирует элементы по алфавиту',
      '.entries работает только в корутинах',
    ],
    correct_index: 0,
    explanation:
      'Каждый вызов `.values()` аллоцирует новый массив-копию, а `.entries` возвращает предсозданный неизменяемый `EnumEntries<E>`.',
  },
  {
    id: 'q-kt-generics-1',
    doc_id: 'kotlin-обобщения-generics-out-in-и-where',
    lang_id: 'kotlin',
    question: 'Что означает модификатор вариантности `out` в `interface Producer<out T>`?',
    options: [
      'Ковариантность: тип T только возвращается (читается), и Producer<String> является подтипом Producer<Any>',
      'Контравариантность: тип T только принимается в аргументы',
      'Запрет на использование T в методах интерфейса',
      'Автоматическая сериализация T',
    ],
    correct_index: 0,
    explanation:
      'Правило «Producer = out, Consumer = in»: `out T` делает тип ковариантным и гарантирует, что `T` используется только в выходных позициях.',
  },
  {
    id: 'q-kt-coroutines-1',
    doc_id: 'kotlin-отмена-корутин-и-обработка-исключений',
    lang_id: 'kotlin',
    question: 'Что нужно сделать при перехвате `catch (e: Exception)` внутри `suspend`-функции?',
    options: [
      'Обязательно проверить/пробросить CancellationException дальше, чтобы не сломать отмену корутин',
      'Вызвать Thread.interrupt()',
      'Вернуть null вместо результата',
      'Ничего особенного, CancellationException не наследуется от Exception',
    ],
    correct_index: 0,
    explanation:
      '`CancellationException` является подклассом `IllegalStateException` → `Exception`. Если его «проглотить» в `catch (e: Exception)`, родительский scope не узнает об отмене.',
  },
  {
    id: 'q-kt-flow-1',
    doc_id: 'kotlin-flow-stateflow-sharedflow-и-channel',
    lang_id: 'kotlin',
    question: 'Какой оператор `Flow` отменяет предыдущий поиск при поступлении нового поискового запроса от пользователя?',
    options: ['flatMapConcat', 'flatMapLatest', 'debounce', 'distinctUntilChanged'],
    correct_index: 1,
    explanation:
      '`flatMapLatest` при получении нового элемента автоматически отменяет предыдущий внутренний `Flow` и запускает новый.',
  },
  {
    id: 'q-kt-android-vm-1',
    doc_id: 'kotlin-android-architecture-viewmodel-stateflow-и-lifecycle',
    lang_id: 'kotlin',
    question: 'Зачем в `stateIn(viewModelScope, SharingStarted.WhileSubscribed(5_000), ...)` передают задержку 5000 мс?',
    options: [
      'Чтобы поток не перезапускался при мгновенном повороте экрана, но останавливался при уходе приложения в фон',
      'Чтобы замедлить обновление UI на 5 секунд',
      'Чтобы кэшировать данные на диск каждые 5 секунд',
      'Это обязательный таймаут для ViewModel',
    ],
    correct_index: 0,
    explanation:
      'При смене конфигурации (поворот экрана) подписчик переподключается за доли секунды — таймаут 5 сек позволяет сохранить активный поток без лишнего перезапроса к БД/сети.',
  },
  {
    id: 'q-kt-compose-1',
    doc_id: 'kotlin-jetpack-compose-state-remember-и-side-effects',
    lang_id: 'kotlin',
    question: 'Какую функцию в Jetpack Compose следует использовать для подписки на `StateFlow` из `ViewModel`?',
    options: [
      'collectAsStateWithLifecycle()',
      'observeAsState()',
      'remember { flow.value }',
      'runBlocking { flow.first() }',
    ],
    correct_index: 0,
    explanation:
      '`collectAsStateWithLifecycle()` автоматически приостанавливает сбор потока, когда экран уходит в фон (`ON_STOP`), экономя ресурсы устройства.',
  },

  // ======================== PYTHON ========================
  {
    id: 'q-py-syntax-1',
    doc_id: 'python-синтаксис-переменные-аннотации-типов-и-f-строки',
    lang_id: 'python',
    question: 'Как в Python правильно проверить, что переменная `value` равна `None`?',
    options: ['if value is None:', 'if value == None:', 'if not value:', 'if isinstance(value, None):'],
    correct_index: 0,
    explanation:
      'По PEP 8 проверку на синглтон `None` всегда делают через оператор идентичности `is None`, а `if not value:` сработает также для `0`, `""` и `[]`.',
  },
  {
    id: 'q-py-match-1',
    doc_id: 'python-условия-match-case-циклы-и-enumerate-zip',
    lang_id: 'python',
    question: 'Когда выполняется блок `else:` после цикла `for` в Python?',
    options: [
      'Только если цикл завершился естественно и НЕ был прерван оператором break',
      'Только если цикл был прерван через break',
      'Всегда, если список был непустым',
      'Только при возникновении исключения',
    ],
    correct_index: 0,
    explanation:
      'Блок `for ... else:` полезен для сценариев поиска: он выполняется, когда искомый элемент не найден и `break` не сработал.',
  },
  {
    id: 'q-py-fn-1',
    doc_id: 'python-функции-args-kwargs-замыкания-и-декораторы',
    lang_id: 'python',
    question: 'Почему в Python опасно писать `def add_tag(tag: str, tags: list[str] = []):`?',
    options: [
      'Значение по умолчанию [] создаётся один раз при определении функции и будет общим для всех вызовов',
      'Списки вообще нельзя передавать в функции с type hints',
      'Это вызовет SyntaxError в Python 3.12',
      'Список будет автоматически отсортирован',
    ],
    correct_index: 0,
    explanation:
      'Изменяемый объект по умолчанию вычисляется однократно при создании функции. Используйте `tags: list[str] | None = None` и создавайте `[]` внутри тела.',
  },
  {
    id: 'q-py-dc-1',
    doc_id: 'python-ооп-dataclass-protocol-и-свойства',
    lang_id: 'python',
    question: 'Что даёт параметр `@dataclass(frozen=True, slots=True)`?',
    options: [
      'Запрещает изменение полей (генерируя __hash__) и экономит память за счёт __slots__',
      'Сериализует класс в JSON автоматически',
      'Делает все методы асинхронными',
      'Отключает наследование от object',
    ],
    correct_index: 0,
    explanation:
      '`frozen=True` делает экземпляр неизменяемым (и пригодным для ключей `dict`/`set`), а `slots=True` убирает словарь `__dict__` у каждого экземпляра.',
  },
  {
    id: 'q-py-async-1',
    doc_id: 'python-асинхронность-async-await-taskgroup-и-таймауты',
    lang_id: 'python',
    question: 'Как безопасно вызвать синхронную блокирующую функцию `hash_file()` внутри `async def`?',
    options: [
      'await asyncio.to_thread(hash_file)',
      'Просто hash_file() — asyncio сам переключит поток',
      'await hash_file()',
      'asyncio.sleep(0) перед вызовом',
    ],
    correct_index: 0,
    explanation:
      'Прямой вызов блокирующей функции заморозит весь event loop. `asyncio.to_thread()` выносит её в отдельный поток и возвращает `awaitable`.',
  },
  {
    id: 'q-py-gil-1',
    doc_id: 'python-потоки-процессы-и-concurrent-futures',
    lang_id: 'python',
    question: 'Какой пул лучше выбрать для тяжёлых CPU-вычислений в стандартном CPython?',
    options: ['ProcessPoolExecutor', 'ThreadPoolExecutor', 'asyncio.TaskGroup', 'threading.Timer'],
    correct_index: 0,
    explanation:
      'Из-за GIL потоки в CPython не выполняют Python-байткод параллельно на нескольких ядрах CPU — для CPU-bound задач используют процессы (`ProcessPoolExecutor`).',
  },

  // ======================== SQL / SQLITE ========================
  {
    id: 'q-sql-select-1',
    doc_id: 'sql-select-фильтрация-null-и-сортировка',
    lang_id: 'sql',
    question: 'Какой логический порядок выполнения частей SELECT-запроса верен?',
    options: [
      'FROM → WHERE → GROUP BY → HAVING → SELECT → ORDER BY → LIMIT',
      'SELECT → FROM → WHERE → ORDER BY → GROUP BY → HAVING',
      'FROM → SELECT → WHERE → GROUP BY → ORDER BY',
      'WHERE → FROM → GROUP BY → SELECT → LIMIT',
    ],
    correct_index: 0,
    explanation:
      'Именно поэтому алиас столбца, объявленный в `SELECT`, доступен в `ORDER BY`, но ещё не доступен в `WHERE`.',
  },
  {
    id: 'q-sql-join-1',
    doc_id: 'sql-объединения-таблиц-join-union-и-подзапросы',
    lang_id: 'sql',
    question: 'Почему для поиска несвязанных строк `NOT EXISTS` надёжнее `NOT IN (SELECT ...)`?',
    options: [
      'Если подзапрос вернёт хотя бы один NULL, NOT IN всегда вернёт пустой результат',
      'NOT IN запрещён в SQLite',
      'NOT EXISTS автоматически создаёт индекс на диске',
      'NOT IN работает только с числами',
    ],
    correct_index: 0,
    explanation:
      'В трёхзначной логике SQL выражение `x NOT IN (1, NULL)` эквивалентно `x != 1 AND x != NULL`, что даёт `UNKNOWN` и отфильтровывает все строки.',
  },
  {
    id: 'q-sql-window-1',
    doc_id: 'sql-cte-with-и-оконные-функции-window-functions',
    lang_id: 'sql',
    question: 'В чём главное отличие оконной функции `COUNT(*) OVER (PARTITION BY lang_id)` от `GROUP BY lang_id`?',
    options: [
      'Оконная функция сохраняет все исходные строки, добавляя вычисленное значение к каждой строке',
      'Оконная функция работает только с временными таблицами',
      'GROUP BY нельзя использовать вместе с ORDER BY',
      'Оконная функция удаляет дубликаты',
    ],
    correct_index: 0,
    explanation:
      'В отличие от агрегации с `GROUP BY`, оконные функции не схлопывают строки в одну итоговую запись.',
  },
  {
    id: 'q-sql-tx-1',
    doc_id: 'sql-транзакции-wal-режим-и-оптимизация-sqlite',
    lang_id: 'sql',
    question: 'Какой режим журналирования SQLite позволяет неблокирующее чтение параллельно с записью?',
    options: [
      'PRAGMA journal_mode = WAL;',
      'PRAGMA synchronous = OFF;',
      'PRAGMA foreign_keys = ON;',
      'PRAGMA temp_store = FILE;',
    ],
    correct_index: 0,
    explanation:
      'Write-Ahead Logging (`WAL`) хранит новые изменения в отдельном `-wal` файле, поэтому читатели не блокируют писателя и наоборот.',
  },
  {
    id: 'q-sql-fts5-1',
    doc_id: 'sql-полнотекстовый-поиск-fts5-и-bm25',
    lang_id: 'sql',
    question: 'Как правильно сортировать результаты FTS5 по функции релевантности `bm25()`?',
    options: [
      'ORDER BY bm25(docs_fts) ASC (меньшее значение = выше релевантность)',
      'ORDER BY bm25(docs_fts) DESC',
      'GROUP BY bm25(docs_fts)',
      'bm25() сортирует строки автоматически без ORDER BY',
    ],
    correct_index: 0,
    explanation:
      'В SQLite FTS5 функция `bm25()` возвращает отрицательные числа: чем меньше число (например, `-8.4` vs `-1.2`), тем лучше совпадение, поэтому нужна сортировка `ASC`.',
  },
  {
    id: 'q-sql-plan-1',
    doc_id: 'sql-explain-query-plan-и-миграции-схемы-бд',
    lang_id: 'sql',
    question: 'Что означает строка `SCAN docs` в выводе `EXPLAIN QUERY PLAN`?',
    options: [
      'Выполняется полный перебор всех строк таблицы без использования индекса',
      'Запрос успешно использовал покрывающий индекс',
      'Таблица заблокирована другой транзакцией',
      'Индекс перестраивается',
    ],
    correct_index: 0,
    explanation:
      '`SCAN` означает последовательное чтение всей таблицы. При большом числе строк стоит добавить подходящий индекс, чтобы увидеть `SEARCH ... USING INDEX`.',
  },

  // ======================== GIT ========================
  {
    id: 'q-git-switch-1',
    doc_id: 'git-ветки-создание-переключение-switch-и-удаление',
    lang_id: 'git',
    question: 'Какая современная команда создаёт новую ветку `feat/ui` и сразу переключает на неё?',
    options: ['git switch -c feat/ui', 'git branch feat/ui', 'git restore -b feat/ui', 'git init feat/ui'],
    correct_index: 0,
    explanation:
      '`git switch -c <name>` (введена в Git 2.23) создаёт ветку и переключается на неё, заменяя перегруженный `git checkout -b`.',
  },
  {
    id: 'q-git-rebase-1',
    doc_id: 'git-merge-rebase-и-разрешение-конфликтов',
    lang_id: 'git',
    question: 'Когда НЕ следует делать `git rebase`?',
    options: [
      'Для публичной ветки, которая уже запушена и используется другими участниками команды',
      'Для локальной feature-ветки перед открытием Pull Request',
      'Когда в ветке всего один коммит',
      'После команды git fetch',
    ],
    correct_index: 0,
    explanation:
      '`rebase` переписывает хеши коммитов; в общей ветке это приведёт к рассинхронизации истории у остальных разработчиков.',
  },
  {
    id: 'q-git-undo-1',
    doc_id: 'git-отмена-изменений-restore-reset-revert-и-amend',
    lang_id: 'git',
    question: 'Как безопасно отменить уже опубликованный в `main` коммит на GitHub, не переписывая историю?',
    options: ['git revert <hash>', 'git reset --hard HEAD~1', 'git restore --staged .', 'git clean -fd'],
    correct_index: 0,
    explanation:
      '`git revert` создаёт новый коммит с обратными изменениями, поэтому история не ломается и не нужен `push --force`.',
  },
  {
    id: 'q-git-reflog-1',
    doc_id: 'git-восстановление-потерянных-коммитов-через-reflog',
    lang_id: 'git',
    question: 'Что делать, если вы случайно выполнили `git reset --hard` и потеряли последний коммит?',
    options: [
      'Найти хеш потерянного коммита в `git reflog` и восстановить ветку',
      'Ничего нельзя сделать, коммит удалён мгновенно',
      'Выполнить git pull --rebase',
      'Удалить папку .git',
    ],
    correct_index: 0,
    explanation:
      '`git reflog` хранит локальную историю перемещений `HEAD` (по умолчанию до 30–90 дней), позволяя вернуться на коммит до `reset --hard`.',
  },
  {
    id: 'q-git-push-1',
    doc_id: 'git-удалённые-репозитории-github-fetch-pull-и-push',
    lang_id: 'git',
    question: 'Чем `git push --force-with-lease` безопаснее обычного `git push --force`?',
    options: [
      'Он отменит отправку, если в удалённой ветке появились новые чужие коммиты, которых нет у вас локально',
      'Он автоматически делает merge перед push',
      'Он не отправляет бинарные файлы',
      'Он подписывает коммиты SSH-ключом',
    ],
    correct_index: 0,
    explanation:
      '`--force-with-lease` проверяет ожидаемое состояние удалённой ссылки и защищает от случайного затирания чужих коммитов.',
  },
  {
    id: 'q-git-bisect-1',
    doc_id: 'git-теги-релизов-gitignore-conventional-commits-и-bisect',
    lang_id: 'git',
    question: 'Какая команда удаляет файлы папки `dist/` из отслеживания Git, оставляя их локально на диске?',
    options: [
      'git rm -r --cached dist/',
      'git clean -fd dist/',
      'git restore dist/',
      'git reset --hard dist/',
    ],
    correct_index: 0,
    explanation:
      'Флаг `--cached` удаляет файлы только из индекса Git, не стирая сами файлы в рабочей директории.',
  },
];

export const PRACTICE_TASKS: DocPracticeTask[] = [
  // ======================== KOTLIN TASKS ========================
  {
    id: 'task-kt-null-safety',
    doc_id: 'kotlin-null-safety-оператор-filternotnull-и-lateinit',
    lang_id: 'kotlin',
    title: 'Безопасное извлечение домена email',
    difficulty: 'easy',
    code_lang: 'kotlin',
    prompt:
      'Реализуйте функцию `extractDomain(email: String?): String`: она должна безопасно убрать пробелы по краям (`trim()`), взять часть после `@` (`substringAfter(\'@\', "")`) и вернуть `"unknown"`, если `email` равен `null` или домен пустой. Не используйте `!!`.',
    starter_code: `fun extractDomain(email: String?): String {
    // Напишите решение с ?. и ?: (без !!)
    return ""
}`,
    hints: [
      'Используйте безопасную цепочку `email?.trim()?.substringAfter(\'@\', "")`.',
      'Пустую строку можно отфильтровать через `.takeIf { it.isNotBlank() }` и подставить `"unknown"` через `?:`.',
    ],
    solution_code: `fun extractDomain(email: String?): String {
    return email
        ?.trim()
        ?.substringAfter('@', "")
        ?.takeIf { it.isNotBlank() }
        ?: "unknown"
}`,
    explanation:
      'Безопасные вызовы `?.` защищают от `null`, `takeIf { it.isNotBlank() }` превращает пустой домен в `null`, а `?: "unknown"` возвращает значение по умолчанию.',
    checks: [
      { label: 'Использован безопасный вызов `?.`', pattern: '\\?\\.' },
      { label: 'Использован Элвис-оператор `?:`', pattern: '\\?:' },
      { label: 'Обработано значение `"unknown"`', pattern: '"unknown"' },
      { label: 'Отсутствует небезопасный оператор `!!`', pattern: '!!', must_not_match: true },
    ],
  },
  {
    id: 'task-kt-when-guard',
    doc_id: 'kotlin-условия-when-guard-conditions-циклы-и-переходы',
    lang_id: 'kotlin',
    title: 'Классификатор UI-событий на sealed + when',
    difficulty: 'medium',
    code_lang: 'kotlin',
    prompt:
      'Используя `when (event)`, верните строку для `SearchEvent`: для `Empty` -> `"Введите запрос"`, для `Query`, если `event.text.length < 2` -> `"Минимум 2 символа"`, иначе `"Поиск: ${event.text}"`.',
    starter_code: `sealed interface SearchEvent {
    data object Empty : SearchEvent
    data class Query(val text: String) : SearchEvent
}

fun handleSearch(event: SearchEvent): String {
    // Напишите исчерпывающий when
    return ""
}`,
    hints: [
      'В Kotlin 2.1 можно использовать guard condition: `is SearchEvent.Query if event.text.length < 2 -> ...`.',
      'Не забудьте ветку `SearchEvent.Empty -> "Введите запрос"`.',
    ],
    solution_code: `sealed interface SearchEvent {
    data object Empty : SearchEvent
    data class Query(val text: String) : SearchEvent
}

fun handleSearch(event: SearchEvent): String = when (event) {
    SearchEvent.Empty -> "Введите запрос"
    is SearchEvent.Query if event.text.length < 2 -> "Минимум 2 символа"
    is SearchEvent.Query -> "Поиск: \${event.text}"
}`,
    explanation:
      'Сочетание `sealed interface` и `when` с guard condition даёт полную проверку веток компилятором без лишних вложенных `if`.',
    checks: [
      { label: 'Использовано выражение `when (event)`', pattern: 'when\\s*\\(\\s*event\\s*\\)' },
      { label: 'Обработано состояние `SearchEvent.Empty`', pattern: 'SearchEvent\\.Empty' },
      { label: 'Обработан тип `is SearchEvent.Query`', pattern: 'is\\s+SearchEvent\\.Query' },
      { label: 'Проверена длина запроса (`< 2` или `length`)', pattern: 'length' },
    ],
  },
  {
    id: 'task-kt-extension',
    doc_id: 'kotlin-функции-расширения-и-свойства-расширения',
    lang_id: 'kotlin',
    title: 'Функция-расширение `String.toSlug()`',
    difficulty: 'easy',
    code_lang: 'kotlin',
    prompt:
      'Напишите функцию-расширение `fun String.toSlug(): String`, которая переводит строку в нижний регистр (`lowercase()`), убирает пробелы по краям (`trim()`) и заменяет последовательности не-букв/цифр через `Regex(...)` на дефис `"-"`.',
    starter_code: `// Объявите функцию-расширение String.toSlug(): String
`,
    hints: [
      'Сигнатура начинается с `fun String.toSlug(): String`.',
      'Вызовите `.lowercase().trim().replace(Regex("[^a-zа-яё0-9]+"), "-").trim(\'-\')`.',
    ],
    solution_code: `fun String.toSlug(): String =
    lowercase()
        .trim()
        .replace(Regex("[^a-zа-яё0-9]+"), "-")
        .trim('-')`,
    explanation:
      'Функция-расширение на `String` позволяет вызывать `"Kotlin Flow".toSlug()` как встроенный метод стандартной библиотеки.',
    checks: [
      { label: 'Объявлена функция-расширение `fun String.toSlug()`', pattern: 'fun\\s+String\\.toSlug\\s*\\(' },
      { label: 'Приведено к нижнему регистру (`lowercase`)', pattern: 'lowercase\\s*\\(' },
      { label: 'Использовано `replace` с `Regex`', pattern: 'replace\\s*\\(\\s*Regex' },
    ],
  },
  {
    id: 'task-kt-generics-out',
    doc_id: 'kotlin-обобщения-generics-out-in-и-where',
    lang_id: 'kotlin',
    title: 'Ковариантный интерфейс-источник данных',
    difficulty: 'medium',
    code_lang: 'kotlin',
    prompt:
      'Исправьте объявление интерфейса `Repository<T>`, чтобы `Repository<KotlinDoc>` можно было присвоить переменной типа `Repository<BaseDoc>`. Добавьте метод `fun getAll(): List<T>`.',
    starter_code: `open class BaseDoc(val id: String)
class KotlinDoc(id: String, val version: String) : BaseDoc(id)

// Сделайте интерфейс ковариантным
interface Repository<T> {
    fun getAll(): List<T>
}`,
    hints: [
      'Интерфейс только отдаёт значения `T`, значит он Producer.',
      'Добавьте модификатор `out` перед `T`: `interface Repository<out T>`.',
    ],
    solution_code: `open class BaseDoc(val id: String)
class KotlinDoc(id: String, val version: String) : BaseDoc(id)

interface Repository<out T> {
    fun getAll(): List<T>
}`,
    explanation:
      'Модификатор `out` делает `Repository` ковариантным по `T`, позволяя безопасно передавать более конкретный источник туда, где ожидается базовый.',
    checks: [
      { label: 'Указан модификатор ковариантности `out T`', pattern: 'interface\\s+Repository<\\s*out\\s+T\\s*>' },
      { label: 'Объявлен метод `getAll(): List<T>`', pattern: 'fun\\s+getAll\\s*\\(\\s*\\)\\s*:\\s*List<T>' },
    ],
  },
  {
    id: 'task-kt-collections-seq',
    doc_id: 'kotlin-последовательности-sequence-vs-iterable',
    lang_id: 'kotlin',
    title: 'Ленивый отбор первых 3 названий через Sequence',
    difficulty: 'easy',
    code_lang: 'kotlin',
    prompt:
      'Преобразуйте список `articles` в `Sequence`, отфильтруйте только неизученные (`!it.learned`), получите их заголовки (`map { it.title }`), возьмите первые 3 (`take(3)`) и верните `List<String>`.',
    starter_code: `data class Article(val title: String, val learned: Boolean)

fun nextThreeTitles(articles: List<Article>): List<String> {
    // Используйте asSequence()
    return emptyList()
}`,
    hints: [
      'Начните цепочку с `articles.asSequence()`.',
      'В конце вызовите терминальный оператор `.toList()`.',
    ],
    solution_code: `data class Article(val title: String, val learned: Boolean)

fun nextThreeTitles(articles: List<Article>): List<String> =
    articles.asSequence()
        .filter { !it.learned }
        .map { it.title }
        .take(3)
        .toList()`,
    explanation:
      'Благодаря `asSequence()` и `take(3)` обработка остановится сразу после нахождения третьего подходящего элемента без создания промежуточных списков.',
    checks: [
      { label: 'Использован `asSequence()`', pattern: '\\.asSequence\\s*\\(' },
      { label: 'Фильтрация через `filter`', pattern: '\\.filter\\s*\\{' },
      { label: 'Преобразование через `map`', pattern: '\\.map\\s*\\{' },
      { label: 'Ограничение `take(3)` и материализация `toList()`', pattern: '\\.take\\s*\\(\\s*3\\s*\\)[\\s\\S]*\\.toList\\s*\\(' },
    ],
  },
  {
    id: 'task-kt-coroutines-parallel',
    doc_id: 'kotlin-основы-корутин-suspend-launch-и-async',
    lang_id: 'kotlin',
    title: 'Параллельная загрузка с coroutineScope + async',
    difficulty: 'medium',
    code_lang: 'kotlin',
    prompt:
      'Напишите `suspend fun loadBoth()`, которая внутри `coroutineScope` параллельно запускает `fetchDocs()` и `fetchBookmarks()` через `async`, ждёт оба результата через `await()` и возвращает их пару (`Pair`).',
    starter_code: `import kotlinx.coroutines.*

suspend fun fetchDocs(): List<String> = listOf("Корутины")
suspend fun fetchBookmarks(): Set<String> = setOf("Корутины")

suspend fun loadBoth(): Pair<List<String>, Set<String>> {
    // Запустите оба вызова параллельно
    return emptyList<String>() to emptySet()
}`,
    hints: [
      'Оберните тело функции в `coroutineScope { ... }`.',
      'Создайте два `Deferred` через `val d = async { fetchDocs() }` и `val b = async { fetchBookmarks() }`, затем верните `d.await() to b.await()`.',
    ],
    solution_code: `import kotlinx.coroutines.*

suspend fun fetchDocs(): List<String> = listOf("Корутины")
suspend fun fetchBookmarks(): Set<String> = setOf("Корутины")

suspend fun loadBoth(): Pair<List<String>, Set<String>> = coroutineScope {
    val docs = async { fetchDocs() }
    val bookmarks = async { fetchBookmarks() }
    docs.await() to bookmarks.await()
}`,
    explanation:
      'Запуск двух `async` внутри `coroutineScope` выполняет обе операции конкурентно, а при ошибке в одной из них вторая автоматически отменяется.',
    checks: [
      { label: 'Использован `coroutineScope`', pattern: 'coroutineScope\\s*\\{' },
      { label: 'Запущено два `async`', pattern: 'async\\s*\\{[\\s\\S]*async\\s*\\{' },
      { label: 'Вызван `await()` для результатов', pattern: '\\.await\\s*\\(' },
    ],
  },
  {
    id: 'task-kt-android-viewmodel',
    doc_id: 'kotlin-android-architecture-viewmodel-stateflow-и-lifecycle',
    lang_id: 'kotlin',
    title: 'StateFlow в Android ViewModel (UDF)',
    difficulty: 'hard',
    code_lang: 'kotlin',
    prompt:
      'Дополните `SearchViewModel`: объявите приватный `MutableStateFlow("")` (`_query`), публичный `val query: StateFlow<String>` через `asStateFlow()`, и в методе `onQueryChange` обновите состояние через `_query.value = newQuery` или `_query.update { ... }`.',
    starter_code: `import androidx.lifecycle.ViewModel
import kotlinx.coroutines.flow.*

class SearchViewModel : ViewModel() {
    // 1. Объявите _query и query: StateFlow<String>

    fun onQueryChange(newQuery: String) {
        // 2. Обновите состояние
    }
}`,
    hints: [
      'Приватное поле: `private val _query = MutableStateFlow("")`.',
      'Публичное поле только для чтения: `val query: StateFlow<String> = _query.asStateFlow()`.',
    ],
    solution_code: `import androidx.lifecycle.ViewModel
import kotlinx.coroutines.flow.*

class SearchViewModel : ViewModel() {
    private val _query = MutableStateFlow("")
    val query: StateFlow<String> = _query.asStateFlow()

    fun onQueryChange(newQuery: String) {
        _query.update { newQuery }
    }
}`,
    explanation:
      'Инкапсуляция `MutableStateFlow` внутри `ViewModel` и отдача наружу `StateFlow` через `asStateFlow()` защищает состояние от случайных изменений из UI-слоя.',
    checks: [
      { label: 'Приватный `MutableStateFlow`', pattern: 'private\\s+val\\s+_query\\s*=\\s*MutableStateFlow' },
      { label: 'Публичный `StateFlow<String>` через `asStateFlow()`', pattern: 'StateFlow<String>[\\s\\S]*asStateFlow\\s*\\(' },
      { label: 'Обновление состояния в `onQueryChange`', pattern: '_query\\.(update|value)' },
    ],
  },
  {
    id: 'task-kt-android-compose',
    doc_id: 'kotlin-jetpack-compose-state-remember-и-side-effects',
    lang_id: 'kotlin',
    title: 'Состояние поиска в Jetpack Compose',
    difficulty: 'medium',
    code_lang: 'kotlin',
    prompt:
      'В `@Composable fun SearchBar()` создайте запоминаемое состояние `var text by remember { mutableStateOf("") }` и передайте `value = text` и `onValueChange = { text = it }` в `OutlinedTextField`.',
    starter_code: `@Composable
fun SearchBar() {
    // Создайте состояние через remember + mutableStateOf
    OutlinedTextField(
        value = "",
        onValueChange = {}
    )
}`,
    hints: [
      'Используйте делегат `by`: `var text by remember { mutableStateOf("") }`.',
      'Подставьте `text` в `value` и `text = it` в `onValueChange`.',
    ],
    solution_code: `@Composable
fun SearchBar() {
    var text by remember { mutableStateOf("") }
    OutlinedTextField(
        value = text,
        onValueChange = { text = it }
    )
}`,
    explanation:
      '`remember` сохраняет состояние между рекомпозициями, а `mutableStateOf` уведомляет Compose о необходимости перерисовать поле при вводе.',
    checks: [
      { label: 'Использован `remember`', pattern: 'remember\\s*\\{' },
      { label: 'Использован `mutableStateOf`', pattern: 'mutableStateOf\\s*\\(' },
      { label: 'Значение привязано к `OutlinedTextField`', pattern: 'value\\s*=\\s*text[\\s\\S]*onValueChange\\s*=\\s*\\{' },
    ],
  },

  // ======================== PYTHON TASKS ========================
  {
    id: 'task-py-comprehension',
    doc_id: 'python-списки-словари-множества-и-comprehensions',
    lang_id: 'python',
    title: 'Индексация тегов через Dict Comprehension',
    difficulty: 'easy',
    code_lang: 'python',
    prompt:
      'Напишите функцию `tag_lengths(tags: list[str]) -> dict[str, int]`, которая с помощью dict comprehension возвращает словарь `{тег_в_нижнем_регистре: длина}` только для непустых строк после `.strip()`.',
    starter_code: `def tag_lengths(tags: list[str]) -> dict[str, int]:
    # Верните словарь через dict comprehension
    return {}`,
    hints: [
      'Используйте синтаксис `{t.strip().lower(): len(t.strip()) for t in tags if t.strip()}`.',
    ],
    solution_code: `def tag_lengths(tags: list[str]) -> dict[str, int]:
    return {
        clean.lower(): len(clean)
        for tag in tags
        if (clean := tag.strip())
    }`,
    explanation:
      'Моржовый оператор `:=` внутри dict comprehension позволяет вызвать `.strip()` один раз и сразу отфильтровать пустые строки.',
    checks: [
      { label: 'Использован dict comprehension `{... for ... in ...}`', pattern: '\\{[\\s\\S]*for\\s+[\\s\\S]*in\\s+tags' },
      { label: 'Выполнено приведение к `lower()` и подсчёт `len(`', pattern: '\\.lower\\([\\s\\S]*len\\(' },
      { label: 'Есть фильтрация `if`', pattern: '\\bif\\b' },
    ],
  },
  {
    id: 'task-py-decorator',
    doc_id: 'python-функции-args-kwargs-замыкания-и-декораторы',
    lang_id: 'python',
    title: 'Безопасный декоратор с `@wraps`',
    difficulty: 'medium',
    code_lang: 'python',
    prompt:
      'Напишите декоратор `log_call(fn)`, который использует `@wraps(fn)`, принимает `*args, **kwargs`, печатает имя вызываемой функции `fn.__name__` и возвращает результат `fn(*args, **kwargs)`.',
    starter_code: `from functools import wraps

def log_call(fn):
    # Реализуйте wrapper с @wraps(fn)
    pass`,
    hints: [
      'Поставьте `@wraps(fn)` над `def wrapper(*args, **kwargs):`.',
      'Внутри `wrapper` верните `return fn(*args, **kwargs)`.',
    ],
    solution_code: `from functools import wraps

def log_call(fn):
    @wraps(fn)
    def wrapper(*args, **kwargs):
        print(f"Вызов: {fn.__name__}")
        return fn(*args, **kwargs)
    return wrapper`,
    explanation:
      '`@wraps(fn)` копирует имя и документацию исходной функции на обёртку `wrapper`, что критично для отладки и автодокументации.',
    checks: [
      { label: 'Использован `@wraps(fn)`', pattern: '@wraps\\s*\\(\\s*fn\\s*\\)' },
      { label: 'Принимаются `*args` и `**kwargs`', pattern: '\\*args\\s*,\\s*\\*\\*kwargs' },
      { label: 'Возвращается `fn(*args, **kwargs)`', pattern: 'return\\s+fn\\s*\\(\\s*\\*args\\s*,\\s*\\*\\*kwargs\\s*\\)' },
    ],
  },
  {
    id: 'task-py-async-tg',
    doc_id: 'python-асинхронность-async-await-taskgroup-и-таймауты',
    lang_id: 'python',
    title: 'Конкурентный запуск в `asyncio.TaskGroup`',
    difficulty: 'medium',
    code_lang: 'python',
    prompt:
      'В функции `load_all()` запустите две задачи `load_pack("kotlin")` и `load_pack("python")` конкурентно через `async with asyncio.TaskGroup() as tg:` и верните кортеж из их результатов (`.result()`).',
    starter_code: `import asyncio

async def load_pack(name: str) -> str:
    await asyncio.sleep(0.1)
    return name

async def load_all() -> tuple[str, str]:
    # Используйте asyncio.TaskGroup()
    return ("", "")`,
    hints: [
      'Создайте задачи через `t1 = tg.create_task(load_pack("kotlin"))` и `t2 = tg.create_task(load_pack("python"))`.',
      'После блока `async with` верните `(t1.result(), t2.result())`.',
    ],
    solution_code: `import asyncio

async def load_pack(name: str) -> str:
    await asyncio.sleep(0.1)
    return name

async def load_all() -> tuple[str, str]:
    async with asyncio.TaskGroup() as tg:
        t1 = tg.create_task(load_pack("kotlin"))
        t2 = tg.create_task(load_pack("python"))
    return (t1.result(), t2.result())`,
    explanation:
      '`TaskGroup` (Python 3.11+) гарантирует, что при выходе из `async with` обе задачи завершены, а при сбое одной вторая отменяется автоматически.',
    checks: [
      { label: 'Использован `async with asyncio.TaskGroup()`', pattern: 'async\\s+with\\s+asyncio\\.TaskGroup\\s*\\(' },
      { label: 'Созданы задачи через `create_task`', pattern: 'create_task\\s*\\(' },
      { label: 'Получены результаты через `.result()`', pattern: '\\.result\\s*\\(' },
    ],
  },

  // ======================== SQL TASKS ========================
  {
    id: 'task-sql-progress',
    doc_id: 'sql-агрегация-group-by-having-и-case',
    lang_id: 'sql',
    title: 'Статистика прогресса по языкам (JOIN + FILTER)',
    difficulty: 'medium',
    code_lang: 'sql',
    prompt:
      'Напишите SQL-запрос, который выводит `d.lang_id`, общее количество статей `COUNT(*)` и число изученных статей через `COUNT(*) FILTER (WHERE s.is_learned = 1)` с `LEFT JOIN doc_state s ON s.doc_id = d.id` и `GROUP BY d.lang_id`.',
    starter_code: `SELECT
  d.lang_id
  -- Добавьте COUNT(*) и COUNT(*) FILTER (...)
FROM docs d;`,
    hints: [
      'Присоедините состояния: `LEFT JOIN doc_state s ON s.doc_id = d.id`.',
      'Добавьте `GROUP BY d.lang_id` в конце запроса.',
    ],
    solution_code: `SELECT
  d.lang_id,
  COUNT(*) AS total_docs,
  COUNT(*) FILTER (WHERE s.is_learned = 1) AS learned_docs
FROM docs d
LEFT JOIN doc_state s ON s.doc_id = d.id
GROUP BY d.lang_id;`,
    explanation:
      'Условный агрегат `COUNT(*) FILTER (WHERE ...)` в SQLite заменяет громоздкий `SUM(CASE WHEN ... END)` и остаётся максимально читаемым.',
    checks: [
      { label: 'Использован `LEFT JOIN doc_state`', pattern: 'LEFT\\s+JOIN\\s+doc_state' },
      { label: 'Использован `FILTER (WHERE ... is_learned = 1)`', pattern: 'FILTER\\s*\\(\\s*WHERE[\\s\\S]*is_learned\\s*=\\s*1' },
      { label: 'Группировка `GROUP BY d.lang_id`', pattern: 'GROUP\\s+BY\\s+d\\.lang_id' },
    ],
  },
  {
    id: 'task-sql-upsert',
    doc_id: 'sql-insert-update-delete-returning-и-upsert',
    lang_id: 'sql',
    title: 'Атомарный UPSERT статьи в SQLite',
    difficulty: 'medium',
    code_lang: 'sql',
    prompt:
      'Допишите запрос `INSERT INTO docs ...`, чтобы при совпадении `id` (`ON CONFLICT(id) DO UPDATE SET`) обновлялись `title = excluded.title` и `content_md = excluded.content_md`.',
    starter_code: `INSERT INTO docs (id, lang_id, category, title, slug, content_md)
VALUES ('kt-1', 'kotlin', 'Основы', 'Введение', 'intro', '# Kotlin')
-- Добавьте ON CONFLICT(id) DO UPDATE SET ...
;`,
    hints: [
      'Новые значения доступны через псевдотаблицу `excluded`.',
    ],
    solution_code: `INSERT INTO docs (id, lang_id, category, title, slug, content_md)
VALUES ('kt-1', 'kotlin', 'Основы', 'Введение', 'intro', '# Kotlin')
ON CONFLICT(id) DO UPDATE SET
  title = excluded.title,
  content_md = excluded.content_md;`,
    explanation:
      '`ON CONFLICT(id) DO UPDATE` обновляет существующую статью на месте без предварительного `DELETE`, сохраняя связанные записи.',
    checks: [
      { label: 'Указано `ON CONFLICT(id) DO UPDATE SET`', pattern: 'ON\\s+CONFLICT\\s*\\(\\s*id\\s*\\)\\s*DO\\s+UPDATE\\s+SET' },
      { label: 'Использовано `excluded.title` и `excluded.content_md`', pattern: 'excluded\\.title[\\s\\S]*excluded\\.content_md' },
    ],
  },
  {
    id: 'task-sql-fts5',
    doc_id: 'sql-полнотекстовый-поиск-fts5-и-bm25',
    lang_id: 'sql',
    title: 'Поиск в FTS5 с ранжированием `bm25()`',
    difficulty: 'hard',
    code_lang: 'sql',
    prompt:
      'Напишите запрос к `docs_fts`, который находит статьи по условию `docs_fts MATCH \'корутин*\'`, сортирует по `bm25(docs_fts) ASC` и ограничивает выдачу `LIMIT 10`.',
    starter_code: `SELECT doc_id, title
FROM docs_fts
-- Добавьте WHERE docs_fts MATCH ..., ORDER BY bm25(...) ASC и LIMIT 10
;`,
    hints: [
      'Условие поиска в FTS5 пишется через `WHERE docs_fts MATCH ...`.',
      'Для лучшей релевантности в начале ставьте `ORDER BY bm25(docs_fts) ASC`.',
    ],
    solution_code: `SELECT doc_id, title
FROM docs_fts
WHERE docs_fts MATCH 'корутин*'
ORDER BY bm25(docs_fts) ASC
LIMIT 10;`,
    explanation:
      'Полнотекстовый индекс FTS5 со звёздочкой `*` мгновенно находит все словоформы («корутина», «корутины», «корутинам») и сортирует их по релевантности.',
    checks: [
      { label: 'Использован оператор `MATCH` по `docs_fts`', pattern: 'WHERE\\s+docs_fts\\s+MATCH' },
      { label: 'Сортировка по `bm25(docs_fts)` `ASC`', pattern: 'ORDER\\s+BY\\s+bm25\\s*\\(\\s*docs_fts\\s*\\)\\s*ASC' },
      { label: 'Установлен лимит `LIMIT 10`', pattern: 'LIMIT\\s+10' },
    ],
  },

  // ======================== GIT TASKS ========================
  {
    id: 'task-git-branch-rebase',
    doc_id: 'git-merge-rebase-и-разрешение-конфликтов',
    lang_id: 'git',
    title: 'Переключение и обновление ветки через rebase',
    difficulty: 'easy',
    code_lang: 'bash',
    prompt:
      'Напишите последовательность из 3 команд Git: 1) переключиться на ветку `feat/quiz` через `git switch`, 2) перебазировать её поверх `main` (`git rebase`), 3) безопасно отправить на `origin` после rebase (`--force-with-lease`).',
    starter_code: `# Введите 3 команды по одной на строке
`,
    hints: [
      '1-я команда: `git switch feat/quiz`.',
      '2-я и 3-я: `git rebase main` и `git push --force-with-lease`.',
    ],
    solution_code: `git switch feat/quiz
git rebase main
git push --force-with-lease`,
    explanation:
      '`switch` переключает ветку, `rebase main` переносит коммиты поверх свежей базы, а `--force-with-lease` безопасно обновляет личную ветку на GitHub.',
    checks: [
      { label: 'Переключение через `git switch`', pattern: 'git\\s+switch\\s+feat/quiz' },
      { label: 'Перебазирование `git rebase main`', pattern: 'git\\s+rebase\\s+main' },
      { label: 'Безопасный push `--force-with-lease`', pattern: 'git\\s+push[\\s\\S]*--force-with-lease' },
    ],
  },
  {
    id: 'task-git-rescue',
    doc_id: 'git-восстановление-потерянных-коммитов-через-reflog',
    lang_id: 'git',
    title: 'Спасение коммита из reflog в новую ветку',
    difficulty: 'medium',
    code_lang: 'bash',
    prompt:
      'Напишите 2 команды: 1) посмотреть журнал перемещений `HEAD` (`git reflog`), 2) создать и переключиться на спасательную ветку `rescue` от состояния `HEAD@{1}` через `git switch -c`.',
    starter_code: `# 1. Посмотреть reflog
# 2. Создать ветку rescue от HEAD@{1}
`,
    hints: [
      'Первая строка: `git reflog`.',
      'Вторая строка: `git switch -c rescue HEAD@{1}`.',
    ],
    solution_code: `git reflog
git switch -c rescue HEAD@{1}`,
    explanation:
      'Создание отдельной ветки через `git switch -c rescue HEAD@{1}` — самый безопасный способ спасти потерянные коммиты без риска потерять текущие правки.',
    checks: [
      { label: 'Просмотр `git reflog`', pattern: 'git\\s+reflog' },
      { label: 'Создание ветки через `git switch -c rescue` от `HEAD@{1}`', pattern: 'git\\s+switch\\s+-c\\s+rescue\\s+HEAD@\\{1\\}' },
    ],
  },
];

export function getQuizzesForDoc(docId: string): DocQuizQuestion[] {
  return QUIZ_QUESTIONS.filter((q) => q.doc_id === docId);
}

export function getTasksForDoc(docId: string): DocPracticeTask[] {
  return PRACTICE_TASKS.filter((t) => t.doc_id === docId);
}
