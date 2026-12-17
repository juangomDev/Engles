import { useEffect, useState, type FormEvent } from 'react';
import { sessionsById, srsCategories } from '../lib/curriculumData';
import { speechController } from '../lib/speech';
import { getCategoryPracticeQueue, isCategoryLocked } from '../lib/srs';
import type { ResolvedSrsCard, SrsRating, UserProgress } from '../types/progress';
import { BulbIcon, LockIcon, PlayIcon, SlowSpeedIcon } from './AppIcons';

interface SrsDeckViewProps {
  progress: UserProgress;
  todayIso: string;
  globalDueCards: ResolvedSrsCard[];
  selectedVoice: SpeechSynthesisVoice | null;
  focusCategoriesSignal?: number;
  onReviewCard: (cardId: string, rating: SrsRating, countNewQuota: boolean) => void;
  onToggleCategoryActive: (categoryId: string) => void;
  onAddPersonalCard: (en: string, es: string, pron?: string, nota?: string) => void;
  onRemovePersonalCard: (cardId: string) => void;
  onExportAnki: () => void;
}

export function SrsDeckView({
  progress,
  todayIso,
  globalDueCards,
  selectedVoice,
  focusCategoriesSignal,
  onReviewCard,
  onToggleCategoryActive,
  onAddPersonalCard,
  onRemovePersonalCard,
  onExportAnki,
}: SrsDeckViewProps) {
  const [practiceCategoryId, setPracticeCategoryId] = useState<string | null>(null);
  const [practiceCursor, setPracticeCursor] = useState(0);
  const [flipped, setFlipped] = useState(false);

  // Sentence Mining form
  const [en, setEn] = useState('');
  const [es, setEs] = useState('');
  const [pron, setPron] = useState('');
  const [nota, setNota] = useState('');
  const [formMsg, setFormMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!focusCategoriesSignal) return;
    setPracticeCategoryId(null);
    const el = document.getElementById('srs-categories-section');
    el?.scrollIntoView?.({ behavior: 'smooth', block: 'start' });
  }, [focusCategoriesSignal]);

  const activeCategorySet = new Set(progress.categoriasSrsActivas);
  const practiceCategory = practiceCategoryId
    ? srsCategories.find((c) => c.id === practiceCategoryId) ?? null
    : null;
  const practiceQueue = practiceCategoryId
    ? getCategoryPracticeQueue(progress, srsCategories, practiceCategoryId, todayIso)
    : [];
  const currentPracticeCard = practiceQueue[practiceCursor % Math.max(1, practiceQueue.length)] ?? null;
  const currentGlobalCard = globalDueCards[0] ?? null;

  function speak(text: string, rate = 1.0) {
    speechController.speakText(text, rate, selectedVoice);
  }

  function formatSuggestedLabel(sugeridaTras: string): string {
    if (sugeridaTras === 'inicio') return 'Sugerida desde el Día 1';
    const session = sessionsById.get(sugeridaTras);
    return session
      ? `Sugerida tras Semana ${session.semana} · Día ${session.dia}`
      : `Sugerida tras ${sugeridaTras}`;
  }

  function handleAddSubmit(event: FormEvent) {
    event.preventDefault();
    if (!en.trim() || !es.trim()) return;
    onAddPersonalCard(en, es, pron, nota);
    setEn('');
    setEs('');
    setPron('');
    setNota('');
    setFormMsg('Frase guardada en Mis frases (lista para repasar hoy en tu cola SRS).');
  }

  // Focused free practice mode for a single category
  if (practiceCategory && currentPracticeCard) {
    const isCatActive = activeCategorySet.has(practiceCategory.id);
    return (
      <div className="stack-lg">
        <div className="session-top-bar">
          <button
            type="button"
            className="btn btn-soft btn-sm"
            onClick={() => {
              setPracticeCategoryId(null);
              setPracticeCursor(0);
              setFlipped(false);
            }}
          >
            ← Volver a categorías
          </button>
          <span className="badge badge-active tabular">
            {practiceQueue.length} tarjetas en práctica
          </span>
        </div>

        <header className="stack-sm">
          <span className="eyebrow">Práctica libre por categoría</span>
          <h1>Practicando categoría: {practiceCategory.titulo}</h1>
          <p className="note-line">
            {isCatActive
              ? 'Esta categoría está activa en tu cola diaria.'
              : 'Categoría en práctica libre: tu avance SM-2 se guarda sin saturar tu cola diaria.'}
          </p>
        </header>

        <div className="srs-flashcard">
          <div className="section-header">
            <span className="badge badge-planned">
              Tarjeta {(practiceCursor % practiceQueue.length) + 1} de {practiceQueue.length}
            </span>
            <div className="toolbar-group">
              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={() => speak(currentPracticeCard.en, 1.0)}
              >
                <PlayIcon size={13} /> Normal
              </button>
              <button
                type="button"
                className="btn btn-soft btn-sm"
                onClick={() => speak(currentPracticeCard.en, 0.72)}
              >
                <SlowSpeedIcon size={14} /> Lento
              </button>
            </div>
          </div>

          <p className="english-line" style={{ fontSize: 22 }}>
            {currentPracticeCard.en}
          </p>

          {!flipped ? (
            <button type="button" className="btn btn-secondary" onClick={() => setFlipped(true)}>
              Mostrar respuesta
            </button>
          ) : (
            <div className="stack-sm">
              <p className="spanish-line">
                <strong>ES:</strong> {currentPracticeCard.es}
              </p>
              <p className="phonetic-line">{currentPracticeCard.pron}</p>
              {currentPracticeCard.linking ? (
                <span className="badge badge-linking">Linking: {currentPracticeCard.linking}</span>
              ) : null}
              {currentPracticeCard.nota ? (
                <p className="note-line">
                  <BulbIcon size={14} /> {currentPracticeCard.nota}
                </p>
              ) : null}

              <div className="srs-rating-grid" style={{ marginTop: 8 }}>
                {(
                  [
                    ['otra_vez', 'Otra vez', 'Repetir', 'rating-again'],
                    ['dificil', 'Difícil', 'Pronto', 'rating-hard'],
                    ['bien', 'Bien', 'Normal', 'rating-good'],
                    ['facil', 'Fácil', 'Salto', 'rating-easy'],
                  ] as const
                ).map(([rating, title, sub, cls]) => (
                  <button
                    key={rating}
                    type="button"
                    className={`rating-btn ${cls}`}
                    onClick={() => {
                      onReviewCard(currentPracticeCard.id, rating, isCatActive);
                      setFlipped(false);
                      setPracticeCursor((c) => c + 1);
                    }}
                  >
                    {title}
                    <small>{sub}</small>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="stack-lg">
      <header className="section-header">
        <div>
          <span className="eyebrow">Repetición espaciada por categorías + Sentence Mining</span>
          <h1 style={{ marginTop: 4 }}>Repaso SRS y Categorías</h1>
          <p className="section-sub">
            Todas las categorías están disponibles para practicar cuando quieras. Tu cola diaria
            repasa las categorías activas + Mis frases (máx. {progress.limiteNuevasDiarias} nuevas
            al día).
          </p>
        </div>
        <button type="button" className="btn btn-secondary btn-sm" onClick={onExportAnki}>
          Exportar a Anki (.tsv)
        </button>
      </header>

      {/* Global Daily SRS Queue */}
      <section className="stack-md" aria-label="Cola diaria de repaso SRS">
        {currentGlobalCard ? (
          <div className="srs-flashcard">
            <div className="section-header">
              <div className="toolbar-group">
                <span className="badge badge-active tabular">
                  Cola diaria hoy: {globalDueCards.length}
                </span>
                <span className="badge badge-planned">{currentGlobalCard.categoriaTitulo}</span>
              </div>
              <div className="toolbar-group">
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  onClick={() => speak(currentGlobalCard.en, 1.0)}
                >
                  <PlayIcon size={13} /> Normal
                </button>
                <button
                  type="button"
                  className="btn btn-soft btn-sm"
                  onClick={() => speak(currentGlobalCard.en, 0.72)}
                >
                  <SlowSpeedIcon size={14} /> Lento
                </button>
              </div>
            </div>

            <p className="english-line" style={{ fontSize: 22 }}>
              {currentGlobalCard.en}
            </p>

            {!flipped ? (
              <div>
                <button type="button" className="btn btn-secondary" onClick={() => setFlipped(true)}>
                  Mostrar respuesta
                </button>
              </div>
            ) : (
              <div className="stack-sm">
                <p className="spanish-line">
                  <strong>Significado:</strong> {currentGlobalCard.es}
                </p>
                <p className="phonetic-line">{currentGlobalCard.pron}</p>
                {currentGlobalCard.linking ? (
                  <span className="badge badge-linking">Linking: {currentGlobalCard.linking}</span>
                ) : null}
                {currentGlobalCard.nota ? (
                  <p className="note-line">
                    <BulbIcon size={14} /> {currentGlobalCard.nota}
                  </p>
                ) : null}

                <div className="srs-rating-grid" style={{ marginTop: 8 }}>
                  {(
                    [
                      ['otra_vez', 'Otra vez', 'Repetir hoy', 'rating-again'],
                      ['dificil', 'Difícil', 'Volver pronto', 'rating-hard'],
                      ['bien', 'Bien', 'Subir intervalo', 'rating-good'],
                      ['facil', 'Fácil', 'Salto largo', 'rating-easy'],
                    ] as const
                  ).map(([rating, title, sub, cls]) => (
                    <button
                      key={rating}
                      type="button"
                      className={`rating-btn ${cls}`}
                      onClick={() => {
                        onReviewCard(currentGlobalCard.id, rating, true);
                        setFlipped(false);
                      }}
                    >
                      {title}
                      <small>{sub}</small>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="notice-banner notice-sage">
            <span>
              <strong>Al día por hoy.</strong> Terminaste tu cola diaria SRS. Puedes activar otra
              categoría abajo o entrar a practicar cualquier tema libremente.
            </span>
          </div>
        )}
      </section>

      {/* Pre-created Categories Grid */}
      <section id="srs-categories-section" className="stack-md">
        <div>
          <h2>Categorías SRS del Mes 1 ({srsCategories.length})</h2>
          <p className="section-sub">
            Activa el interruptor de las categorías que quieras recibir en tu repaso diario o toca{' '}
            <strong>Practicar ahora</strong> en cualquiera.
          </p>
        </div>

        <div className="category-grid">
          {srsCategories.map((cat) => {
            const locked = isCategoryLocked(cat, progress);
            const isActive = activeCategorySet.has(cat.id);
            const reviewedCount = cat.tarjetas.filter(
              (t) => Boolean(progress.estadoTarjetasSrs[t.id]?.ultimaRevision)
            ).length;

            return (
              <article
                key={cat.id}
                data-testid={`srs-cat-${cat.id}`}
                className={locked ? 'category-card is-locked' : 'category-card'}
              >
                <div className="week-head">
                  <div>
                    <span className="eyebrow">Categoría {cat.orden}</span>
                    <h3 style={{ marginTop: 2 }}>{cat.titulo}</h3>
                  </div>
                  <span className={isActive ? 'badge badge-done' : 'badge badge-planned'}>
                    {reviewedCount}/{cat.tarjetas.length} vistas
                  </span>
                </div>

                <p className="note-line">{cat.descripcion}</p>
                <span className="note-line">{formatSuggestedLabel(cat.sugeridaTras)}</span>

                {locked ? (
                  <div className="notice-banner notice-ochre">
                    <span>
                      <LockIcon size={14} /> Bloqueada hasta completar {cat.sugeridaTras} (puedes
                      desactivar candados en Ajustes).
                    </span>
                  </div>
                ) : (
                  <div className="stack-sm">
                    <label className="toggle-row">
                      <span>Activa en mi repaso diario</span>
                      <input
                        type="checkbox"
                        checked={isActive}
                        onChange={() => onToggleCategoryActive(cat.id)}
                      />
                    </label>
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      onClick={() => {
                        setPracticeCategoryId(cat.id);
                        setPracticeCursor(0);
                        setFlipped(false);
                      }}
                    >
                      Practicar ahora ({cat.tarjetas.length} tarjetas)
                    </button>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      </section>

      {/* Sentence Mining Form */}
      <section className="card stack-md">
        <div>
          <h2>Mis frases (Sentence Mining)</h2>
          <p className="section-sub">
            Guarda oraciones reales que escuches en videos, trabajo o tu día a día; entran directo a
            tu repaso SRS de hoy.
          </p>
        </div>

        <form className="stack-sm" onSubmit={handleAddSubmit}>
          <div className="chunk-grid">
            <label className="field-label">
              Oración en inglés
              <input
                type="text"
                className="field-input"
                value={en}
                onChange={(e) => setEn(e.target.value)}
                placeholder="Ej. I figured it out after a few tries."
                required
              />
            </label>
            <label className="field-label">
              Significado en español
              <input
                type="text"
                className="field-input"
                value={es}
                onChange={(e) => setEs(e.target.value)}
                placeholder="Ej. Lo resolví después de unos intentos."
                required
              />
            </label>
          </div>
          <div className="chunk-grid">
            <label className="field-label">
              Pronunciación guía (opcional)
              <input
                type="text"
                className="field-input"
                value={pron}
                onChange={(e) => setPron(e.target.value)}
                placeholder="Ej. Ái fíguerd it áut..."
              />
            </label>
            <label className="field-label">
              Contexto o fuente (opcional)
              <input
                type="text"
                className="field-input"
                value={nota}
                onChange={(e) => setNota(e.target.value)}
                placeholder="Ej. Escuchada en el trabajo / video"
              />
            </label>
          </div>
          <div className="toolbar-group">
            <button type="submit" className="btn btn-primary">
              Guardar en mi mazo SRS
            </button>
            {en.trim() ? (
              <button
                type="button"
                className="btn btn-soft btn-sm"
                onClick={() => speak(en, 1.0)}
              >
                ▶ Probar audio
              </button>
            ) : null}
            {formMsg ? <span className="note-line">{formMsg}</span> : null}
          </div>
        </form>

        {progress.tarjetasPersonales.length > 0 ? (
          <div className="chunk-grid" style={{ marginTop: 8 }}>
            {progress.tarjetasPersonales.map((card) => (
              <article key={card.id} className="chunk-card">
                <p className="english-line">{card.en}</p>
                <p className="spanish-line">{card.es}</p>
                <div className="toolbar-group">
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={() => speak(card.en, 1.0)}
                  >
                    ▶ Normal
                  </button>
                  <button
                    type="button"
                    className="btn btn-danger-soft btn-sm"
                    onClick={() => onRemovePersonalCard(card.id)}
                  >
                    Eliminar
                  </button>
                </div>
              </article>
            ))}
          </div>
        ) : null}
      </section>
    </div>
  );
}
