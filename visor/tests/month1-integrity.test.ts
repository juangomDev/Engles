import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { buildCurriculumFromDirectory } from '../scripts/sync-content.mjs';
import type { DailySession, Exam } from '../src/types/curriculum';

describe('Month 1 curriculum integrity', () => {
  const contentDir = path.resolve(process.cwd(), '..', 'contenido');

  it('contains all 20 daily sessions, 4 weekly exams, and 1 Stage 1 integrative exam with full pedagogical standards', () => {
    const data = buildCurriculumFromDirectory(contentDir);
    const sessions = data.sesiones as DailySession[];
    const exams = data.examenes as Exam[];

    expect(data.hojaDeRuta).toHaveLength(12);
    expect(sessions).toHaveLength(20);
    expect(exams).toHaveLength(5);

    const expectedSessionIds: string[] = [];
    for (let w = 1; w <= 4; w++) {
      for (let d = 1; d <= 5; d++) {
        expectedSessionIds.push(`m1-s${w}-d${d}`);
      }
    }
    expect(sessions.map((s) => s.id)).toEqual(expectedSessionIds);

    for (const s of sessions) {
      expect(s.calentamiento.length, `${s.id} warmup`).toBeGreaterThanOrEqual(4);
      expect(s.chunks.length, `${s.id} chunks min`).toBeGreaterThanOrEqual(6);
      expect(s.chunks.length, `${s.id} chunks max`).toBeLessThanOrEqual(8);
      expect(s.guion.length, `${s.id} dialogue min`).toBeGreaterThanOrEqual(8);
      expect(s.guion.length, `${s.id} dialogue max`).toBeLessThanOrEqual(14);
      expect(s.guion.some((t) => t.rol === 'A'), `${s.id} role A`).toBe(true);
      expect(s.guion.some((t) => t.rol === 'B'), `${s.id} role B`).toBe(true);

      const shadowingCount = s.guion.filter((t) => t.shadowing).length;
      expect(shadowingCount, `${s.id} shadowing count`).toBeGreaterThanOrEqual(3);
      expect(shadowingCount, `${s.id} shadowing max`).toBeLessThanOrEqual(6);

      const linkingCount =
        s.chunks.filter((c) => Boolean(c.linking)).length +
        s.guion.filter((t) => Boolean(t.linking)).length;
      expect(linkingCount, `${s.id} linking notes`).toBeGreaterThanOrEqual(3);

      expect(s.variaciones.length, `${s.id} variations`).toBeGreaterThanOrEqual(2);
      expect(s.outputPlantillas.length, `${s.id} output templates`).toBeGreaterThanOrEqual(3);
      expect(s.piensaEnIngles.length, `${s.id} think in English`).toBeGreaterThanOrEqual(2);
    }

    const weeklyExams = exams.filter((e) => e.tipo === 'semanal');
    const stageExams = exams.filter((e) => e.tipo === 'etapa');
    expect(weeklyExams).toHaveLength(4);
    expect(stageExams).toHaveLength(1);

    for (const exam of weeklyExams) {
      expect(exam.pesos).toEqual({ auditiva: 35, practica: 35, oral: 30 });
      expect(exam.minTotal).toBe(80);
      expect(exam.minOral).toBe(70);
      expect(exam.parteA.length, `${exam.id} Parte A`).toBeGreaterThanOrEqual(5);
      expect(exam.parteB.length, `${exam.id} Parte B`).toBeGreaterThanOrEqual(5);
      expect(
        exam.parteB.filter((q) => q.tipo === 'opcion_multiple').length,
        `${exam.id} B multiple`
      ).toBeGreaterThanOrEqual(2);
      expect(
        exam.parteB.filter((q) => q.tipo === 'ordenar_bloques').length,
        `${exam.id} B blocks`
      ).toBeGreaterThanOrEqual(2);
      expect(exam.parteC.length, `${exam.id} Parte C`).toBeGreaterThanOrEqual(3);
      for (const oral of exam.parteC) {
        expect(oral.criterios.length, `${exam.id} ${oral.id} criteria`).toBe(4);
      }
    }

    const stage1 = stageExams[0];
    expect(stage1.id).toBe('m1-examen-etapa-1');
    expect(stage1.parteA.length).toBeGreaterThanOrEqual(6);
    expect(stage1.parteB.length).toBeGreaterThanOrEqual(6);
    expect(stage1.parteC.length).toBeGreaterThanOrEqual(5);

    const referencedWeeks = new Set(
      [...stage1.parteA, ...stage1.parteB, ...stage1.parteC]
        .map((q) => q.repasarDia.match(/m1-s(\d+)-/)?.[1])
        .filter(Boolean)
    );
    expect(referencedWeeks.size).toBe(4);
  });
});
