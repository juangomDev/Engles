import type { PhraseItem, SrsCategory } from '../types/curriculum';
import type {
  PersonalSrsCard,
  ResolvedSrsCard,
  SrsRating,
  SrsReviewState,
  UserProgress,
} from '../types/progress';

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

function nextReviewState(
  prev: SrsReviewState | undefined,
  rating: SrsRating,
  todayIso: string
): SrsReviewState {
  let facilidad = prev?.facilidad ?? 2.5;
  let repeticiones = prev?.repeticiones ?? 0;
  let intervaloDias = prev?.intervaloDias ?? 0;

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
    repeticiones += 1;
    facilidad = Math.min(3.0, Number((facilidad + 0.15).toFixed(2)));
    if (repeticiones === 1) {
      intervaloDias = 4;
    } else {
      intervaloDias = Math.max(7, Math.round(intervaloDias * facilidad * 1.3));
    }
  }

  return {
    repeticiones,
    intervaloDias,
    facilidad,
    ultimaRevision: todayIso,
    proximaRevision: addDaysIso(todayIso, intervaloDias),
    prioritaria: prev?.prioritaria ?? false,
  };
}

export function resolveAllSrsCards(
  progress: UserProgress,
  categories: SrsCategory[],
  todayIso: string
): ResolvedSrsCard[] {
  const result: ResolvedSrsCard[] = [];

  for (const card of progress.tarjetasPersonales) {
    const state = progress.estadoTarjetasSrs[card.id];
    result.push({
      id: card.id,
      en: card.en,
      es: card.es,
      pron: card.pron,
      ...(card.linking ? { linking: card.linking } : {}),
      ...(card.nota ? { nota: card.nota } : {}),
      origen: 'personal',
      categoriaId: 'personal',
      categoriaTitulo: 'Mis frases (Sentence Mining)',
      esNueva: !state?.ultimaRevision,
      prioritaria: state?.prioritaria ?? true,
      repeticiones: state?.repeticiones ?? 0,
      intervaloDias: state?.intervaloDias ?? 0,
      facilidad: state?.facilidad ?? 2.5,
      proximaRevision: state?.proximaRevision ?? todayIso,
      ultimaRevision: state?.ultimaRevision,
    });
  }

  for (const cat of categories) {
    for (const card of cat.tarjetas) {
      const state = progress.estadoTarjetasSrs[card.id];
      result.push({
        id: card.id,
        en: card.en,
        es: card.es,
        pron: card.pron,
        ...(card.linking ? { linking: card.linking } : {}),
        ...(card.nota ? { nota: card.nota } : {}),
        origen: 'categoria',
        categoriaId: cat.id,
        categoriaTitulo: cat.titulo,
        esNueva: !state?.ultimaRevision,
        prioritaria: state?.prioritaria ?? false,
        repeticiones: state?.repeticiones ?? 0,
        intervaloDias: state?.intervaloDias ?? 0,
        facilidad: state?.facilidad ?? 2.5,
        proximaRevision: state?.proximaRevision ?? todayIso,
        ultimaRevision: state?.ultimaRevision,
      });
    }
  }

  return result;
}

export function isCategoryLocked(category: SrsCategory, progress: UserProgress): boolean {
  if (!progress.modoProgresivoCandados) return false;
  if (category.sugeridaTras === 'inicio') return false;
  return !progress.sesionesCompletadas.includes(category.sugeridaTras);
}

