import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { buildCurriculumFromDirectory } from '../scripts/sync-content.mjs';
import type { SrsCategory } from '../src/types/curriculum';

describe('Month 1 pre-created SRS categories integrity', () => {
  const contentDir = path.resolve(process.cwd(), '..', 'contenido');

  it('contains 8 ordered Month 1 SRS categories (~104 cards) with linking notes and zero duplicates', () => {
    const data = buildCurriculumFromDirectory(contentDir);
    const categories = data.categoriasSrs as SrsCategory[];

    expect(categories).toHaveLength(8);
    expect(categories.map((c) => c.id)).toEqual([
      'cat-01-saludos',
      'cat-02-rescate',
      'cat-03-datos-precios',
      'cat-04-rutina-horarios',
      'cat-05-gustos-familia',
      'cat-06-cafe-restaurante',
      'cat-07-compras-super',
      'cat-08-ciudad-planes',
    ]);
    expect(categories.map((c) => c.sugeridaTras)).toEqual([
      'inicio',
      'm1-s1-d2',
      'm1-s1-d4',
      'm1-s2-d2',
      'm1-s2-d4',
      'm1-s3-d2',
      'm1-s3-d4',
      'm1-s4-d4',
    ]);

    const globalSeenEn = new Set<string>();
    let totalCards = 0;

    for (const cat of categories) {
      expect(cat.tarjetas.length, `${cat.id} card count min`).toBeGreaterThanOrEqual(12);
      expect(cat.tarjetas.length, `${cat.id} card count max`).toBeLessThanOrEqual(15);
      const linkingCount = cat.tarjetas.filter((t) => Boolean(t.linking)).length;
      expect(linkingCount, `${cat.id} linking notes`).toBeGreaterThanOrEqual(5);

      for (const card of cat.tarjetas) {
        const key = card.en.trim().toLowerCase();
        expect(globalSeenEn.has(key), `Duplicate across categories: ${card.en}`).toBe(false);
        globalSeenEn.add(key);
        totalCards += 1;
      }
    }

    expect(totalCards).toBeGreaterThanOrEqual(96);
  });
});
