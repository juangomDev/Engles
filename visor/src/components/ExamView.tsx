import { useEffect, useState } from 'react';
import { sessionsById } from '../lib/curriculumData';
import { evaluateExam, type ExamEvaluationResult } from '../lib/examScoring';
import { speechController } from '../lib/speech';
import type { Exam } from '../types/curriculum';
import { VoiceRecorderControl } from './VoiceRecorderControl';

interface ExamViewProps {
  exam: Exam;
  selectedVoice: SpeechSynthesisVoice | null;
  onBack: () => void;
  onOpenSession: (sessionId: string) => void;
  onExamSubmitted: (examId: string, result: ExamEvaluationResult) => void;
}

export function ExamView({
  exam,
  selectedVoice,
  onBack,
  onOpenSession,
  onExamSubmitted,
}: ExamViewProps) {
  const [answersA, setAnswersA] = useState<Record<string, number>>({});
  const [answersB, setAnswersB] = useState<Record<string, number | string[]>>({});
  const [answersC, setAnswersC] = useState<Record<string, boolean[]>>({});
  const [revealedModels, setRevealedModels] = useState<Set<string>>(() => new Set());
  const [result, setResult] = useState<ExamEvaluationResult | null>(null);

  useEffect(() => {
    setAnswersA({});
    setAnswersB({});
    setAnswersC({});
    setRevealedModels(new Set());
    setResult(null);
    speechController.stop();
  }, [exam.id]);

  useEffect(() => {
    return () => {
      speechController.stop();
    };
  }, []);

  function speak(text: string, rate = 1.0) {
    speechController.speakText(text, rate, selectedVoice);
  }

  function addBlockToAnswer(questionId: string, block: string) {
    if (result) return;
    setAnswersB((prev) => {
      const current = Array.isArray(prev[questionId]) ? prev[questionId] : [];
      return { ...prev, [questionId]: [...current, block] };
    });
  }

  function removeBlockAt(questionId: string, indexToRemove: number) {
    if (result) return;
    setAnswersB((prev) => {
      const current = Array.isArray(prev[questionId]) ? prev[questionId] : [];
      return {
        ...prev,
        [questionId]: current.filter((_, idx) => idx !== indexToRemove),
      };
    });
  }

  function toggleRubricCheck(oralId: string, criterionIdx: number, totalCriteria: number) {
    if (result) return;
    setAnswersC((prev) => {
      const base = prev[oralId] ? [...prev[oralId]] : Array<boolean>(totalCriteria).fill(false);
      base[criterionIdx] = !base[criterionIdx];
      return { ...prev, [oralId]: base };
    });
  }

  function handleSubmit() {
    const evaluated = evaluateExam(exam, {
      parteA: answersA,
      parteB: answersB,
      parteC: answersC,
    });
    setResult(evaluated);
    onExamSubmitted(exam.id, evaluated);
  }

  function handleRetry() {
    setAnswersA({});
    setAnswersB({});
    setAnswersC({});
    setRevealedModels(new Set());
    setResult(null);
  }

  return (
    <div className="stack-lg">
      <div className="session-top-bar">
        <button type="button" className="btn btn-soft btn-sm" onClick={onBack}>
          ← Volver a la ruta
        </button>
        <span className="badge badge-active">
          {exam.tipo === 'etapa' ? 'Examen integrador de Etapa' : `Examen Semana ${exam.semana}`}
        </span>
      </div>

      <header className="stack-sm">
        <h1>{exam.titulo}</h1>
        <p className="spanish-line">{exam.descripcion}</p>
        <p className="note-line">
          Ponderación: {exam.pesos.auditiva}% auditiva · {exam.pesos.practica}% práctica ·{' '}
          {exam.pesos.oral}% reto oral. Apruebas con ≥ {exam.minTotal}% total y ≥ {exam.minOral}%
          oral.
        </p>
      </header>

      {/* Results Summary when submitted */}
      {result ? (
        <section className="card stack-md" data-testid="exam-results" aria-live="polite">
          <div className="section-header">
            <div>
              <span className="eyebrow">Resultado de tu evaluación</span>
              <h2 style={{ marginTop: 4 }}>
                {result.aprobado
                  ? `¡Aprobado con ${result.total}%!`
                  : `Aún falta reforzar · Puntaje global: ${result.total}%`}
              </h2>
            </div>
            <button type="button" className="btn btn-secondary" onClick={handleRetry}>
              Reintentar examen
            </button>
          </div>

          <div
            className={
              result.aprobado ? 'notice-banner notice-sage' : 'notice-banner notice-crimson'
            }
          >
            <span>
              {result.aprobado
                ? 'Dominaste las tres áreas de comunicación de este módulo. Ya estás listo para avanzar.'
                : result.motivoNoAprobado}
            </span>
          </div>

          <div className="chunk-grid">
            <div className="card-subtle progress-row">
              <span className="spanish-line">Parte A · Auditiva ({exam.pesos.auditiva}%)</span>
              <strong className="metric-value">
                {result.porcentajeA}% ({result.aciertosA}/{result.totalA})
              </strong>
            </div>
            <div className="card-subtle progress-row">
              <span className="spanish-line">Parte B · Práctica ({exam.pesos.practica}%)</span>
              <strong className="metric-value">
                {result.porcentajeB}% ({result.aciertosB}/{result.totalB})
              </strong>
            </div>
            <div className="card-subtle progress-row">
              <span className="spanish-line">Parte C · Reto oral ({exam.pesos.oral}%)</span>
              <strong className="metric-value">
                {result.porcentajeC}% ({result.puntosOral}/{result.maxPuntosOral})
              </strong>
            </div>
            <div className="card-subtle progress-row">
              <span className="spanish-line">Nota global</span>
              <strong className="metric-value">{result.total}%</strong>
            </div>
          </div>

          {result.recomendacionesRepaso.length > 0 ? (
            <div className="stack-sm">
              <h3>Qué días conviene repasar antes de volver a intentarlo</h3>
              <div className="toolbar-group">
                {result.recomendacionesRepaso.map((rec) => {
                  const target = sessionsById.get(rec.sesionId);
                  return (
                    <button
                      key={rec.sesionId}
                      type="button"
                      className="btn btn-secondary btn-sm"
                      onClick={() => onOpenSession(rec.sesionId)}
                    >
                      {target
                        ? `Repasar Semana ${target.semana} · Día ${target.dia}: ${target.titulo}`
                        : `Repasar ${rec.sesionId}`}
                    </button>
                  );
                })}
              </div>
            </div>
          ) : null}
        </section>
      ) : null}

      {/* PARTE A: LISTENING */}
      <section className="stack-md">
        <h2>Parte A · Comprensión auditiva ({exam.pesos.auditiva}%)</h2>
        {exam.parteA.map((q) => {
          const picked = answersA[q.id];
          return (
            <article key={q.id} className="exam-question-card">
              <div className="section-header">
                <strong>
                  {q.id}. {q.pregunta}
                </strong>
                <div className="toolbar-group">
                  <button
                    type="button"
                    className="btn btn-primary btn-sm"
                    onClick={() => speak(q.audioEn, 1.0)}
                  >
                    ▶ Escuchar normal
                  </button>
                  <button
                    type="button"
                    className="btn btn-soft btn-sm"
                    onClick={() => speak(q.audioEn, 0.72)}
                  >
                    🐢 Lento
                  </button>
                </div>
              </div>

              <div className="stack-sm">
                {q.opciones.map((opt, idx) => {
                  let cls = 'option-btn';
                  if (result) {
                    if (idx === q.correcta) cls += ' is-correct';
                    else if (picked === idx) cls += ' is-wrong';
                  } else if (picked === idx) {
                    cls += ' is-picked';
                  }
                  return (
                    <button
                      key={idx}
                      type="button"
                      className={cls}
                      disabled={Boolean(result)}
                      onClick={() => setAnswersA((prev) => ({ ...prev, [q.id]: idx }))}
                    >
                      <span>{String.fromCharCode(65 + idx)}.</span>
                      <span>{opt}</span>
                    </button>
                  );
                })}
              </div>

              {result ? (
                <div className="card-subtle stack-sm">
                  <p className="note-line">
                    <strong>Audio original:</strong> “{q.audioEn}”
                  </p>
                  <p className="note-line">{q.explicacion}</p>
                </div>
              ) : null}
            </article>
          );
        })}
      </section>

      {/* PARTE B: PRACTICAL */}
      <section className="stack-md">
        <h2>Parte B · Producción práctica y situaciones ({exam.pesos.practica}%)</h2>
        {exam.parteB.map((q) => {
          if (q.tipo === 'opcion_multiple' && q.opciones) {
            const picked = answersB[q.id];
            return (
              <article key={q.id} className="exam-question-card">
                <strong>
                  {q.id}. {q.situacion}
                </strong>
                <div className="stack-sm">
                  {q.opciones.map((opt, idx) => {
                    let cls = 'option-btn';
                    if (result) {
                      if (idx === q.correcta) cls += ' is-correct';
                      else if (picked === idx) cls += ' is-wrong';
                    } else if (picked === idx) {
                      cls += ' is-picked';
                    }
                    return (
                      <button
                        key={idx}
                        type="button"
                        className={cls}
                        disabled={Boolean(result)}
                        onClick={() => setAnswersB((prev) => ({ ...prev, [q.id]: idx }))}
                      >
                        <span className="english-line" style={{ fontSize: 16 }}>
                          {opt}
                        </span>
                      </button>
                    );
                  })}
                </div>
                {result ? <p className="note-line">💡 {q.explicacion}</p> : null}
              </article>
            );
          }

          // ordenar_bloques
          const chosen = Array.isArray(answersB[q.id]) ? (answersB[q.id] as string[]) : [];
          const chosenCounts = new Map<string, number>();
          for (const block of chosen) {
            chosenCounts.set(block, (chosenCounts.get(block) ?? 0) + 1);
          }
          const usedCounts = new Map<string, number>();
          const remainingChips: string[] = [];
          for (const block of q.bloquesDesordenados ?? []) {
            const used = usedCounts.get(block) ?? 0;
            const chosenCount = chosenCounts.get(block) ?? 0;
            if (used < chosenCount) {
              usedCounts.set(block, used + 1);
            } else {
              remainingChips.push(block);
            }
          }

          return (
            <article key={q.id} className="exam-question-card">
              <div className="section-header">
                <strong>
                  {q.id}. {q.situacion}
                </strong>
                {!result && chosen.length > 0 ? (
                  <button
                    type="button"
                    className="btn btn-soft btn-sm"
                    onClick={() => setAnswersB((prev) => ({ ...prev, [q.id]: [] }))}
                  >
                    Reiniciar bloques
                  </button>
                ) : null}
              </div>

              <div className="block-tray" aria-label={`Frase armada para ${q.id}`}>
                {chosen.length === 0 ? (
                  <span className="note-line">
                    Toca los bloques de abajo en el orden correcto...
                  </span>
                ) : (
                  chosen.map((block, idx) => (
                    <button
                      key={`${block}-${idx}`}
                      type="button"
                      className="block-chip"
                      disabled={Boolean(result)}
                      onClick={() => removeBlockAt(q.id, idx)}
                    >
                      {block} ×
                    </button>
                  ))
                )}
              </div>

              {!result && remainingChips.length > 0 ? (
                <div className="toolbar-group">
                  {remainingChips.map((block, idx) => (
                    <button
                      key={`${block}-rem-${idx}`}
                      type="button"
                      className="btn btn-secondary btn-sm"
                      onClick={() => addBlockToAnswer(q.id, block)}
                    >
                      {block}
                    </button>
                  ))}
                </div>
              ) : null}

              {result ? (
                <div
                  className={
                    result.detallesB[q.id]
                      ? 'notice-banner notice-sage'
                      : 'notice-banner notice-crimson'
                  }
                >
                  <span>
                    {result.detallesB[q.id] ? '✓ Correcto: ' : 'Orden correcto: '}
                    <strong>{q.ordenCorrecto?.join(' ')}</strong> — {q.explicacion}
                  </span>
                </div>
              ) : null}
            </article>
          );
        })}
      </section>

      {/* PARTE C: ORAL CHALLENGE */}
      <section className="stack-md">
        <h2>Parte C · Reto oral guiado ({exam.pesos.oral}%)</h2>
        <p className="section-sub">
          Responde primero en voz alta sin mirar el modelo, grábate para escucharte y luego marca
          con sinceridad cada criterio que cumpliste.
        </p>

        {exam.parteC.map((oral) => {
          const checks = answersC[oral.id] ?? Array<boolean>(oral.criterios.length).fill(false);
          const isModelOpen = revealedModels.has(oral.id) || Boolean(result);

          return (
            <article key={oral.id} className="exam-question-card">
              <strong>
                {oral.id}. {oral.consignaEs}
              </strong>

              {oral.audioInterlocutorEn ? (
                <div className="card-subtle section-header">
                  <span className="note-line">
                    Tu interlocutor te habla (escucha antes de responder):
                  </span>
                  <div className="toolbar-group">
                    <button
                      type="button"
                      className="btn btn-primary btn-sm"
                      onClick={() => speak(oral.audioInterlocutorEn!, 1.0)}
                    >
                      ▶ Escuchar interlocutor
                    </button>
                    <button
                      type="button"
                      className="btn btn-soft btn-sm"
                      onClick={() => speak(oral.audioInterlocutorEn!, 0.72)}
                    >
                      🐢 Lento
                    </button>
                  </div>
                </div>
              ) : null}

              <VoiceRecorderControl label="Grabar mi respuesta oral" />

              <div>
                <button
                  type="button"
                  className="btn btn-soft btn-sm"
                  onClick={() =>
                    setRevealedModels((prev) => {
                      const next = new Set(prev);
                      if (next.has(oral.id)) next.delete(oral.id);
                      else next.add(oral.id);
                      return next;
                    })
                  }
                >
                  {isModelOpen ? 'Ocultar respuesta modelo' : 'Ver y escuchar respuesta modelo'}
                </button>
              </div>

              {isModelOpen ? (
                <div className="card-subtle stack-sm">
                  <p className="english-line">{oral.modeloEn}</p>
                  <p className="phonetic-line">{oral.modeloPron}</p>
                  <div className="toolbar-group">
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      onClick={() => speak(oral.modeloEn, 1.0)}
                    >
                      ▶ Escuchar modelo normal
                    </button>
                    <button
                      type="button"
                      className="btn btn-soft btn-sm"
                      onClick={() => speak(oral.modeloEn, 0.72)}
                    >
                      🐢 Lento
                    </button>
                  </div>
                </div>
              ) : null}

              <div className="stack-sm">
                <span className="note-line">
                  <strong>Autoevaluación (marca lo que lograste):</strong>
                </span>
                {oral.criterios.map((criterion, idx) => (
                  <label key={idx} className="rubric-item">
                    <input
                      type="checkbox"
                      checked={Boolean(checks[idx])}
                      disabled={Boolean(result)}
                      onChange={() => toggleRubricCheck(oral.id, idx, oral.criterios.length)}
                    />
                    <span>{criterion}</span>
                  </label>
                ))}
              </div>
            </article>
          );
        })}
      </section>

      {!result ? (
        <div className="utility-footer-bar">
          <span className="spanish-line">
            Cuando termines las Partes A, B y tu autoevaluación oral, entrega para ver tu desglose.
          </span>
          <button type="button" className="btn btn-primary" onClick={handleSubmit}>
            Entregar y calificar examen
          </button>
        </div>
      ) : null}
    </div>
  );
}
