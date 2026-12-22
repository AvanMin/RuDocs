#!/usr/bin/env node
/**
 * Пересобирает пакеты документации из папки docs-src/:
 * - docs-src/kotlin -> src/data/kotlinFullPackage.json
 * - docs-src/{python,sql,git} -> src/data/seedDocs.json
 */

import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const packScript = path.join(root, 'scripts', 'pack-docs.mjs');

function runPack(inputRel, outputRel, meta) {
  const args = [
    packScript,
    path.join(root, inputRel),
    path.join(root, outputRel),
    '--id',
    meta.id,
    '--name',
    meta.name,
    '--version',
    meta.version,
    '--icon',
    meta.icon,
    '--color',
    meta.color,
    '--description',
    meta.description,
  ];
  execFileSync(process.execPath, args, { stdio: 'inherit' });
}

// 1. Полный пакет Kotlin (28 глав)
runPack('docs-src/kotlin', 'src/data/kotlinFullPackage.json', {
  id: 'kotlin',
  name: 'Kotlin',
  version: '2.1',
  icon: 'kt',
  color: '#7F52FF',
  description:
    'Полный справочник Kotlin 2.1 и Kotlin для Android на русском: основы, ООП, корутины, Flow, Compose, Room и Gradle.',
});

// 2. Временные сборки для Python, SQL и Git -> объединяем в src/data/seedDocs.json
const tmpDir = path.join(root, '.tmp-seed');
fs.mkdirSync(tmpDir, { recursive: true });

try {
  runPack('docs-src/python', '.tmp-seed/python.json', {
    id: 'python',
    name: 'Python',
    version: '3.12',
    icon: 'py',
    color: '#3776AB',
    description:
      'Подробный справочник Python 3.12: синтаксис, структуры данных, декораторы, dataclass, pathlib, asyncio и pytest.',
  });

  runPack('docs-src/sql', '.tmp-seed/sql.json', {
    id: 'sql',
    name: 'SQL (SQLite)',
    version: 'SQLite 3.46',
    icon: 'sql',
    color: '#0EA5E9',
    description:
      'Реляционные запросы, CTE и оконные функции, транзакции WAL, FTS5, JSON-функции и оптимизация SQLite.',
  });

  runPack('docs-src/git', '.tmp-seed/git.json', {
    id: 'git',
    name: 'Git',
    version: '2.45',
    icon: 'git',
    color: '#F05032',
    description:
      'Практический справочник Git: ветвление, merge/rebase, откат ошибок, reflog, stash, cherry-pick и работа с GitHub.',
  });

  const pyPkg = JSON.parse(fs.readFileSync(path.join(tmpDir, 'python.json'), 'utf8'));
  const sqlPkg = JSON.parse(fs.readFileSync(path.join(tmpDir, 'sql.json'), 'utf8'));
  const gitPkg = JSON.parse(fs.readFileSync(path.join(tmpDir, 'git.json'), 'utf8'));
  const ktPkg = JSON.parse(fs.readFileSync(path.join(root, 'src/data/kotlinFullPackage.json'), 'utf8'));

  const seed = {
    languages: [
      { ...pyPkg.language, is_downloaded: true },
      { ...sqlPkg.language, is_downloaded: true },
      { ...ktPkg.language, is_downloaded: true },
      { ...gitPkg.language, is_downloaded: true },
    ],
    docs: [...pyPkg.docs, ...sqlPkg.docs, ...gitPkg.docs],
  };

  fs.writeFileSync(
    path.join(root, 'src/data/seedDocs.json'),
    JSON.stringify(seed, null, 2),
    'utf8'
  );
  console.log(
    `seedDocs.json обновлён: ${seed.docs.length} статей (Python/SQL/Git) + ${ktPkg.docs.length} статей в kotlinFullPackage.json.`
  );
} finally {
  fs.rmSync(tmpDir, { recursive: true, force: true });
}
