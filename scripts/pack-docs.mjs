#!/usr/bin/env node
/**
 * Скрипт сборки папки Markdown-файлов (.md) в JSON-пакет для RuDocs.
 *
 * Использование:
 *   npm run pack:docs -- <папка_с_md> <выходной_файл.json> [--id kotlin] [--name Kotlin] [--version 2.1] [--color "#7F52FF"]
 *
 * Формат frontmatter в каждом .md-файле:
 * ---
 * title: Корутины и Flow
 * category: Асинхронность
 * order: 5
 * tags: coroutines, flow, suspend
 * ---
 */

import fs from 'node:fs';
import path from 'node:path';

function parseArgs(argv) {
  const positional = [];
  const flags = {};
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg.startsWith('--')) {
      const key = arg.slice(2);
      const val = argv[i + 1] && !argv[i + 1].startsWith('--') ? argv[++i] : 'true';
      flags[key] = val;
    } else {
      positional.push(arg);
    }
  }
  return { positional, flags };
}

function slugify(text) {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-zа-яё0-9]+/gi, '-')
    .replace(/^-+|-+$/g, '');
}

function parseFrontmatter(raw) {
  const normalized = raw.replace(/^\uFEFF/, '');
  const match = /^---\r?\n([\s\S]*?)\r?\n---\r?\n([\s\S]*)$/.exec(normalized);
  if (!match) {
    return { meta: {}, body: normalized.trim() };
  }
  const meta = {};
  for (const line of match[1].split(/\r?\n/)) {
    const colonIdx = line.indexOf(':');
    if (colonIdx === -1) continue;
    const key = line.slice(0, colonIdx).trim();
    const val = line.slice(colonIdx + 1).trim();
    meta[key] = val.replace(/^["']|["']$/g, '');
  }
  return { meta, body: match[2].trim() };
}

function collectMarkdownFiles(dir) {
  const results = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...collectMarkdownFiles(full));
    } else if (entry.isFile() && entry.name.toLowerCase().endsWith('.md')) {
      results.push(full);
    }
  }
  return results.sort((a, b) => a.localeCompare(b));
}

function main() {
  const { positional, flags } = parseArgs(process.argv.slice(2));
  if (positional.length < 2) {
    console.error(
      'Использование: npm run pack:docs -- <папка_с_md> <выходной_файл.json> [--id kotlin] [--name Kotlin] [--version 2.1] [--color "#7F52FF"]'
    );
    process.exit(1);
  }

  const inputDir = path.resolve(positional[0]);
  const outputFile = path.resolve(positional[1]);

  if (!fs.existsSync(inputDir) || !fs.statSync(inputDir).isDirectory()) {
    console.error(`Папка не найдена: ${inputDir}`);
    process.exit(1);
  }

  const langId = (flags.id || path.basename(inputDir)).toLowerCase();
  const langName = flags.name || langId.charAt(0).toUpperCase() + langId.slice(1);
  const langVersion = flags.version || '1.0';
  const langColor = flags.color || '#7F52FF';
  const langIcon = flags.icon || langId.slice(0, 3);

  const mdFiles = collectMarkdownFiles(inputDir);
  if (mdFiles.length === 0) {
    console.error(`В папке ${inputDir} не найдено ни одного .md-файла.`);
    process.exit(1);
  }

  const docs = mdFiles.map((filePath, idx) => {
    const raw = fs.readFileSync(filePath, 'utf8');
    const { meta, body } = parseFrontmatter(raw);
    const relFolder = path.relative(inputDir, path.dirname(filePath));
    const baseName = path.basename(filePath, path.extname(filePath));

    const h1Match = /^#\s+(.+)$/m.exec(body);
    const title = meta.title || h1Match?.[1]?.trim() || baseName;
    const category = meta.category || (relFolder && relFolder !== '.' ? relFolder.replace(/\\/g, ' / ') : 'Общее');
    const slug = meta.slug || slugify(title) || slugify(baseName) || `doc-${idx + 1}`;
    const order = meta.order ? Number(meta.order) : idx + 1;
    const tags = meta.tags
      ? meta.tags
          .replace(/^\[|\]$/g, '')
          .split(',')
          .map((t) => t.trim().replace(/^["']|["']$/g, ''))
          .filter(Boolean)
      : [];

    return {
      id: meta.id || `${langId}-${slug}`,
      lang_id: langId,
      category,
      title,
      slug,
      sort_order: Number.isFinite(order) ? order : idx + 1,
      tags,
      content_md: body,
    };
  });

  docs.sort((a, b) => a.sort_order - b.sort_order || a.title.localeCompare(b.title, 'ru'));

  const pkg = {
    schema_version: 1,
    language: {
      id: langId,
      name: langName,
      version: langVersion,
      icon: langIcon,
      color: langColor,
      description: flags.description || `Документация по ${langName} на русском языке.`,
    },
    docs,
  };

  fs.mkdirSync(path.dirname(outputFile), { recursive: true });
  fs.writeFileSync(outputFile, JSON.stringify(pkg, null, 2), 'utf8');
  console.log(`Готово: собрано ${docs.length} статей в ${outputFile}`);
}

main();
