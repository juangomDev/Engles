import type { Exam } from '../types/curriculum';

export interface ExamSubmission {
  parteA: Record<string, number>;
  parteB: Record<string, number | string[]>;
  parteC: Record<string, boolean[]>;
}

export interface ReviewRecommendation {
  sesionId: string;
  fallos: number;
}

export interface ExamEvaluationResult {
  aciertosA: number;
  totalA: number;
  porcentajeA: number;
  aciertosB: number;
  totalB: number;
  porcentajeB: number;
  puntosOral: number;
  maxPuntosOral: number;
  porcentajeC: number;
  total: number;
  aprobado: boolean;
  motivoNoAprobado: string | null;
  detallesA: Record<string, boolean>;
  detallesB: Record<string, boolean>;
  recomendacionesRepaso: ReviewRecommendation[];
}

export function evaluateExam(exam: Exam, submission: ExamSubmission): ExamEvaluationResult {
  const missCountBySession = new Map<string, number>();

  function recordMiss(sesionId: string, weight = 1) {
    missCountBySession.set(sesionId, (missCountBySession.get(sesionId) ?? 0) + weight);
  }

  // Parte A (Auditiva)
  let aciertosA = 0;
  const detallesA: Record<string, boolean> = {};
  for (const q of exam.parteA) {
    const answer = submission.parteA[q.id];
    const ok = answer === q.correcta;
    detallesA[q.id] = ok;
    if (ok) {
      aciertosA += 1;
    } else {
      recordMiss(q.repasarDia, 1);
    }
  }
  const ratioA = exam.parteA.length > 0 ? aciertosA / exam.parteA.length : 0;

  // Parte B (Práctica)
  let aciertosB = 0;
  const detallesB: Record<string, boolean> = {};
  for (const q of exam.parteB) {
    const answer = submission.parteB[q.id];
    let ok = false;
    if (q.tipo === 'opcion_multiple') {
      ok = answer === q.correcta;
    } else if (q.tipo === 'ordenar_bloques' && Array.isArray(answer) && q.ordenCorrecto) {
      ok =
        answer.length === q.ordenCorrecto.length &&
        answer.every((item, idx) => item === q.ordenCorrecto?.[idx]);
    }
    detallesB[q.id] = ok;
    if (ok) {
      aciertosB += 1;
    } else {
      recordMiss(q.repasarDia, 1);
    }
  }
  const ratioB = exam.parteB.length > 0 ? aciertosB / exam.parteB.length : 0;

  // Parte C (Reto oral)
  let puntosOral = 0;
  let maxPuntosOral = 0;
  for (const oral of exam.parteC) {
    const checks = submission.parteC[oral.id] ?? [];
    maxPuntosOral += oral.criterios.length;
    let passedCriteria = 0;
    for (let i = 0; i < oral.criterios.length; i++) {
      if (checks[i] === true) {
        passedCriteria += 1;
      }
    }
    puntosOral += passedCriteria;
    const missedCriteria = oral.criterios.length - passedCriteria;
    if (missedCriteria > 0) {
      recordMiss(oral.repasarDia, missedCriteria);
    }
  }
  const ratioC = maxPuntosOral > 0 ? puntosOral / maxPuntosOral : 0;

  const porcentajeA = Math.round(ratioA * 100);
  const porcentajeB = Math.round(ratioB * 100);
  const porcentajeC = Math.round(ratioC * 100);
  const weightedTotal =
    ratioA * exam.pesos.auditiva +
    ratioB * exam.pesos.practica +
    ratioC * exam.pesos.oral;
  const total = Math.round(weightedTotal);

  const passesTotal = total >= exam.minTotal;
  const passesOral = porcentajeC >= exam.minOral;
  const aprobado = passesTotal && passesOral;

  let motivoNoAprobado: string | null = null;
  if (!aprobado) {
    if (!passesTotal && !passesOral) {
      motivoNoAprobado = `Necesitas al menos ${exam.minTotal}% en total y ${exam.minOral}% en el reto oral.`;
    } else if (!passesOral) {
      motivoNoAprobado = `Tu nota global llegó a ${total}%, pero el reto oral quedó en ${porcentajeC}% (mínimo ${exam.minOral}%). Refuerza la práctica en voz alta antes de avanzar.`;
    } else {
      motivoNoAprobado = `Tu nota global fue ${total}% (mínimo ${exam.minTotal}%). Repasa los días sugeridos y vuelve a intentarlo.`;
    }
  }

  const recomendacionesRepaso: ReviewRecommendation[] = Array.from(missCountBySession.entries())
    .map(([sesionId, fallos]) => ({ sesionId, fallos }))
    .toSorted((a, b) => b.fallos - a.fallos || a.sesionId.localeCompare(b.sesionId));

  return {
    aciertosA,
    totalA: exam.parteA.length,
    porcentajeA,
    aciertosB,
    totalB: exam.parteB.length,
    porcentajeB,
    puntosOral,
    maxPuntosOral,
    porcentajeC,
    total,
    aprobado,
    motivoNoAprobado,
    detallesA,
    detallesB,
    recomendacionesRepaso,
  };
}
