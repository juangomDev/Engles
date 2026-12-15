import type { SrsCatalogCard, SrsCategory } from '../types/curriculum';

export interface CommuteQuizItem {
  id: string;
  audioEn: string;
  pron: string;
  esCorrecta: string;
  opcionesEs: string[];
  correcta: number;
  categoriaTitulo: string;
}

function deterministicShuffle<T>(items: T[], seed: number): T[] {
  const arr = [...items];
  let s = seed || 1;
  for (let i = arr.length - 1; i > 0; i--) {
    s = (s * 1664525 + 1013904223) % 4294967296;
    const j = s % (i + 1);
    const tmp = arr[i];
    arr[i] = arr[j];
    arr[j] = tmp;
  }
  return arr;
}

export function buildCommuteQuiz(
  categories: SrsCategory[],
  categoryId: string | 'todas',
  count = 5,
  seed = 42
): CommuteQuizItem[] {
  const allPool: Array<{ card: SrsCatalogCard; categoriaTitulo: string }> = [];
  for (const cat of categories) {
    for (const card of cat.tarjetas) {
      allPool.push({ card, categoriaTitulo: cat.titulo });
    }
  }

  const targetPool =
    categoryId === 'todas'
      ? allPool
      : allPool.filter((entry) => entry.card.categoriaId === categoryId);

  if (targetPool.length === 0) return [];

  const picked = deterministicShuffle(targetPool, seed).slice(0, Math.min(count, targetPool.length));

  return picked.map((entry, idx) => {
    const distractors: string[] = [];
    const seen = new Set<string>([entry.card.es.trim().toLowerCase()]);

    const candidateDistractors = deterministicShuffle(
      allPool.filter((other) => other.card.id !== entry.card.id),
      seed + idx * 31 + 7
    );

    for (const cand of candidateDistractors) {
      const key = cand.card.es.trim().toLowerCase();
      if (seen.has(key)) continue;
      seen.add(key);
      distractors.push(cand.card.es);
      if (distractors.length === 3) break;
    }

    const rawOptions = [entry.card.es, ...distractors];
    const shuffledOptions = deterministicShuffle(rawOptions, seed + idx * 17 + 3);
    const correctIndex = shuffledOptions.indexOf(entry.card.es);

    return {
      id: `cq-${entry.card.id}`,
      audioEn: entry.card.en,
      pron: entry.card.pron,
      esCorrecta: entry.card.es,
      opcionesEs: shuffledOptions,
      correcta: correctIndex,
      categoriaTitulo: entry.categoriaTitulo,
    };
  });
}
