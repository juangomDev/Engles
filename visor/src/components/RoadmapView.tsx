import {
  roadmapWeeks,
  sessionsByWeek,
  stageExams,
  weeklyExamByWeek,
} from '../lib/curriculumData';
import type { UserProgress } from '../types/progress';

interface RoadmapViewProps {
  progress: UserProgress;
  onOpenSession: (sessionId: string) => void;
  onOpenExam: (examId: string) => void;
}

export function RoadmapView({ progress, onOpenSession, onOpenExam }: RoadmapViewProps) {
  const completedSet = new Set(progress.sesionesCompletadas);
  const activeWeeks = roadmapWeeks.filter((w) => w.disponible);
  const plannedWeeks = roadmapWeeks.filter((w) => !w.disponible);

  return (
    <div className="stack-lg">
      <header className="stack-sm">
        <span className="eyebrow">Plan completo de 12 semanas · A1 → B1 inicial</span>
        <h1>Ruta de estudio y exámenes</h1>
        <p className="spanish-line">
          Todo el Mes 1 está disponible sin bloqueos: entra a cualquier sesión diaria o examen en el
          orden que prefieras.
        </p>
      </header>

      <section className="stack-md">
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
                        : 'Disponible'}
                    </span>
                  </button>
                ) : null}
              </article>
            );
          })}
        </div>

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

      <section className="stack-md">
        <div className="section-header">
          <div>
            <h2>Meses 2 y 3 · Ruta planificada (Semanas 5 a 12)</h2>
            <p className="section-sub">
              Cuando los redactes en tu PC dentro de <code>contenido/</code> y hagas{' '}
              <code>git push</code>, GitHub compilará tu nuevo <code>.apk</code> automáticamente.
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
    </div>
  );
}
