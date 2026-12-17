import { curriculum, getNextStudyTarget, sessionsById } from '../lib/curriculumData';
import type { UserProgress } from '../types/progress';
import {
  BoltIcon,
  CardsIcon,
  CheckIcon,
  ChevronRightIcon,
  FlameIcon,
  GridIcon,
  HeadphonesIcon,
  MapIcon,
  PlayIcon,
} from './AppIcons';

interface DashboardViewProps {
  progress: UserProgress;
  dueCount: number;
  streakDays: number;
  onOpenSession: (sessionId: string) => void;
  onOpenExam: (examId: string) => void;
  onOpenQuickCommute: () => void;
  onOpenSrs: () => void;
  onOpenCategories: () => void;
  onOpenRoadmap: () => void;
}

const RING_RADIUS = 22;
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;

export function DashboardView({
  progress,
  dueCount,
  streakDays,
  onOpenSession,
  onOpenExam,
  onOpenQuickCommute,
  onOpenSrs,
  onOpenCategories,
  onOpenRoadmap,
}: DashboardViewProps) {
  const completedSet = new Set(progress.sesionesCompletadas);
  const totalSessions = curriculum.sesiones.length;
  const completedCount = curriculum.sesiones.filter((s) => completedSet.has(s.id)).length;
  const passedExamsCount = curriculum.examenes.filter(
    (e) => progress.examenes[e.id]?.aprobado
  ).length;
  const progressPct = totalSessions > 0 ? Math.round((completedCount / totalSessions) * 100) : 0;
  const ringOffset = RING_CIRCUMFERENCE * (1 - progressPct / 100);

  const nextTarget = getNextStudyTarget(progress);
  const targetSession = nextTarget.kind === 'session' ? sessionsById.get(nextTarget.id) : undefined;

  const heroKicker = targetSession
    ? `Semana ${targetSession.semana} · Día ${targetSession.dia}`
    : 'Evaluación pendiente';
  const heroTitle = targetSession ? targetSession.titulo : nextTarget.label;
  const ctaLabel = nextTarget.kind === 'session' ? 'Iniciar sesión de hoy' : 'Abrir evaluación';
  const durationChips =
    nextTarget.kind === 'session'
      ? ['10m SRS', '15m Input', '20m Voz', '15m Reto']
      : ['Parte A · Oído', 'Parte B · Orden', 'Parte C · Oral', '80% meta'];

  function handleContinueToday() {
    if (nextTarget.kind === 'session') {
      onOpenSession(nextTarget.id);
    } else {
      onOpenExam(nextTarget.id);
    }
  }

  return (
    <div className="hoy-root">
      {/* Compact Native Top Header with Streak Pill */}
      <header className="hoy-header">
        <div>
          <div className="hoy-kicker">Mes 1 · A1 → B1 · Offline</div>
          <h1 className="hoy-title">Tu práctica de hoy</h1>
        </div>
        <div
          className="streak-pill"
          aria-label={`Racha de estudio: ${streakDays} ${streakDays === 1 ? 'día' : 'días'}`}
        >
          <FlameIcon size={15} className="streak-pill-icon" />
          <span>
            {streakDays} {streakDays === 1 ? 'día' : 'días'}
          </span>
        </div>
      </header>

      {/* Main Focal Hero Card */}
      <section className="hoy-hero-card" aria-label="Tu sesión de hoy">
        <div className="hoy-hero-top">
          <div>
            <span className="hoy-hero-eyebrow">{heroKicker}</span>
            <h2 className="hoy-hero-title">{heroTitle}</h2>
          </div>
          <div
            className="hoy-ring-wrap"
            aria-label={`Avance Mes 1: ${progressPct}%`}
          >
            <svg width="56" height="56" viewBox="0 0 56 56" className="hoy-ring-svg" aria-hidden="true">
              <circle cx="28" cy="28" r={RING_RADIUS} className="hoy-ring-track" />
              <circle
                cx="28"
                cy="28"
                r={RING_RADIUS}
                className="hoy-ring-fill"
                strokeDasharray={RING_CIRCUMFERENCE}
                strokeDashoffset={ringOffset}
              />
            </svg>
            <span className="hoy-ring-text">{progressPct}%</span>
          </div>
        </div>

        <div className="hoy-chips-4" aria-label="Distribución de bloques">
          {durationChips.map((chip) => (
            <span key={chip} className="hoy-chip">
              {chip}
            </span>
          ))}
        </div>

        <button type="button" className="hoy-cta-btn" onClick={handleContinueToday}>
          <PlayIcon size={15} />
          <span>{ctaLabel}</span>
        </button>
      </section>

      {/* 4-Tile Quick Action Strip */}
      <nav className="hoy-strip-4" aria-label="Accesos rápidos">
        <button type="button" className="hoy-sq-btn" onClick={onOpenQuickCommute}>
          <span className="hoy-sq-ico">
            <BoltIcon size={18} />
          </span>
          <span className="hoy-sq-label">Rápido</span>
        </button>
        <button type="button" className="hoy-sq-btn" onClick={onOpenSrs}>
          <span className="hoy-sq-ico">
            <CardsIcon size={18} />
          </span>
          <span className="hoy-sq-label">SRS ({dueCount})</span>
        </button>
        <button type="button" className="hoy-sq-btn" onClick={onOpenRoadmap}>
          <span className="hoy-sq-ico">
            <MapIcon size={18} />
          </span>
          <span className="hoy-sq-label">Ruta</span>
        </button>
        <button type="button" className="hoy-sq-btn" onClick={onOpenCategories}>
          <span className="hoy-sq-ico">
            <GridIcon size={18} />
          </span>
          <span className="hoy-sq-label">Temas</span>
        </button>
      </nav>

      {/* Compact Native Row Cards */}
      <section className="hoy-row-list" aria-label="Accesos y progreso">
        <button type="button" className="hoy-row-card" onClick={onOpenQuickCommute}>
          <div className="hoy-row-left">
            <span className="hoy-row-ico">
              <HeadphonesIcon size={18} />
            </span>
            <div className="hoy-row-body">
              <div className="hoy-row-title">Modo tiempos muertos</div>
              <div className="hoy-row-sub">
                {dueCount} {dueCount === 1 ? 'pendiente' : 'pendientes'} · una mano · audífonos
              </div>
            </div>
          </div>
          <ChevronRightIcon size={18} className="hoy-chevron" />
        </button>

        <button
          type="button"
          className="hoy-row-card"
          aria-label="Resumen de avance Mes 1"
          onClick={onOpenRoadmap}
        >
          <div className="hoy-row-left">
            <span className="hoy-row-ico is-mint">
              <CheckIcon size={18} />
            </span>
            <div className="hoy-row-body">
              <div className="hoy-row-title">
                Avance Mes 1 · {completedCount} / {totalSessions}
                {passedExamsCount > 0 ? ` · ${passedExamsCount} ex.` : ''}
              </div>
              <div className="hoy-progress-track" aria-hidden="true">
                <div className="hoy-progress-fill" style={{ width: `${progressPct}%` }} />
              </div>
            </div>
          </div>
          <span className="hoy-pct">{progressPct}%</span>
        </button>
      </section>
    </div>
  );
}
