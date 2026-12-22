import kotlinFullPackage from '../data/kotlinFullPackage.json';
import seedData from '../data/seedDocs.json';
import type { RuDocsPackage, SeedDataFile } from '../types/docs';

/**
 * Вычисляет детерминированную сигнатуру встроенных пакетов документации.
 * При любом изменении статей в seedDocs.json или kotlinFullPackage.json
 * локальная БД автоматически обновит статьи, сохранив закладки и прогресс пользователя.
 */
export function computeSeedSignature(): string {
  const typedSeed = seedData as SeedDataFile;
  const typedKotlin = kotlinFullPackage as RuDocsPackage;

  let hash = 2166136261;
  const feed = (str: string) => {
    for (let i = 0; i < str.length; i += 1) {
      hash ^= str.charCodeAt(i);
      hash = Math.imul(hash, 16777619);
    }
  };

  for (const doc of typedSeed.docs) {
    feed(`${doc.id}|${doc.sort_order}|${doc.title}|${doc.content_md.length};`);
  }
  for (const doc of typedKotlin.docs) {
    feed(`${doc.id}|${doc.sort_order ?? 0}|${doc.title}|${doc.content_md.length};`);
  }

  return `seed-${typedSeed.docs.length}-${typedKotlin.docs.length}-${(hash >>> 0).toString(16)}`;
}
