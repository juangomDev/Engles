import { describe, expect, it } from 'vitest';
import {
  addPersonalSrsCard,
  addSessionChunksToSrs,
  exportAnkiTsv,
  getDueSrsCards,
  reviewSrsCard,
} from '../src/lib/srs';
import type { PhraseItem } from '../src/types/curriculum';
import type { SrsCard } from '../src/types/progress';

const SAMPLE_CHUNKS: PhraseItem[] = [
  {
    id: 'm1-s1-d1-c1',
    en: 'Nice to meet you!',
    es: '¡Mucho gusto!',
    pron: 'Náis tu míchu!',
    linking: '"meet you" → "míchu"',
  },
  {
    id: 'm1-s1-d1-c2',
    en: 'Where are you from?',
    es: '¿De dónde eres?',
    pron: 'Wérar yu from?',
  },
];

describe('SRS engine and Anki exporter', () => {
  it('adds session chunks without duplicating existing cards', () => {
    const first = addSessionChunksToSrs([], SAMPLE_CHUNKS, 'm1-s1-d1', '2026-12-13');
    expect(first).toHaveLength(2);
    expect(first[0].proximaRevision).toBe('2026-12-14');

    const second = addSessionChunksToSrs(first, SAMPLE_CHUNKS, 'm1-s1-d1', '2026-12-14');
    expect(second).toHaveLength(2);
  });

  it('adds a personal Sentence Mining card due immediately today', () => {
    const cards = addPersonalSrsCard(
      [],
      {
        en: 'I figured it out!',
        es: '¡Ya lo descifré / lo resolví!',
        pron: 'Ái fíguerd it áut!',
        nota: 'Escuchada en un video',
      },
      '2026-12-13'
    );

    expect(cards).toHaveLength(1);
    expect(cards[0].origen).toBe('personal');
    expect(cards[0].proximaRevision).toBe('2026-12-13');
  });

  it('schedules intervals cleanly across all four ratings (otra_vez, dificil, bien, facil)', () => {
    const base: SrsCard = {
      id: 'c1',
      en: 'Could you speak a little slower?',
      es: '¿Podrías hablar un poco más despacio?',
      pron: 'Kúyu spík a lírol slóuer?',
      origen: 'curso',
      prioritaria: false,
      creadaEn: '2026-12-10',
      repeticiones: 0,
      intervaloDias: 0,
      facilidad: 2.5,
      proximaRevision: '2026-12-13',
    };

    const again = reviewSrsCard(base, 'otra_vez', '2026-12-13');
    expect(again.repeticiones).toBe(0);
    expect(again.intervaloDias).toBe(0);
    expect(again.proximaRevision).toBe('2026-12-13');
    expect(again.facilidad).toBeLessThan(base.facilidad);

    const good1 = reviewSrsCard(base, 'bien', '2026-12-13');
    expect(good1.repeticiones).toBe(1);
    expect(good1.intervaloDias).toBe(1);
    expect(good1.proximaRevision).toBe('2026-12-14');

    const good2 = reviewSrsCard(good1, 'bien', '2026-12-14');
    expect(good2.repeticiones).toBe(2);
    expect(good2.intervaloDias).toBe(3);
    expect(good2.proximaRevision).toBe('2026-12-17');

    const good3 = reviewSrsCard(good2, 'bien', '2026-12-17');
    expect(good3.intervaloDias).toBeGreaterThanOrEqual(7);

    const hard = reviewSrsCard(good2, 'dificil', '2026-12-17');
    expect(hard.intervaloDias).toBeLessThan(good3.intervaloDias);

    const easy = reviewSrsCard(base, 'facil', '2026-12-13');
    expect(easy.intervaloDias).toBeGreaterThanOrEqual(4);
  });

  it('filters due cards on or before today and prioritizes priority/overdue cards', () => {
    const cards: SrsCard[] = [
      {
        id: 'future',
        en: 'Later',
        es: 'Luego',
        pron: 'Léiter',
        origen: 'curso',
        prioritaria: false,
        creadaEn: '2026-12-10',
        repeticiones: 2,
        intervaloDias: 5,
        facilidad: 2.5,
        proximaRevision: '2026-12-18',
      },
      {
        id: 'due-normal',
        en: 'Today',
        es: 'Hoy',
        pron: 'Tudéi',
        origen: 'curso',
        prioritaria: false,
        creadaEn: '2026-12-10',
        repeticiones: 1,
        intervaloDias: 1,
        facilidad: 2.5,
        proximaRevision: '2026-12-13',
      },
      {
        id: 'due-priority',
        en: 'Hard one',
        es: 'Difícil',
        pron: 'Jard wan',
        origen: 'personal',
        prioritaria: true,
        creadaEn: '2026-12-09',
        repeticiones: 0,
        intervaloDias: 0,
        facilidad: 2.2,
        proximaRevision: '2026-12-12',
      },
    ];

    const due = getDueSrsCards(cards, '2026-12-13');
    expect(due.map((c) => c.id)).toEqual(['due-priority', 'due-normal']);
  });

  it('exports valid tab-separated Anki TSV rows sanitizing tabs/newlines', () => {
    const cards = addPersonalSrsCard(
      addSessionChunksToSrs([], [SAMPLE_CHUNKS[0]], 'm1-s1-d1', '2026-12-13'),
      {
        en: 'Let me think\tfor a second',
        es: 'Déjame pensar\nun segundo',
        pron: 'Létmi zink',
      },
      '2026-12-13'
    );

    const tsv = exportAnkiTsv(cards);
    const lines = tsv.trim().split('\n');
    expect(lines).toHaveLength(2);
    for (const line of lines) {
      expect(line.split('\t')).toHaveLength(3);
    }
    expect(lines[0]).toContain('Nice to meet you!');
    expect(lines[0]).toContain('engles curso');
    expect(lines[1]).toContain('sentence-mining');
  });
});
