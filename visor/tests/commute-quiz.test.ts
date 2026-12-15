import { describe, expect, it } from 'vitest';
import { buildCommuteQuiz } from '../src/lib/commuteQuiz';
import type { SrsCategory } from '../src/types/curriculum';

const SAMPLE_CATEGORIES: SrsCategory[] = [
  {
    id: 'cat-01-saludos',
    orden: 1,
    mes: 1,
    titulo: 'Saludos',
    descripcion: 'Test',
    sugeridaTras: 'inicio',
    archivoFuente: 'cat-01.md',
    tarjetas: [
      { id: 'c1', categoriaId: 'cat-01-saludos', en: 'Hi, how is it going?', es: 'Hola, ¿cómo te va?', pron: 'p1' },
      { id: 'c2', categoriaId: 'cat-01-saludos', en: 'Nice to meet you!', es: '¡Mucho gusto!', pron: 'p2' },
      { id: 'c3', categoriaId: 'cat-01-saludos', en: 'Where are you from?', es: '¿De dónde eres?', pron: 'p3' },
      { id: 'c4', categoriaId: 'cat-01-saludos', en: 'Have a great day!', es: '¡Que tengas un gran día!', pron: 'p4' },
      { id: 'c5', categoriaId: 'cat-01-saludos', en: 'I practice English every day.', es: 'Practico inglés todos los días.', pron: 'p5' },
      { id: 'c6', categoriaId: 'cat-01-saludos', en: 'It was great talking to you.', es: 'Fue genial hablar contigo.', pron: 'p6' },
    ],
  },
];

describe('Silent Commute Mini-Quiz generator', () => {
  it('builds a 5-question tactile listening quiz with 4 unique Spanish options each and valid correct answers', () => {
    const quiz = buildCommuteQuiz(SAMPLE_CATEGORIES, 'cat-01-saludos', 5);
    expect(quiz).toHaveLength(5);

    for (const q of quiz) {
      expect(q.audioEn.length).toBeGreaterThan(0);
      expect(q.opcionesEs).toHaveLength(4);
      expect(new Set(q.opcionesEs).size).toBe(4);
      expect(q.correcta).toBeGreaterThanOrEqual(0);
      expect(q.correcta).toBeLessThan(4);
      expect(q.opcionesEs[q.correcta]).toBe(q.esCorrecta);
    }
  });
});
