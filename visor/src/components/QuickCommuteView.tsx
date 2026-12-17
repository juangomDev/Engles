import { useEffect, useState } from 'react';
import { buildCommuteQuiz } from '../lib/commuteQuiz';
import { srsCategories } from '../lib/curriculumData';
import { speechController } from '../lib/speech';
import type { ResolvedSrsCard, SrsRating } from '../types/progress';
import {
  BoltIcon,
  HeadphonesIcon,
  PlayIcon,
  RepeatIcon,
  SlowSpeedIcon,
  TargetIcon,
} from './AppIcons';

type CommuteMode = 'menu' | 'burst' | 'headphones' | 'quiz';

interface QuickCommuteViewProps {
  burstCards: ResolvedSrsCard[];
  selectedVoice: SpeechSynthesisVoice | null;
  onReviewCard: (cardId: string, rating: SrsRating, countNewQuota: boolean) => void;
}

export function QuickCommuteView({
  burstCards,
  selectedVoice,
  onReviewCard,
}: QuickCommuteViewProps) {
  const [mode, setMode] = useState<CommuteMode>('menu');
  const [autoAudio, setAutoAudio] = useState(true);

  // Burst state
  const [burstFlipped, setBurstFlipped] = useState(false);
  const [burstDoneCount, setBurstDoneCount] = useState(0);

  // Headphones loop state
  const [selectedCatId, setSelectedCatId] = useState<string>(srsCategories[0]?.id ?? 'cat-01-saludos');
  const [loopRate, setLoopRate] = useState<number>(0.95);
  const [isLooping, setIsLooping] = useState(false);
  const [activeLineIdx, setActiveLineIdx] = useState<number | null>(null);

  // Silent tactile quiz state
  const [quizSeed, setQuizSeed] = useState(1);
  const [quizIndex, setQuizIndex] = useState(0);
  const [pickedOption, setPickedOption] = useState<number | null>(null);
  const [quizScore, setQuizScore] = useState(0);

  useEffect(() => {
    return () => {
      speechController.stop();
    };
  }, []);

  const currentBurstCard = burstCards[0] ?? null;
  const selectedCategory = srsCategories.find((c) => c.id === selectedCatId) ?? srsCategories[0];
  const quizItems = buildCommuteQuiz(srsCategories, selectedCatId, 5, quizSeed);
  const currentQuiz = quizItems[quizIndex] ?? null;

  useEffect(() => {
    if (mode === 'burst' && autoAudio && currentBurstCard) {
      speechController.speakText(currentBurstCard.en, 1.0, selectedVoice);
    }
  }, [mode, autoAudio, currentBurstCard?.id, selectedVoice]);

  function stopLoop() {
    speechController.stop();
    setIsLooping(false);
    setActiveLineIdx(null);
  }

  function startHeadphonesLoop() {
    if (!selectedCategory) return;
    setIsLooping(true);
    speechController.playSequence({
      lines: selectedCategory.tarjetas.map((t) => t.en),
      rate: loopRate,
      voice: selectedVoice,
      pauseMs: 1400,
      loop: true,
      onLineStart: (idx) => setActiveLineIdx(idx),
      onStop: () => {
        setIsLooping(false);
        setActiveLineIdx(null);
      },
    });
  }

  function startQuiz() {
    stopLoop();
    setQuizSeed((s) => s + 1);
    setQuizIndex(0);
    setPickedOption(null);
    setQuizScore(0);
    setMode('quiz');
  }

  return (
    <div className="stack-lg">
      <header className="stack-sm">
        <span className="eyebrow">5–10 min · Traslados y esperas</span>
        <h1>Modo tiempos muertos</h1>
        <p className="spanish-line">
          Diseñado para practicar con una mano y audífonos en el transporte o una fila, sin
          obligarte a hablar en voz alta ni usar micrófono.
        </p>
      </header>

      {/* Mode Switcher */}
      <div className="toolbar-group">
        <button
          type="button"
          className={mode === 'burst' ? 'btn btn-primary' : 'btn btn-secondary'}
          onClick={() => {
            stopLoop();
            setBurstFlipped(false);
            setMode('burst');
          }}
        >
          <BoltIcon size={15} /> Empezar ráfaga SRS ({burstCards.length})
        </button>
        <button
          type="button"
          className={mode === 'headphones' ? 'btn btn-primary' : 'btn btn-secondary'}
          onClick={() => {
            stopLoop();
            setMode('headphones');
          }}
        >
          <HeadphonesIcon size={15} /> Escucha con audífonos
        </button>
        <button
          type="button"
          className={mode === 'quiz' ? 'btn btn-primary' : 'btn btn-secondary'}
          onClick={startQuiz}
        >
          <TargetIcon size={15} /> Mini-quiz silencioso
        </button>
      </div>

      {/* Overview cards when in menu */}
      {mode === 'menu' ? (
        <div className="category-grid">
          <article className="card stack-sm">
            <span className="eyebrow">5 minutos</span>
            <h3>Ráfaga SRS (hasta 10 tarjetas)</h3>
            <p className="spanish-line">
              Escucha la oración completa por audífonos, piensa el significado en silencio y califica
              con el pulgar.
            </p>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => setMode('burst')}
            >
              Empezar ráfaga SRS →
            </button>
          </article>

          <article className="card stack-sm">
            <span className="eyebrow">Sin hablar en público</span>
            <h3>Escucha en bucle + Mini-quiz táctil</h3>
            <p className="spanish-line">
              Elige cualquiera de las 8 categorías para escuchar sus frases en bucle o responde 5
              preguntas táctiles rápidas.
            </p>
            <div className="toolbar-group">
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => setMode('headphones')}
              >
                <HeadphonesIcon size={15} /> Escuchar bucle
              </button>
              <button type="button" className="btn btn-soft" onClick={startQuiz}>
                <TargetIcon size={15} /> Mini-quiz (5)
              </button>
            </div>
          </article>
        </div>
      ) : null}

      {/* MODE 1: 5-MIN SRS BURST */}
      {mode === 'burst' ? (
        <section className="stack-md">
          <div className="section-header">
            <h2>Ráfaga SRS ({burstDoneCount} repasadas ahora · {burstCards.length} pendientes)</h2>
            <label className="toolbar-group note-line" style={{ cursor: 'pointer' }}>
              <input
                type="checkbox"
                checked={autoAudio}
                onChange={(e) => setAutoAudio(e.target.checked)}
              />
              <span>Auto-reproducir audio</span>
            </label>
          </div>

          {currentBurstCard ? (
            <div className="srs-flashcard">
              <div className="section-header">
                <span className="badge badge-planned">{currentBurstCard.categoriaTitulo}</span>
                <div className="toolbar-group">
                  <button
                    type="button"
                    className="btn btn-primary btn-sm"
                    onClick={() => speechController.speakText(currentBurstCard.en, 1.0, selectedVoice)}
                  >
                    <PlayIcon size={13} /> Normal
                  </button>
                  <button
                    type="button"
                    className="btn btn-soft btn-sm"
                    onClick={() => speechController.speakText(currentBurstCard.en, 0.72, selectedVoice)}
                  >
                    <SlowSpeedIcon size={14} /> Lento
                  </button>
                </div>
              </div>

              <p className="english-line" style={{ fontSize: 22 }}>
                {currentBurstCard.en}
              </p>

              {!burstFlipped ? (
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setBurstFlipped(true)}
                >
                  Mostrar respuesta
                </button>
              ) : (
                <div className="stack-sm">
                  <p className="spanish-line">
                    <strong>ES:</strong> {currentBurstCard.es}
                  </p>
                  <p className="phonetic-line">{currentBurstCard.pron}</p>
                  {currentBurstCard.linking ? (
                    <span className="badge badge-linking">Linking: {currentBurstCard.linking}</span>
                  ) : null}
                  <div className="srs-rating-grid" style={{ marginTop: 8 }}>
                    {(
                      [
                        ['otra_vez', 'Otra vez', 'Hoy', 'rating-again'],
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
                          onReviewCard(currentBurstCard.id, rating, true);
                          setBurstFlipped(false);
                          setBurstDoneCount((c) => c + 1);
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
                <strong>¡Ráfaga completada!</strong> Ya estás al día con tus tarjetas activas de hoy.
                Puedes pasar al Mini-quiz silencioso o activar otra categoría en SRS.
              </span>
            </div>
          )}
        </section>
      ) : null}

      {/* MODE 2: HEADPHONES LOOP */}
      {mode === 'headphones' && selectedCategory ? (
        <section className="card stack-md">
          <div className="section-header">
            <div>
              <h2>Modo audífonos (escucha en bucle sin hablar)</h2>
              <p className="section-sub">
                Ideal para el camino al trabajo: escucha las frases con pausa y repite mentalmente.
              </p>
            </div>
          </div>

          <div className="chunk-grid">
            <label className="field-label">
              Categoría para escuchar
              <select
                className="field-input"
                value={selectedCatId}
                onChange={(e) => {
                  stopLoop();
                  setSelectedCatId(e.target.value);
                }}
              >
                {srsCategories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.orden}. {cat.titulo} ({cat.tarjetas.length})
                  </option>
                ))}
              </select>
            </label>

            <label className="field-label">
              Velocidad de audio
              <select
                className="field-input"
                value={String(loopRate)}
                onChange={(e) => {
                  stopLoop();
                  setLoopRate(Number(e.target.value));
                }}
              >
                <option value="0.72">Lento (0.72x · claridad máxima)</option>
                <option value="0.95">Natural (0.95x · ritmo diario)</option>
                <option value="1.05">Ágil (1.05x · oído rápido)</option>
              </select>
            </label>
          </div>

          <div className="toolbar-group">
            {isLooping ? (
              <button type="button" className="btn btn-danger-soft" onClick={stopLoop}>
                ⏹ Detener reproducción
              </button>
            ) : (
              <button type="button" className="btn btn-primary" onClick={startHeadphonesLoop}>
                <RepeatIcon size={15} /> Reproducir categoría en bucle
              </button>
            )}
          </div>

          <div className="stack-sm">
            {selectedCategory.tarjetas.map((card, idx) => (
              <div
                key={card.id}
                className={
                  activeLineIdx === idx ? 'script-turn is-speaking-now' : 'script-turn'
                }
                style={{ gridTemplateColumns: 'minmax(0, 1fr) auto' }}
              >
                <div className="stack-sm">
                  <p className="english-line">{card.en}</p>
                  <p className="spanish-line">{card.es}</p>
                  {card.linking ? (
                    <span className="badge badge-linking">Linking: {card.linking}</span>
                  ) : null}
                </div>
                <button
                  type="button"
                  className="btn btn-soft btn-sm"
                  aria-label={`Escuchar ${card.en}`}
                  onClick={() => speechController.speakText(card.en, loopRate, selectedVoice)}
                >
                  ▶
                </button>
              </div>
            ))}
          </div>
        </section>
      ) : null}

      {/* MODE 3: SILENT TACTILE MINI-QUIZ */}
      {mode === 'quiz' ? (
        <section className="card stack-md">
          <div className="section-header">
            <div>
              <h2>Mini-quiz silencioso (solo oído y pulgar)</h2>
              <p className="section-sub">
                Escucha la frase con audífonos y elige su significado sin necesidad de hablar.
              </p>
            </div>
            <label className="field-label" style={{ flex: '1 1 200px', minWidth: 0 }}>
              Tema del quiz
              <select
                className="field-input"
                value={selectedCatId}
                onChange={(e) => {
                  setSelectedCatId(e.target.value);
                  setQuizIndex(0);
                  setPickedOption(null);
                  setQuizScore(0);
                }}
              >
                {srsCategories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.orden}. {cat.titulo}
                  </option>
                ))}
              </select>
            </label>
          </div>

          {currentQuiz ? (
            <div className="stack-md">
              <div className="section-header">
                <span className="badge badge-active tabular">
                  Pregunta {quizIndex + 1} de {quizItems.length}
                </span>
                <span className="note-line tabular">Aciertos: {quizScore}</span>
              </div>

              <div className="card-subtle section-header">
                <div>
                  <strong>Escucha la frase en inglés</strong>
                  {pickedOption !== null ? (
                    <p className="english-line" style={{ marginTop: 6 }}>
                      {currentQuiz.audioEn}
                    </p>
                  ) : (
                    <p className="note-line">Texto oculto hasta que elijas tu respuesta.</p>
                  )}
                </div>
                <div className="toolbar-group">
                  <button
                    type="button"
                    className="btn btn-primary btn-sm"
                    onClick={() => speechController.speakText(currentQuiz.audioEn, 1.0, selectedVoice)}
                  >
                    <PlayIcon size={13} /> Normal
                  </button>
                  <button
                    type="button"
                    className="btn btn-soft btn-sm"
                    onClick={() => speechController.speakText(currentQuiz.audioEn, 0.72, selectedVoice)}
                  >
                    <SlowSpeedIcon size={14} /> Lento
                  </button>
                </div>
              </div>

              <div className="stack-sm">
                {currentQuiz.opcionesEs.map((opt, idx) => {
                  let cls = 'option-btn';
                  if (pickedOption !== null) {
                    if (idx === currentQuiz.correcta) cls += ' is-correct';
                    else if (idx === pickedOption) cls += ' is-wrong';
                  }
                  return (
                    <button
                      key={idx}
                      type="button"
                      className={cls}
                      disabled={pickedOption !== null}
                      onClick={() => {
                        setPickedOption(idx);
                        if (idx === currentQuiz.correcta) {
                          setQuizScore((s) => s + 1);
                        }
                      }}
                    >
                      {opt}
                    </button>
                  );
                })}
              </div>

              {pickedOption !== null ? (
                <div className="section-header">
                  <span className="phonetic-line">{currentQuiz.pron}</span>
                  <button
                    type="button"
                    className="btn btn-primary"
                    onClick={() => {
                      setPickedOption(null);
                      setQuizIndex((i) => i + 1);
                    }}
                  >
                    {quizIndex + 1 < quizItems.length ? 'Siguiente pregunta →' : 'Ver resultado →'}
                  </button>
                </div>
              ) : null}
            </div>
          ) : (
            <div className="stack-md">
              <div className="notice-banner notice-sage">
                <strong>
                  ¡Quiz completado! Puntaje: {quizScore} / {quizItems.length}
                </strong>
              </div>
              <div>
                <button type="button" className="btn btn-primary" onClick={startQuiz}>
                  Hacer otro mini-quiz de 5 preguntas
                </button>
              </div>
            </div>
          )}
        </section>
      ) : null}
    </div>
  );
}
