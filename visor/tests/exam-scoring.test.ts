import { describe, expect, it } from 'vitest';
import { evaluateExam } from '../src/lib/examScoring';
import type { Exam } from '../src/types/curriculum';

const MOCK_EXAM: Exam = {
  id: 'm1-s1-examen',
  tipo: 'semanal',
  mes: 1,
  semana: 1,
  titulo: 'Examen Semana 1',
  descripcion: 'Test',
  minTotal: 80,
  minOral: 70,
  pesos: { auditiva: 35, practica: 35, oral: 30 },
  archivoFuente: 'examen.md',
  parteA: [
    {
      id: 'A1',
      audioEn: 'Hello',
      pregunta: 'Q1',
      opciones: ['Bien', 'Mal'],
      correcta: 0,
      explicacion: 'Exp',
      repasarDia: 'm1-s1-d1',
    },
    {
      id: 'A2',
      audioEn: 'Slower',
      pregunta: 'Q2',
      opciones: ['Mal', 'Bien'],
      correcta: 1,
      explicacion: 'Exp',
      repasarDia: 'm1-s1-d2',
    },
  ],
  parteB: [
    {
      id: 'B1',
      tipo: 'opcion_multiple',
      situacion: 'Sit 1',
      opciones: ['OK', 'NO'],
      correcta: 0,
      explicacion: 'Exp',
      repasarDia: 'm1-s1-d2',
    },
    {
      id: 'B2',
      tipo: 'ordenar_bloques',
      situacion: 'Sit 2',
      ordenCorrecto: ['How much', 'is', 'this?'],
      bloquesDesordenados: ['this?', 'How much', 'is'],
      explicacion: 'Exp',
      repasarDia: 'm1-s1-d4',
    },
  ],
  parteC: [
    {
      id: 'C1',
      consignaEs: 'Saluda',
      modeloEn: 'Hi!',
      modeloPron: 'Jái!',
      criterios: ['C1', 'C2', 'C3', 'C4'],
      repasarDia: 'm1-s1-d1',
    },
    {
      id: 'C2',
      consignaEs: 'Pide repetir',
      modeloEn: 'Say again?',
      modeloPron: 'Séi aguén?',
      criterios: ['C1', 'C2', 'C3', 'C4'],
      repasarDia: 'm1-s1-d2',
    },
  ],
};

describe('examScoring', () => {
  it('passes an exam when total >= 80 and oral >= 70 with exact weighted percentages', () => {
    const result = evaluateExam(MOCK_EXAM, {
      parteA: { A1: 0, A2: 1 },
      parteB: { B1: 0, B2: ['How much', 'is', 'this?'] },
      parteC: {
        C1: [true, true, true, true],
        C2: [true, true, true, false],
      },
    });

    expect(result.porcentajeA).toBe(100);
    expect(result.porcentajeB).toBe(100);
    expect(result.porcentajeC).toBe(88); // 7/8 = 87.5 -> 88
    expect(result.total).toBe(96); // 35 + 35 + 26.25 = 96.25 -> 96
    expect(result.aprobado).toBe(true);
    expect(result.recomendacionesRepaso).toHaveLength(1);
    expect(result.recomendacionesRepaso[0].sesionId).toBe('m1-s1-d2');
  });

  it('fails an exam if total >= 80 but oral < 70, and ranks review recommendations by miss count', () => {
    const result = evaluateExam(MOCK_EXAM, {
      parteA: { A1: 0, A2: 1 }, // 100% -> 35
      parteB: { B1: 0, B2: ['How much', 'is', 'this?'] }, // 100% -> 35
      parteC: {
        C1: [true, true, false, false], // 2/4
        C2: [true, false, false, false], // 1/4 -> total oral = 3/8 = 37.5% -> 38% (<70) -> total = 81%
      },
    });

    expect(result.total).toBeGreaterThanOrEqual(80);
    expect(result.porcentajeC).toBeLessThan(70);
    expect(result.aprobado).toBe(false);
    expect(result.motivoNoAprobado).toMatch(/oral/i);
    expect(result.recomendacionesRepaso[0].sesionId).toBe('m1-s1-d2');
  });

  it('marks wrong block order and unanswered items as incorrect and reports missing days', () => {
    const result = evaluateExam(MOCK_EXAM, {
      parteA: { A1: 1 },
      parteB: { B2: ['this?', 'is', 'How much'] },
      parteC: {},
    });

    expect(result.porcentajeA).toBe(0);
    expect(result.porcentajeB).toBe(0);
    expect(result.porcentajeC).toBe(0);
    expect(result.total).toBe(0);
    expect(result.aprobado).toBe(false);
    expect(result.recomendacionesRepaso.map((r) => r.sesionId)).toContain('m1-s1-d4');
  });
});
