import { useState, type FormEvent } from 'react';
import { speechController } from '../lib/speech';
import type { SrsCard, SrsRating } from '../types/progress';

type DeckFilter = 'all' | 'due' | 'personal' | 'curso';

interface SrsDeckViewProps {
  allCards: SrsCard[];
  dueCards: SrsCard[];
  selectedVoice: SpeechSynthesisVoice | null;
  onReviewCard: (cardId: string, rating: SrsRating) => void;
  onAddPersonalCard: (en: string, es: string, pron?: string, nota?: string) => void;
  onTogglePriority: (cardId: string) => void;
  onRemoveCard: (cardId: string) => void;
  onExportAnki: () => void;
}

export function SrsDeckView({
  allCards,
  dueCards,
  selectedVoice,
  onReviewCard,
  onAddPersonalCard,
  onTogglePriority,
  onRemoveCard,
  onExportAnki,
}: SrsDeckViewProps) {
  const [flipped, setFlipped] = useState(false);
  const [hideArchiveEnglish, setHideArchiveEnglish] = useState(false);
  const [filter, setFilter] = useState<DeckFilter>('all');

  const [en, setEn] = useState('');
  const [es, setEs] = useState('');
  const [pron, setPron] = useState('');
  const [nota, setNota] = useState('');
  const [formMsg, setFormMsg] = useState<string | null>(null);

  const currentDue = dueCards[0] ?? null;
  const dueIds = new Set(dueCards.map((c) => c.id));

  const filteredCards = allCards.filter((card) => {
    if (filter === 'due') return dueIds.has(card.id);
    if (filter === 'personal') return card.origen === 'personal';
    if (filter === 'curso') return card.origen === 'curso';
    return true;
  });

  function speak(text: string, rate = 1.0) {
    speechController.speakText(text, rate, selectedVoice);
  }

  function handleAddSubmit(event: FormEvent) {
    event.preventDefault();
    if (!en.trim() || !es.trim()) return;
    onAddPersonalCard(en, es, pron, nota);
    setEn('');
    setEs('');
    setPron('');
    setNota('');
    setFormMsg('Frase guardada en tu mazo SRS (lista para repasar hoy).');
  }

  return (
    <div className="stack-lg">
      <header className="section-header">
        <div>
          <span className="eyebrow">Repetición espaciada + Sentence Mining</span>
          <h1 style={{ marginTop: 4 }}>Repaso SRS y Mis frases</h1>
          <p className="section-sub">
            Repasa oraciones completas con audio justo antes de olvidarlas y agrega frases reales de
            tu día a día.
          </p>
        </div>
        <button
          type="button"
          className="btn btn-secondary"
          disabled={allCards.length === 0}
          onClick={onExportAnki}
        >
          Exportar a Anki (.tsv)
        </button>
      </header>

      {/* Live SRS Review Area */}
      <section className="stack-md" aria-label="Repaso diario SRS">
        {currentDue ? (
          <div className="srs-flashcard">
            <div className="section-header">
              <div className="toolbar-group">
                <span className="badge badge-active tabular">
                  Pendientes hoy: {dueCards.length}
                </span>
                <span className="badge badge-planned">
                  {currentDue.origen === 'personal' ? 'Sentence Mining' : 'Chunk del curso'}
                </span>
              </div>
              <div className="toolbar-group">
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  onClick={() => speak(currentDue.en, 1.0)}
                >
                  ▶ Normal
                </button>
                <button
                  type="button"
                  className="btn btn-soft btn-sm"
                  onClick={() => speak(currentDue.en, 0.72)}
                >
                  🐢 Lento
                </button>
              </div>
            </div>

            <p className="english-line" style={{ fontSize: 23 }}>
              {currentDue.en}
            </p>

            {!flipped ? (
              <div>
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setFlipped(true)}
                >
                  Mostrar respuesta
                </button>
              </div>
            ) : (
              <div className="stack-sm">
                <p className="spanish-line">
                  <strong>Significado:</strong> {currentDue.es}
                </p>
                <p className="phonetic-line">{currentDue.pron}</p>
                {currentDue.linking ? (
                  <span className="badge badge-linking">Linking: {currentDue.linking}</span>
                ) : null}
                {currentDue.nota ? <p className="note-line">💡 {currentDue.nota}</p> : null}

                <div className="srs-rating-grid" style={{ marginTop: 10 }}>
                  <button
                    type="button"
                    className="rating-btn rating-again"
                    onClick={() => {
                      onReviewCard(currentDue.id, 'otra_vez');
                      setFlipped(false);
                    }}
                  >
                    Otra vez
                    <small>Repetir hoy</small>
                  </button>
                  <button
                    type="button"
                    className="rating-btn rating-hard"
                    onClick={() => {
                      onReviewCard(currentDue.id, 'dificil');
                      setFlipped(false);
                    }}
                  >
                    Difícil
                    <small>Volver pronto</small>
                  </button>
                  <button
                    type="button"
                    className="rating-btn rating-good"
                    onClick={() => {
                      onReviewCard(currentDue.id, 'bien');
                      setFlipped(false);
                    }}
                  >
                    Bien
                    <small>Subir intervalo</small>
                  </button>
                  <button
                    type="button"
                    className="rating-btn rating-easy"
                    onClick={() => {
                      onReviewCard(currentDue.id, 'facil');
                      setFlipped(false);
                    }}
                  >
                    Fácil
                    <small>Salto largo</small>
                  </button>
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="notice-banner notice-sage">
            <span>
              <strong>Al día por hoy.</strong> No tienes tarjetas vencidas ahora mismo. Completa tu
              sesión diaria o agrega una frase real abajo.
            </span>
          </div>
        )}
      </section>

      {/* Sentence Mining Form */}
      <section className="card stack-md">
        <div>
          <h2>Añadir frase propia (Sentence Mining)</h2>
          <p className="section-sub">
            Guarda oraciones completas que escuches en videos, canciones, trabajo o que te falten al
            hablar.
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
                placeholder="Ej. Escuchada en YouTube / trabajo"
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
      </section>

      {/* Deck Archive */}
      <section className="card stack-md">
        <div className="section-header">
          <h2>Tu mazo completo ({allCards.length})</h2>
          <div className="toolbar-group">
            {(
              [
                ['all', 'Todas'],
                ['due', 'Vencidas hoy'],
                ['personal', 'Mis frases'],
                ['curso', 'Del curso'],
              ] as const
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                className={filter === key ? 'btn btn-soft btn-sm is-selected' : 'btn btn-soft btn-sm'}
                onClick={() => setFilter(key)}
              >
                {label}
              </button>
            ))}
            <button
              type="button"
              className={hideArchiveEnglish ? 'btn btn-soft btn-sm is-selected' : 'btn btn-soft btn-sm'}
              onClick={() => setHideArchiveEnglish((v) => !v)}
            >
              {hideArchiveEnglish ? 'Mostrar inglés' : 'Ocultar inglés'}
            </button>
          </div>
        </div>

        {filteredCards.length === 0 ? (
          <p className="note-line">
            Todavía no hay tarjetas en esta vista. Completa el Día 1 o añade una frase arriba.
          </p>
        ) : (
          <div className="chunk-grid">
            {filteredCards.map((card) => (
              <article key={card.id} className="chunk-card">
                <div className="chunk-card-head">
                  <p className="english-line">{hideArchiveEnglish ? '••••••••••••' : card.en}</p>
                  <button
                    type="button"
                    className={
                      card.prioritaria ? 'btn btn-soft btn-sm is-selected' : 'btn btn-soft btn-sm'
                    }
                    onClick={() => onTogglePriority(card.id)}
                  >
                    {card.prioritaria ? '★' : '☆'}
                  </button>
                </div>
                <p className="spanish-line">{card.es}</p>
                <p className="note-line tabular">
                  Próximo repaso: {card.proximaRevision} · Intervalo: {card.intervaloDias} d
                </p>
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
                    className="btn btn-soft btn-sm"
                    onClick={() => speak(card.en, 0.72)}
                  >
                    🐢 Lento
                  </button>
                  {card.origen === 'personal' ? (
                    <button
                      type="button"
                      className="btn btn-danger-soft btn-sm"
                      onClick={() => onRemoveCard(card.id)}
                    >
                      Eliminar
                    </button>
                  ) : null}
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
