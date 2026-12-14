import { useRef, useState, type ChangeEvent } from 'react';
import {
  curriculum,
  getNextStudyTarget,
  roadmapWeeks,
  sessionsByWeek,
  stageExams,
  weeklyExamByWeek,
} from '../lib/curriculumData';
import type { UserProgress } from '../types/progress';

interface DashboardViewProps {
  progress: UserProgress;
  dueCount: number;
  onOpenSession: (sessionId: string) => void;
  onOpenExam: (examId: string) => void;
  onOpenSrs: () => void;
  onExportJson: () => void;
  onImportJson: (jsonText: string) => void;
  onExportAnki: () => void;
}

export function DashboardView({
  progress,
  dueCount,
  onOpenSession,
  onOpenExam,
  onOpenSrs,
  onExportJson,
  onImportJson,
  onExportAnki,
}: DashboardViewProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [importNotice, setImportNotice] = useState<{ tone: 'sage' | 'crimson'; text: string } | null>(
    null
  );

  const completedSet = new Set(progress.sesionesCompletadas);
  const totalSessions = curriculum.sesiones.length;
  const completedCount = curriculum.sesiones.filter((s) => completedSet.has(s.id)).length;
  const passedExamsCount = curriculum.examenes.filter(
    (e) => progress.examenes[e.id]?.aprobado
  ).length;
  const progressPct = totalSessions > 0 ? Math.round((completedCount / totalSessions) * 100) : 0;

  const nextTarget = getNextStudyTarget(progress);
  const activeWeeks = roadmapWeeks.filter((w) => w.disponible);
  const plannedWeeks = roadmapWeeks.filter((w) => !w.disponible);

  function handleContinueToday() {
    if (nextTarget.kind === 'session') {
      onOpenSession(nextTarget.id);
    } else {
      onOpenExam(nextTarget.id);
    }
  }

  function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        onImportJson(String(reader.result ?? ''));
        setImportNotice({ tone: 'sage', text: 'Respaldo importado correctamente.' });
      } catch (err) {
        const message = err instanceof Error ? err.message : 'No se pudo importar el archivo.';
        setImportNotice({ tone: 'crimson', text: message });
      } finally {
        if (fileInputRef.current) fileInputRef.current.value = '';
      }
    };
    reader.readAsText(file);
  }

  return (
    <div className="stack-lg">
      {/* Primary Focal Card */}
      <section className="hero-study-card" aria-label="Tu sesión de hoy">
        <div>
          <span className="eyebrow">Tu hora diaria · 10 / 15 / 20 / 15 min</span>
          <h1 style={{ marginTop: 6 }}>{nextTarget.label}</h1>
          <p className="hero-desc">{nextTarget.subtitle}</p>
          <div className="hero-actions">
            <button type="button" className="btn btn-primary" onClick={handleContinueToday}>
              Continuar hoy →
            </button>
            {dueCount > 0 ? (
              <button type="button" className="btn btn-secondary" onClick={onOpenSrs}>
                Repasar {dueCount} {dueCount === 1 ? 'tarjeta' : 'tarjetas'} SRS
              </button>
            ) : (
              <button type="button" className="btn btn-secondary" onClick={onOpenSrs}>
                Abrir Mis frases (SRS)
              </button>
            )}
          </div>
        </div>

        <aside className="progress-summary-panel" aria-label="Resumen de avance">
          <div className="progress-row">
            <span className="metric-label">Avance Mes 1</span>
            <span className="metric-value">{progressPct}%</span>
          </div>
          <div className="progress-bar-track" aria-hidden="true">
            <div className="progress-bar-fill" style={{ width: `${progressPct}%` }} />
          </div>
          <div className="progress-row">
            <span className="spanish-line">Sesiones completadas</span>
            <strong className="tabular">
              {completedCount} / {totalSessions}
            </strong>
          </div>
          <div className="progress-row">
            <span className="spanish-line">Exámenes aprobados</span>
            <strong className="tabular">
              {passedExamsCount} / {curriculum.examenes.length}
            </strong>
          </div>
          <div className="progress-row">
            <span className="spanish-line">Tarjetas en tu mazo SRS</span>
            <strong className="tabular">{progress.tarjetasSrs.length}</strong>
          </div>
        </aside>
      </section>

      {/* Active Month 1 Weeks */}
      <section className="stack-md">
        <div className="section-header">
          <div>
            <h2>Mes 1 · Etapa 1 (A1 práctico)</h2>
            <p className="section-sub">
              5 sesiones prácticas por semana + 1 examen comunicativo + 1 día libre o repaso ligero.
            </p>
          </div>
        </div>

        <div className="weeks-grid">
          {activeWeeks.map((week) => {
            const weekSessions = sessionsByWeek.get(week.semana) ?? [];
            const weekExam = weeklyExamByWeek.get(week.semana);
            const weekDoneCount = weekSessions.filter((s) => completedSet.has(s.id)).length;
            const examRecord = weekExam ? progress.examenes[weekExam.id] : undefined;

            return (
              <article key={week.semana} className="week-card">
                <div className="week-head">
                  <div>
                    <span className="eyebrow">Semana {week.semana}</span>
                    <h3 style={{ marginTop: 2 }}>{week.titulo}</h3>
                  </div>
                  <span
                    className={
                      weekDoneCount === weekSessions.length && examRecord?.aprobado
                        ? 'badge badge-done'
                        : 'badge badge-active'
                    }
                  >
                    {weekDoneCount}/{weekSessions.length} días
                  </span>
                </div>

                <p className="note-line">{week.objetivo}</p>

                <div className="day-list">
                  {weekSessions.map((session) => {
                    const isDone = completedSet.has(session.id);
                    return (
                      <button
                        key={session.id}
                        type="button"
                        className={isDone ? 'day-row-btn is-done' : 'day-row-btn'}
                        onClick={() => onOpenSession(session.id)}
                      >
                        <span className="day-row-left">
                          <span className="day-num">Día {session.dia}</span>
                          <span className="day-title">{session.titulo}</span>
                        </span>
                        <span className="note-line">{isDone ? '✓ Listo' : '60 min'}</span>
                      </button>
                    );
                  })}
                </div>

                {weekExam ? (
                  <button
                    type="button"
                    className={examRecord?.aprobado ? 'exam-row-btn is-passed' : 'exam-row-btn'}
                    onClick={() => onOpenExam(weekExam.id)}
                  >
                    <span>Examen Semana {week.semana} · Evaluación comunicativa</span>
                    <span className="tabular">
                      {examRecord
                        ? `${examRecord.aprobado ? '✓ ' : ''}Mejor: ${examRecord.mejorTotal}%`
                        : 'Pendiente'}
                    </span>
                  </button>
                ) : null}
              </article>
            );
          })}
        </div>

        {/* Stage 1 Integrative Exam */}
        {stageExams.map((exam) => {
          const rec = progress.examenes[exam.id];
          return (
            <div key={exam.id} className="card">
              <div className="section-header">
                <div>
                  <span className="eyebrow">Cierre del Mes 1 · Simulación de 5 turnos</span>
                  <h3 style={{ marginTop: 4 }}>{exam.titulo}</h3>
                  <p className="note-line" style={{ marginTop: 4 }}>
                    {exam.descripcion}
                  </p>
                </div>
                <button
                  type="button"
                  className={rec?.aprobado ? 'btn btn-success' : 'btn btn-primary'}
                  onClick={() => onOpenExam(exam.id)}
                >
                  {rec
                    ? `${rec.aprobado ? '✓ Aprobado' : 'Reintentar'} (${rec.mejorTotal}%)`
                    : 'Abrir Examen de Etapa 1'}
                </button>
              </div>
            </div>
          );
        })}
      </section>

      {/* Planned Roadmap Months 2 & 3 */}
      <section className="stack-md">
        <div className="section-header">
          <div>
            <h2>Meses 2 y 3 · Ruta planificada (Semanas 5 a 12)</h2>
            <p className="section-sub">
              Cuando termines el Mes 1, agrega sus archivos Markdown desde{' '}
              <code>contenido/plantillas/</code> y aparecerán aquí automáticamente.
            </p>
          </div>
        </div>

        <div className="planned-grid">
          {plannedWeeks.map((week) => (
            <article key={week.semana} className="planned-card">
              <div className="progress-row">
                <span className="badge badge-planned">Semana {week.semana}</span>
                <span className="note-line">{week.nivel}</span>
              </div>
              <h4>{week.titulo}</h4>
              <p>{week.objetivo}</p>
            </article>
          ))}
        </div>
      </section>

      {/* Backup & Anki Export Bar */}
      <section className="utility-footer-bar" aria-label="Respaldo y exportación">
        <div>
          <strong>Respaldo local y Anki</strong>
          <p className="note-line">
            Tu avance se guarda en este navegador. Exporta un respaldo JSON o lleva tu mazo a Anki.
          </p>
        </div>
        <div className="toolbar-group">
          <button type="button" className="btn btn-secondary btn-sm" onClick={onExportJson}>
            Exportar progreso (.json)
          </button>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => fileInputRef.current?.click()}
          >
            Importar progreso
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="application/json,.json"
            style={{ display: 'none' }}
            onChange={handleFileChange}
          />
          <button
            type="button"
            className="btn btn-soft btn-sm"
            disabled={progress.tarjetasSrs.length === 0}
            onClick={onExportAnki}
          >
            Exportar a Anki (.tsv)
          </button>
        </div>
      </section>

      {importNotice ? (
        <div
          className={
            importNotice.tone === 'sage' ? 'notice-banner notice-sage' : 'notice-banner notice-crimson'
          }
          role="status"
        >
          <span>{importNotice.text}</span>
          <button
            type="button"
            className="btn btn-soft btn-sm"
            onClick={() => setImportNotice(null)}
          >
            Cerrar
          </button>
        </div>
      ) : null}
    </div>
  );
}