export function getGlobalDueQueue(
  progress: UserProgress,
  categories: SrsCategory[],
  todayIso: string
): ResolvedSrsCard[] {
  const activeSet = new Set(progress.categoriasSrsActivas);
  const all = resolveAllSrsCards(progress, categories, todayIso);

  const enrolled = all.filter(
    (card) => card.origen === 'personal' || activeSet.has(card.categoriaId)
  );

  const reviewsDue = enrolled
    .filter((card) => !card.esNueva && card.proximaRevision <= todayIso)
    .toSorted((a, b) => {
      if (a.prioritaria !== b.prioritaria) return a.prioritaria ? -1 : 1;
      if (a.proximaRevision !== b.proximaRevision) {
        return a.proximaRevision.localeCompare(b.proximaRevision);
      }
      return a.facilidad - b.facilidad;
    });

  const studiedNewToday =
    progress.nuevasEstudiadasHoy.fecha === todayIso ? progress.nuevasEstudiadasHoy.cantidad : 0;
  const remainingNewQuota = Math.max(0, progress.limiteNuevasDiarias - studiedNewToday);

  const newCards = enrolled
    .filter((card) => card.esNueva)
    .toSorted((a, b) => {
      if (a.origen !== b.origen) return a.origen === 'personal' ? -1 : 1;
      if (a.prioritaria !== b.prioritaria) return a.prioritaria ? -1 : 1;
      return 0;
    })
    .slice(0, remainingNewQuota);

  return [...reviewsDue, ...newCards];
}

export function getCategoryPracticeQueue(
  progress: UserProgress,
  categories: SrsCategory[],
  categoryId: string,
  todayIso: string
): ResolvedSrsCard[] {
  const all = resolveAllSrsCards(progress, categories, todayIso);
  const inCategory = all.filter((card) => card.categoriaId === categoryId);
  const dueOrNew = inCategory.filter((card) => card.esNueva || card.proximaRevision <= todayIso);
  return dueOrNew.length > 0 ? dueOrNew : inCategory;
}

export function getQuickBurstQueue(
  progress: UserProgress,
  categories: SrsCategory[],
  todayIso: string,
  limit = 10
): ResolvedSrsCard[] {
  const globalDue = getGlobalDueQueue(progress, categories, todayIso);
  const sorted = globalDue.toSorted((a, b) => {
    if (a.origen !== b.origen) return a.origen === 'personal' ? -1 : 1;
    if (a.prioritaria !== b.prioritaria) return a.prioritaria ? -1 : 1;
    if (a.esNueva !== b.esNueva) return a.esNueva ? 1 : -1;
    return a.proximaRevision.localeCompare(b.proximaRevision);
  });
  return sorted.slice(0, limit);
}

export function applyCardReview(
  progress: UserProgress,
  cardId: string,
  rating: SrsRating,
  todayIso: string,
  countTowardDailyNewQuota = true
): UserProgress {
  const prevState = progress.estadoTarjetasSrs[cardId];
  const wasNew = !prevState?.ultimaRevision;
  const updatedState = nextReviewState(prevState, rating, todayIso);

  const prevCount =
    progress.nuevasEstudiadasHoy.fecha === todayIso ? progress.nuevasEstudiadasHoy.cantidad : 0;
  const nextCount =
    countTowardDailyNewQuota && wasNew && rating !== 'otra_vez' ? prevCount + 1 : prevCount;

  return {
    ...progress,
    estadoTarjetasSrs: {
      ...progress.estadoTarjetasSrs,
      [cardId]: updatedState,
    },
    nuevasEstudiadasHoy: {
      fecha: todayIso,
      cantidad: nextCount,
    },
  };
}

export function toggleCategoryActive(progress: UserProgress, categoryId: string): UserProgress {
  const exists = progress.categoriasSrsActivas.includes(categoryId);
  const next = exists
    ? progress.categoriasSrsActivas.filter((id) => id !== categoryId)
    : [...progress.categoriasSrsActivas, categoryId];
  return {
    ...progress,
    categoriasSrsActivas: next,
  };
}

export function activateCategoriesForSession(
  progress: UserProgress,
  categories: SrsCategory[],
  sessionId: string
): UserProgress {
  const matching = categories
    .filter((cat) => cat.sugeridaTras === sessionId)
    .map((cat) => cat.id);
  if (matching.length === 0) return progress;
  const nextSet = new Set(progress.categoriasSrsActivas);
  let changed = false;
  for (const id of matching) {
    if (!nextSet.has(id)) {
      nextSet.add(id);
      changed = true;
    }
  }
  return changed ? { ...progress, categoriasSrsActivas: Array.from(nextSet) } : progress;
}

export interface NewPersonalCardInput {
  en: string;
  es: string;
  pron?: string;
  nota?: string;
}

