import type { PhraseItem } from '../types/curriculum';
import type { SrsCard, SrsRating } from '../types/progress';

export function getTodayIso(now = new Date()): string {
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function addDaysIso(baseIso: string, days: number): string {
  const [y, m, d] = baseIso.split('-').map(Number);
  const date = new Date(Date.UTC(y, m - 1, d));
  date.setUTCDate(date.getUTCDate() + days);
  const ny = date.getUTCFullYear();
  const nm = String(date.getUTCMonth() + 1).padStart(2, '0');
  const nd = String(date.getUTCDate()).padStart(2, '0');
  return `${ny}-${nm}-${nd}`;
}

export function addSessionChunksToSrs(
  existingCards: SrsCard[],
  chunks: PhraseItem[],
  sesionId: string,
  todayIso: string
): SrsCard[] {
  const existingIds = new Set(existingCards.map((c) => c.id));
  const nextReview = addDaysIso(todayIso, 1);
  const added: SrsCard[] = [];

  for (const chunk of chunks) {
    if (existingIds.has(chunk.id)) continue;
    existingIds.add(chunk.id);
    added.push({
      id: chunk.id,
      en: chunk.en,
      es: chunk.es,
      pron: chunk.pron,
      ...(chunk.linking ? { linking: chunk.linking } : {}),
      ...(chunk.nota ? { nota: chunk.nota } : {}),
      origen: 'curso',
      sesionId,
      prioritaria: false,
      creadaEn: todayIso,
      repeticiones: 0,
      intervaloDias: 1,
      facilidad: 2.5,
      proximaRevision: nextReview,
    });
  }

  return added.length > 0 ? [...existingCards, ...added] : existingCards;
}

export interface NewPersonalCardInput {
  en: string;
  es: string;
  pron?: string;
  nota?: string;
}

export function addPersonalSrsCard(
  existingCards: SrsCard[],
  input: NewPersonalCardInput,
  todayIso: string
): SrsCard[] {
  const en = input.en.trim();
  const es = input.es.trim();
  if (!en || !es) {
    throw new Error('Debes escribir la oración en inglés y su significado en español.');
  }

  const normalizedKey = en.toLowerCase();
  if (existingCards.some((c) => c.en.trim().toLowerCase() === normalizedKey)) {
    return existingCards;
  }

  const card: SrsCard = {
    id: `mine-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    en,
    es,
    pron: input.pron?.trim() || 'Usa el audio del visor como guía',
    ...(input.nota?.trim() ? { nota: input.nota.trim() } : {}),
    origen: 'personal',
    prioritaria: true,
    creadaEn: todayIso,
    repeticiones: 0,
    intervaloDias: 0,
    facilidad: 2.5,
    proximaRevision: todayIso,
  };

  return [...existingCards, card];
}

export function toggleCardPriority(cards: SrsCard[], cardId: string): SrsCard[] {
  return cards.map((card) =>
    card.id === cardId ? { ...card, prioritaria: !card.prioritaria } : card
  );
}

export function removeSrsCard(cards: SrsCard[], cardId: string): SrsCard[] {
  return cards.filter((card) => card.id !== cardId);
}

export function reviewSrsCard(card: SrsCard, rating: SrsRating, todayIso: string): SrsCard {
  let facilidad = card.facilidad;
  let repeticiones = card.repeticiones;
  let intervaloDias = card.intervaloDias;

  if (rating === 'otra_vez') {
    repeticiones = 0;
    intervaloDias = 0;
    facilidad = Math.max(1.3, Number((facilidad - 0.2).toFixed(2)));
  } else if (rating === 'dificil') {
    repeticiones = Math.max(1, repeticiones);
    intervaloDias = intervaloDias <= 1 ? 1 : Math.max(2, Math.round(intervaloDias * 1.2));
    facilidad = Math.max(1.3, Number((facilidad - 0.15).toFixed(2)));
  } else if (rating === 'bien') {
    repeticiones += 1;
    if (repeticiones === 1) {
      intervaloDias = 1;
    } else if (repeticiones === 2) {
      intervaloDias = 3;
    } else {
      intervaloDias = Math.max(7, Math.round(intervaloDias * facilidad));
    }
  } else {
    // facil
    repeticiones += 1;
    facilidad = Math.min(3.0, Number((facilidad + 0.15).toFixed(2)));
    if (repeticiones === 1) {
      intervaloDias = 4;
    } else {
      intervaloDias = Math.max(7, Math.round(intervaloDias * facilidad * 1.3));
    }
  }

  return {
    ...card,
    repeticiones,
    intervaloDias,
    facilidad,
    ultimaRevision: todayIso,
    proximaRevision: addDaysIso(todayIso, intervaloDias),
  };
}

export function getDueSrsCards(cards: SrsCard[], todayIso: string): SrsCard[] {
  return cards
    .filter((card) => card.proximaRevision <= todayIso)
    .toSorted((a, b) => {
      if (a.prioritaria !== b.prioritaria) return a.prioritaria ? -1 : 1;
      if (a.proximaRevision !== b.proximaRevision) {
        return a.proximaRevision.localeCompare(b.proximaRevision);
      }
      return a.facilidad - b.facilidad;
    });
}

function sanitizeTsvCell(text: string): string {
  return text.replace(/\t/g, ' ').replace(/\r?\n/g, ' · ').trim();
}

export function exportAnkiTsv(cards: SrsCard[]): string {
  return cards
    .map((card) => {
      const front = sanitizeTsvCell(card.en);
      const backParts = [card.es];
      if (card.pron) backParts.push(`Pronunciación: ${card.pron}`);
      if (card.linking) backParts.push(`Linking: ${card.linking}`);
      if (card.nota) backParts.push(`Nota: ${card.nota}`);
      const back = sanitizeTsvCell(backParts.join(' | '));
      const tags = [
        'engles',
        card.origen === 'personal' ? 'sentence-mining' : 'curso',
        ...(card.sesionId ? [card.sesionId] : []),
        ...(card.prioritaria ? ['prioritaria'] : []),
      ].join(' ');
      return `${front}\t${back}\t${tags}`;
    })
    .join('\n');
}
