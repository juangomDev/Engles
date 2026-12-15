import { curriculum, getNextStudyTarget, srsCategories } from '../lib/curriculumData';
import type { UserProgress } from '../types/progress';

interface DashboardViewProps {
  progress: UserProgress;
  dueCount: number;
  onOpenSession: (sessionId: string) => void;
  onOpenExam: (examId: string) => void;
  onOpenQuickCommute: () => void;
  onOpenSrs: () => void;
  onOpenRoadmap: () => void;
}

export function DashboardView({
  progress,
  dueCount,
  onOpenSession,
  onOpenExam,
  onOpenQuickCommute,
  onOpenSrs,
  onOpenRoadmap,
}: DashboardViewProps) {
  const completedSet = new Set(progress.sesionesCompletadas);
  const totalSessions = curriculum.sesiones.length;
  const completedCount = curriculum.sesiones.filter((s) => completedSet.has(s.id)).length;
  const passedExamsCount = curriculum.examenes.filter(
    (e) => progress.examenes[e.id]?.aprobado
  ).length;
  const progressPct = totalSessions > 0 ? Math.round((completedCount / totalSessions) * 100) : 0;
  const totalCatalogCards = srsCategories.reduce((sum, c) => sum + c.tarjetas.length, 0);

  const nextTarget = getNextStudyTarget(progress);

  function handleContinueToday() {
    if (nextTarget.kind === 'session') {
      onOpenSession(nextTarget.id);
    } else {
      onOpenExam(nextTarget.id);
    }
  }

  return (
    <div className="stack-lg">
      {/* Commute / Dead-Time Quick Card */}
      <section className="commute-banner-card" aria-label="Práctica rápida en tiempos muertos">
        <div className="stack-sm">
          <span className="eyebrow">🚌 ¿5–10 min libres en traslado o espera?</span>
          <h2 style={{ fontSize: 20 }}>Modo tiempos muertos (una mano · audífonos)</h2>
          <p className="note-line">
            Ráfaga rápida de SRS ({dueCount} pendientes hoy), escucha en bucle o mini-quiz táctil
            sin hablar en público.
          </p>
        </div>
        <button type="button" className="btn btn-primary" onClick={onOpenQuickCommute}>
          Abrir Modo tiempos muertos →
        </button>
      </section>

      {/* Main Study Focal Card */}
      <section className="hero-study-card" aria-label="Tu sesión de hoy">
        <div>
          <span className="eyebrow">Sesión completa · 10 / 15 / 20 / 15 min</span>
          <h1 style={{ marginTop: 6 }}>{nextTarget.label}</h1>
          <p className="hero-desc">{nextTarget.subtitle}</p>
          <div className="hero-actions">
            <button type="button" className="btn btn-primary" onClick={handleContinueToday}>
              Continuar hoy →
            </button>
            <button type="button" className="btn btn-secondary" onClick={onOpenSrs}>
              {dueCount > 0
                ? `Repasar ${dueCount} ${dueCount === 1 ? 'tarjeta' : 'tarjetas'} SRS`
                : 'Ver categorías SRS'}
            </button>
            <button type="button" className="btn btn-soft" onClick={onOpenRoadmap}>
              Ver ruta completa
            </button>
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
            <span className="spanish-line">Categorías SRS activas</span>
            <strong className="tabular">
              {progress.categoriasSrsActivas.length} / {srsCategories.length}
            </strong>
          </div>
          <div className="progress-row">
            <span className="spanish-line">Banco total SRS</span>
            <strong className="tabular">
              {totalCatalogCards + progress.tarjetasPersonales.length} tarjetas
            </strong>
          </div>
        </aside>
      </section>

      {/* Quick Category Preview */}
      <section className="stack-md">
        <div className="section-header">
          <div>
            <h2>Tus categorías SRS ({srsCategories.length} disponibles sin bloqueos)</h2>
            <p className="section-sub">
              Pre-creadas por tema para repasar en cualquier momento o sumarlas a tu cola diaria.
            </p>
          </div>
          <button type="button" className="btn btn-soft btn-sm" onClick={onOpenSrs}>
            Gestionar todas →
          </button>
        </div>

        <div className="planned-grid">
          {srsCategories.map((cat) => {
            const isActive = progress.categoriasSrsActivas.includes(cat.id);
            return (
              <button
                key={cat.id}
                type="button"
                className="planned-card"
                style={{ textAlign: 'left' }}
                onClick={onOpenSrs}
              >
                <div className="progress-row">
                  <span className={isActive ? 'badge badge-done' : 'badge badge-planned'}>
                    {isActive ? '✓ En diario' : `${cat.tarjetas.length} tarj.`}
                  </span>
                  <span className="note-line">#{cat.orden}</span>
                </div>
                <h4>{cat.titulo}</h4>
                <p>{cat.tarjetas.length} oraciones con audio</p>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
}