export function addPersonalCard(
  progress: UserProgress,
  input: NewPersonalCardInput,
  todayIso: string
): UserProgress {
  const en = input.en.trim();
  const es = input.es.trim();
  if (!en || !es) {
    throw new Error('Debes escribir la oración en inglés y su significado en español.');
  }
  const normalized = en.toLowerCase();
  if (progress.tarjetasPersonales.some((c) => c.en.trim().toLowerCase() === normalized)) {
    return progress;
  }

  const card: PersonalSrsCard = {
    id: `mine-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    en,
    es,
    pron: input.pron?.trim() || 'Usa el audio del visor como guía',
    ...(input.nota?.trim() ? { nota: input.nota.trim() } : {}),
    creadaEn: todayIso,
  };

  return {
    ...progress,
    tarjetasPersonales: [...progress.tarjetasPersonales, card],
    estadoTarjetasSrs: {
      ...progress.estadoTarjetasSrs,
      [card.id]: {
        repeticiones: 0,
        intervaloDias: 0,
        facilidad: 2.5,
        proximaRevision: todayIso,
        prioritaria: true,
      },
    },
  };
}

export function removePersonalCard(progress: UserProgress, cardId: string): UserProgress {
  const nextStates = { ...progress.estadoTarjetasSrs };
  delete nextStates[cardId];
  return {
    ...progress,
    tarjetasPersonales: progress.tarjetasPersonales.filter((c) => c.id !== cardId),
    estadoTarjetasSrs: nextStates,
  };
}

export function toggleCardPriorityInProgress(
  progress: UserProgress,
  cardId: string,
  todayIso: string
): UserProgress {
  const prev = progress.estadoTarjetasSrs[cardId];
  const nextState: SrsReviewState = prev
    ? { ...prev, prioritaria: !prev.prioritaria }
    : {
        repeticiones: 0,
        intervaloDias: 0,
        facilidad: 2.5,
        proximaRevision: todayIso,
        prioritaria: true,
      };
  return {
    ...progress,
    estadoTarjetasSrs: {
      ...progress.estadoTarjetasSrs,
      [cardId]: nextState,
    },
  };
}

export function starSessionChunkInProgress(
  progress: UserProgress,
  categories: SrsCategory[],
  chunk: PhraseItem,
  todayIso: string
): UserProgress {
  const normalized = chunk.en.trim().toLowerCase();

  for (const cat of categories) {
    const match = cat.tarjetas.find((c) => c.en.trim().toLowerCase() === normalized);
    if (match) {
      return toggleCardPriorityInProgress(progress, match.id, todayIso);
    }
  }

  const existingPersonal = progress.tarjetasPersonales.find(
    (c) => c.en.trim().toLowerCase() === normalized
  );
  if (existingPersonal) {
    return toggleCardPriorityInProgress(progress, existingPersonal.id, todayIso);
  }

  return addPersonalCard(
    progress,
    { en: chunk.en, es: chunk.es, pron: chunk.pron, nota: chunk.nota },
    todayIso
  );
}

function sanitizeTsvCell(text: string): string {
  return text.replace(/\t/g, ' ').replace(/\r?\n/g, ' · ').trim();
}

export function exportAnkiTsvFromProgress(
  progress: UserProgress,
  categories: SrsCategory[]
): string {
  const all = resolveAllSrsCards(progress, categories, getTodayIso());
  return all
    .map((card) => {
      const front = sanitizeTsvCell(card.en);
      const backParts = [card.es];
      if (card.pron) backParts.push(`Pronunciación: ${card.pron}`);
      if (card.linking) backParts.push(`Linking: ${card.linking}`);
      if (card.nota) backParts.push(`Nota: ${card.nota}`);
      const back = sanitizeTsvCell(backParts.join(' | '));
      const tags = [
        'engles',
        card.origen === 'personal' ? 'sentence-mining' : card.categoriaId,
        ...(card.prioritaria ? ['prioritaria'] : []),
      ].join(' ');
      return `${front}\t${back}\t${tags}`;
    })
    .join('\n');
}
