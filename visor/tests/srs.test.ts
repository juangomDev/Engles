import { describe, expect, it } from 'vitest';
import {
  activateCategoriesForSession,
  addPersonalCard,
  applyCardReview,
  exportAnkiTsvFromProgress,
  getCategoryPracticeQueue,
  getGlobalDueQueue,
  getQuickBurstQueue,
  starSessionChunkInProgress,
} from '../src/lib/srs';
import { createDefaultProgress } from '../src/lib/storage';
import type { SrsCategory } from '../src/types/curriculum';

const MOCK_CATEGORIES: SrsCategory[] = [
  {
    id: 'cat-01-saludos',
    orden: 1,
    mes: 1,
    titulo: 'Saludos y primer contacto',
    descripcion: 'Cat 1',
    sugeridaTras: 'inicio',
    archivoFuente: 'cat-01.md',
    tarjetas: Array.from({ length: 12 }, (_, i) => ({
      id: `cat-01-saludos-${i + 1}`,
      categoriaId: 'cat-01-saludos',
      en: `Greeting sentence ${i + 1}`,
      es: `Saludo ${i + 1}`,
      pron: `Pron ${i + 1}`,
      linking: i === 0 ? 'link 1' : undefined,
    })),
  },
  {
    id: 'cat-02-rescate',
    orden: 2,
    mes: 1,
    titulo: 'Frases de rescate',
    descripcion: 'Cat 2',
    sugeridaTras: 'm1-s1-d2',
    archivoFuente: 'cat-02.md',
    tarjetas: [
      {
        id: 'cat-02-rescate-1',
        categoriaId: 'cat-02-rescate',
        en: "Sorry, I didn't catch that.",
        es: 'Perdón, no alcancé a entender eso.',
        pron: 'Sóri, ái dínt kach dat.',
      },
      {
        id: 'cat-02-rescate-2',
        categoriaId: 'cat-02-rescate',
        en: 'Could you speak a little slower?',
        es: '¿Podrías hablar un poco más despacio?',
        pron: 'Kúyu spík a lírol slóuer?',
      },
    ],
  },
];

describe('Categorized SRS engine v2', () => {
  it('caps new cards per day in global daily queue and keeps inactive categories out of global queue', () => {
    const progress = createDefaultProgress(); // cat-01 active, limiteNuevasDiarias = 10
    const due = getGlobalDueQueue(progress, MOCK_CATEGORIES, '2026-12-14');

    expect(due).toHaveLength(10); // capped from 12 to 10!
    expect(due.every((c) => c.categoriaId === 'cat-01-saludos')).toBe(true);
  });

  it('allows practicing an inactive category freely while saving SM-2 state without polluting the global queue', () => {
    let progress = createDefaultProgress();
    const cat2Queue = getCategoryPracticeQueue(
      progress,
      MOCK_CATEGORIES,
      'cat-02-rescate',
      '2026-12-14'
    );
    expect(cat2Queue).toHaveLength(2);

    progress = applyCardReview(progress, 'cat-02-rescate-1', 'bien', '2026-12-14', false);
    expect(progress.estadoTarjetasSrs['cat-02-rescate-1'].intervaloDias).toBe(1);
    expect(progress.estadoTarjetasSrs['cat-02-rescate-1'].proximaRevision).toBe('2026-12-15');

    // Global queue on 2026-12-15 still excludes cat-02 until activated
    const globalNextDay = getGlobalDueQueue(progress, MOCK_CATEGORIES, '2026-12-15');
    expect(globalNextDay.some((c) => c.categoriaId === 'cat-02-rescate')).toBe(false);
  });

  it('activates matching category on session completion and deduplicates starred session chunks', () => {
    let progress = createDefaultProgress();
    progress = activateCategoriesForSession(progress, MOCK_CATEGORIES, 'm1-s1-d2');
    expect(progress.categoriasSrsActivas).toContain('cat-02-rescate');

    // Starring a chunk that already exists in cat-02 prioritizes it instead of creating a duplicate personal card
    progress = starSessionChunkInProgress(
      progress,
      MOCK_CATEGORIES,
      {
        id: 'm1-s1-d2-c1',
        en: "Sorry, I didn't catch that.",
        es: 'Perdón, no alcancé a entender eso.',
        pron: 'Sóri, ái dínt kach dat.',
      },
      '2026-12-14'
    );
    expect(progress.tarjetasPersonales).toHaveLength(0);
    expect(progress.estadoTarjetasSrs['cat-02-rescate-1'].prioritaria).toBe(true);

    // Starring a chunk NOT in catalog adds it to tarjetasPersonales
    progress = starSessionChunkInProgress(
      progress,
      MOCK_CATEGORIES,
      {
        id: 'extra-chunk',
        en: 'Brand new custom phrase!',
        es: 'Frase nueva personalizada',
        pron: 'Brand niu kástom fréiz',
      },
      '2026-12-14'
    );
    expect(progress.tarjetasPersonales).toHaveLength(1);
  });

  it('builds a 10-card quick burst queue prioritizing personal & due cards and exports valid Anki TSV', () => {
    let progress = createDefaultProgress();
    progress = addPersonalCard(
      progress,
      { en: 'I figured it out!', es: '¡Ya lo resolví!', pron: 'Ái fíguerd it áut!' },
      '2026-12-14'
    );

    const burst = getQuickBurstQueue(progress, MOCK_CATEGORIES, '2026-12-14', 10);
    expect(burst).toHaveLength(10);
    expect(burst[0].origen).toBe('personal');

    const tsv = exportAnkiTsvFromProgress(progress, MOCK_CATEGORIES);
    const lines = tsv.trim().split('\n');
    expect(lines.length).toBe(15); // 12 + 2 + 1 personal
    for (const line of lines) {
      expect(line.split('\t')).toHaveLength(3);
    }
    expect(tsv).toContain('cat-01-saludos');
    expect(tsv).toContain('sentence-mining');
  });
});
