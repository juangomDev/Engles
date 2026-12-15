import { useEffect, useRef, useState } from 'react';
import { speechController } from '../lib/speech';
import type { DailySession, PhraseItem } from '../types/curriculum';
import type { ResolvedSrsCard, SrsRating } from '../types/progress';
import { VoiceRecorderControl } from './VoiceRecorderControl';

type BlockIndex = 1 | 2 | 3 | 4;
type ScriptViewMode = 'all' | 'hide-en' | 'spanish-only' | 'role-a' | 'role-b';

interface SessionViewProps {
  session: DailySession;
  isCompleted: boolean;
  dueCards: ResolvedSrsCard[];
  priorityEnglishSet: Set<string>;
  outputDraft: string;
  selectedVoice: SpeechSynthesisVoice | null;
  onBack: () => void;
  onReviewCard: (cardId: string, rating: SrsRating, countNewQuota: boolean) => void;
  onToggleChunkStar: (chunk: PhraseItem) => void;
  onSaveOutputDraft: (sessionId: string, text: string) => void;
  onAddSentenceMining: (en: string, es: string, nota?: string) => void;
  onCompleteSession: (session: DailySession) => void;
  onGoNext?: () => void;
  nextLabel?: string;
}

function formatSeconds(totalSeconds: number): string {
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function SessionView({
  session,
  isCompleted,
  dueCards,
  priorityEnglishSet,
  outputDraft,
  selectedVoice,
  onBack,
  onReviewCard,
  onToggleChunkStar,
  onSaveOutputDraft,
  onAddSentenceMining,
  onCompleteSession,
  onGoNext,
  nextLabel,
}: SessionViewProps) {
  const [activeBlock, setActiveBlock] = useState<BlockIndex>(1);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [timerRunning, setTimerRunning] = useState(false);
  const timerRef = useRef<number | null>(null);

  // Block 1 SRS inline state
  const [srsFlipped, setSrsFlipped] = useState(false);

  // Block 3 Script state
  const [viewMode, setViewMode] = useState<ScriptViewMode>('all');
  const [revealedTurns, setRevealedTurns] = useState<Set<number>>(() => new Set());
  const [speakingTurnNumber, setSpeakingTurnNumber] = useState<number | null>(null);
  const [activeLoopMode, setActiveLoopMode] = useState<'none' | 'dialogue' | 'shadowing'>('none');

  // Block 4 Quick Sentence Mining state
  const [mineEn, setMineEn] = useState('');
  const [mineEs, setMineEs] = useState('');
  const [mineSavedMsg, setMineSavedMsg] = useState<string | null>(null);

  useEffect(() => {
    setActiveBlock(1);
    setSrsFlipped(false);
    setViewMode('all');
    setRevealedTurns(new Set());
    setSpeakingTurnNumber(null);
    setActiveLoopMode('none');
    speechController.stop();
  }, [session.id]);

  useEffect(() => {
    if (!timerRunning) return;
    timerRef.current = window.setInterval(() => {
      setElapsedSeconds((prev) => prev + 1);
    }, 1000);
    return () => {
      if (timerRef.current !== null) {
        window.clearInterval(timerRef.current);
        timerRef.current = null;
      }
    };
  }, [timerRunning]);

  useEffect(() => {
    return () => {
      speechController.stop();
    };
  }, []);

  const currentDueCard = dueCards[0] ?? null;
  const shadowingTurns = session.guion.filter((t) => t.shadowing);

  function speakLine(text: string, rate = 1.0) {
    setActiveLoopMode('none');
    setSpeakingTurnNumber(null);
    speechController.speakText(text, rate, selectedVoice);
  }

  function handleStopAudio() {
    speechController.stop();
    setSpeakingTurnNumber(null);
    setActiveLoopMode('none');
  }

  function handlePlayDialogue(rate: number, pauseMs: number) {
    setActiveLoopMode('dialogue');
    speechController.playSequence({
      lines: session.guion.map((t) => t.en),
      rate,
      voice: selectedVoice,
      pauseMs,
      loop: false,
      onLineStart: (idx) => {
        setSpeakingTurnNumber(session.guion[idx]?.numero ?? null);
      },
      onStop: () => {
        setSpeakingTurnNumber(null);
        setActiveLoopMode('none');
      },
    });
  }

  function handleToggleShadowingLoop(rate: number) {
    if (activeLoopMode === 'shadowing') {
      handleStopAudio();
      return;
    }
    const targetTurns = shadowingTurns.length > 0 ? shadowingTurns : session.guion.slice(0, 4);
    setActiveLoopMode('shadowing');
    speechController.playSequence({
      lines: targetTurns.map((t) => t.en),
      rate,
      voice: selectedVoice,
      pauseMs: 850,
      loop: true,
      onLineStart: (idx) => {
        setSpeakingTurnNumber(targetTurns[idx]?.numero ?? null);
      },
      onStop: () => {
        setSpeakingTurnNumber(null);
        setActiveLoopMode('none');
      },
    });
  }

  function isTurnEnglishHidden(rol: 'A' | 'B', turnNumber: number): boolean {
    if (revealedTurns.has(turnNumber)) return false;
    if (viewMode === 'hide-en' || viewMode === 'spanish-only') return true;
    if (viewMode === 'role-a' && rol === 'A') return true;
    if (viewMode === 'role-b' && rol === 'B') return true;
    return false;
  }

  function toggleRevealTurn(turnNumber: number) {
    setRevealedTurns((prev) => {
      const next = new Set(prev);
      if (next.has(turnNumber)) next.delete(turnNumber);
      else next.add(turnNumber);
      return next;
    });
  }

  function handleQuickMineSubmit() {
    if (!mineEn.trim() || !mineEs.trim()) return;
    onAddSentenceMining(mineEn, mineEs, `Detectada en ${session.id}`);
    setMineEn('');
    setMineEs('');
    setMineSavedMsg('¡Guardada en tu mazo SRS para repasar mañana!');
  }

  return (
    <div className="stack-lg">
      {/* Top Bar */}
      <div className="session-top-bar">
        <div className="toolbar-group">
          <button type="button" className="btn btn-soft btn-sm no-print" onClick={onBack}>
            ← Volver a la ruta
          </button>
          <span className="badge badge-active">
            Semana {session.semana} · Día {session.dia}
          </span>
          {isCompleted ? <span className="badge badge-done">✓ Sesión completada</span> : null}
        </div>

        <div className="toolbar-group no-print">
          <div className="timer-pill" aria-label="Temporizador guía de 60 minutos">
            <span className="timer-digits">{formatSeconds(elapsedSeconds)}</span>
            <button
              type="button"
              className="btn btn-soft btn-sm"
              onClick={() => setTimerRunning((r) => !r)}
            >
              {timerRunning ? 'Pausar' : 'Iniciar reloj'}
            </button>
            {elapsedSeconds > 0 ? (
              <button
                type="button"
                className="btn btn-soft btn-sm"
                onClick={() => {
                  setTimerRunning(false);
                  setElapsedSeconds(0);
                }}
              >
                00:00
              </button>
            ) : null}
          </div>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => window.print()}
          >
            🖨 Imprimir guion
          </button>
        </div>
      </div>

      {/* Session Heading */}
      <header className="stack-sm">
        <h1>{session.titulo}</h1>
        <p className="spanish-line">{session.objetivo}</p>
        <p className="note-line">Situación real: {session.situacion}</p>
      </header>

      {/* Signature 4-Block Hourglass Rail */}
      <nav className="hourglass-rail no-print" aria-label="Bloques de tu hora diaria">
        <button
          type="button"
          className={activeBlock === 1 ? 'rail-step is-active' : 'rail-step'}
          onClick={() => setActiveBlock(1)}
        >
          <span className="rail-step-time">10 min</span>
          <span className="rail-step-title">1. Repaso SRS</span>
        </button>
        <button
          type="button"
          className={activeBlock === 2 ? 'rail-step is-active' : 'rail-step'}
          onClick={() => setActiveBlock(2)}
        >
          <span className="rail-step-time">15 min</span>
          <span className="rail-step-title">2. Input y Chunks</span>
        </button>
        <button
          type="button"
          className={activeBlock === 3 ? 'rail-step is-active' : 'rail-step'}
          onClick={() => setActiveBlock(3)}
        >
          <span className="rail-step-time">20 min</span>
          <span className="rail-step-title">3. Guion y Shadowing</span>
        </button>
        <button
          type="button"
          className={activeBlock === 4 ? 'rail-step is-active' : 'rail-step'}
          onClick={() => setActiveBlock(4)}
        >
          <span className="rail-step-time">15 min</span>
          <span className="rail-step-title">4. Output activo</span>
        </button>
      </nav>

      {/* BLOCK 1: SRS REVIEW + WARMUP */}
      {activeBlock === 1 ? (
        <section className="card stack-md">
          <div className="section-header">
            <div>
              <h2>Bloque 1 · Repaso SRS y calentamiento (10 min)</h2>
              <p className="section-sub">
                Primero repasa tus tarjetas vencidas escuchando la oración completa; luego activa la
                voz con el calentamiento del día.
              </p>
            </div>
            <button type="button" className="btn btn-primary btn-sm" onClick={() => setActiveBlock(2)}>
              Pasar a Input y Chunks →
            </button>
          </div>

          {currentDueCard ? (
            <div className="srs-flashcard">
              <div className="section-header">
                <span className="eyebrow">
                  Tarjeta SRS pendiente ({dueCards.length} por repasar hoy)
                </span>
                <div className="toolbar-group">
                  <button
                    type="button"
                    className="btn btn-primary btn-sm"
                    onClick={() => speakLine(currentDueCard.en, 1.0)}
                  >
                    ▶ Normal
                  </button>
                  <button
                    type="button"
                    className="btn btn-soft btn-sm"
                    onClick={() => speakLine(currentDueCard.en, 0.72)}
                  >
                    🐢 Lento
                  </button>
                </div>
              </div>
              <p className="english-line">{currentDueCard.en}</p>

              {!srsFlipped ? (
                <div>
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={() => setSrsFlipped(true)}
                  >
                    Mostrar respuesta
                  </button>
                </div>
              ) : (
                <div className="stack-sm">
                  <p className="spanish-line">
                    <strong>ES:</strong> {currentDueCard.es}
                  </p>
                  <p className="phonetic-line">{currentDueCard.pron}</p>
                  {currentDueCard.linking ? (
                    <span className="badge badge-linking">Linking: {currentDueCard.linking}</span>
                  ) : null}
                  <div className="srs-rating-grid" style={{ marginTop: 8 }}>
                    <button
                      type="button"
                      className="rating-btn rating-again"
                      onClick={() => {
                        onReviewCard(currentDueCard.id, 'otra_vez', true);
                        setSrsFlipped(false);
                      }}
                    >
                      Otra vez
                      <small>Repetir hoy</small>
                    </button>
                    <button
                      type="button"
                      className="rating-btn rating-hard"
                      onClick={() => {
                        onReviewCard(currentDueCard.id, 'dificil', true);
                        setSrsFlipped(false);
                      }}
                    >
                      Difícil
                      <small>Pronto</small>
                    </button>
                    <button
                      type="button"
                      className="rating-btn rating-good"
                      onClick={() => {
                        onReviewCard(currentDueCard.id, 'bien', true);
                        setSrsFlipped(false);
                      }}
                    >
                      Bien
                      <small>Intervalo normal</small>
                    </button>
                    <button
                      type="button"
                      className="rating-btn rating-easy"
                      onClick={() => {
                        onReviewCard(currentDueCard.id, 'facil', true);
                        setSrsFlipped(false);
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
                ¡Sin tarjetas SRS vencidas hoy! Calienta la voz repitiendo en voz alta estas frases
                clave:
              </span>
            </div>
          )}

          <div className="stack-sm">
            <h3>Calentamiento en voz alta</h3>
            <div className="chunk-grid">
              {session.calentamiento.map((item) => (
                <div key={item.id} className="chunk-card">
                  <p className="english-line">{item.en}</p>
                  <p className="spanish-line">{item.es}</p>
                  <p className="phonetic-line">{item.pron}</p>
                  <div className="toolbar-group" style={{ marginTop: 4 }}>
                    <button
                      type="button"
                      className="btn btn-soft btn-sm"
                      onClick={() => speakLine(item.en, 1.0)}
                    >
                      ▶ Normal
                    </button>
                    <button
                      type="button"
                      className="btn btn-soft btn-sm"
                      onClick={() => speakLine(item.en, 0.72)}
                    >
                      🐢 Lento
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      ) : null}

      {/* BLOCK 2: COMPREHENSIBLE INPUT + CHUNKS */}
      {activeBlock === 2 ? (
        <section className="card stack-md">
          <div className="section-header">
            <div>
              <h2>Bloque 2 · Input comprensible y Chunks (15 min)</h2>
              <p className="section-sub">{session.enfoqueInput}</p>
            </div>
            <button type="button" className="btn btn-primary btn-sm" onClick={() => setActiveBlock(3)}>
              Ir al Guion y Shadowing →
            </button>
          </div>

          <div className="card-subtle stack-sm">
            <div className="section-header">
              <div>
                <strong>Paso previo · Escucha el diálogo sin leer (Input 80–90%)</strong>
                <p className="note-line">
                  Entrena tu oído primero para captar la idea general por contexto.
                </p>
              </div>
              <div className="toolbar-group">
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  onClick={() => handlePlayDialogue(1.0, 700)}
                >
                  ▶ Escuchar completo
                </button>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => handlePlayDialogue(0.75, 900)}
                >
                  🐢 Escuchar lento
                </button>
                {activeLoopMode !== 'none' ? (
                  <button
                    type="button"
                    className="btn btn-danger-soft btn-sm"
                    onClick={handleStopAudio}
                  >
                    ⏹ Detener
                  </button>
                ) : null}
              </div>
            </div>
          </div>

          <div className="chunk-grid">
            {session.chunks.map((chunk) => {
              const isStarred = priorityEnglishSet.has(chunk.en.trim().toLowerCase());
              return (
                <article key={chunk.id} className="chunk-card">
                  <div className="chunk-card-head">
                    <p className="english-line">{chunk.en}</p>
                    <button
                      type="button"
                      className={isStarred ? 'btn btn-soft btn-sm is-selected' : 'btn btn-soft btn-sm'}
                      aria-label={isStarred ? 'Quitar prioridad SRS' : 'Marcar como frase difícil'}
                      onClick={() => onToggleChunkStar(chunk)}
                    >
                      {isStarred ? '★ Prioritaria' : '☆ Difícil'}
                    </button>
                  </div>
                  <p className="spanish-line">{chunk.es}</p>
                  <p className="phonetic-line">{chunk.pron}</p>
                  {chunk.linking ? (
                    <span className="badge badge-linking">Linking: {chunk.linking}</span>
                  ) : null}
                  {chunk.nota ? <p className="note-line">💡 {chunk.nota}</p> : null}
                  <div className="toolbar-group" style={{ marginTop: 4 }}>
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      onClick={() => speakLine(chunk.en, 1.0)}
                    >
                      ▶ Normal
                    </button>
                    <button
                      type="button"
                      className="btn btn-soft btn-sm"
                      onClick={() => speakLine(chunk.en, 0.72)}
                    >
                      🐢 Lento
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      ) : null}

      {/* BLOCK 3: SOLO SCRIPT + SHADOWING LOOP */}
      {activeBlock === 3 ? (
        <section className="card stack-md">
          <div className="section-header">
            <div>
              <h2>Bloque 3 · Guion en voz alta y Shadowing (20 min)</h2>
              <p className="section-sub">{session.contextoGuion}</p>
            </div>
            <button type="button" className="btn btn-primary btn-sm" onClick={() => setActiveBlock(4)}>
              Pasar a Output activo →
            </button>
          </div>

          <div className="rehearsal-toolbar no-print">
            <div className="toolbar-group" aria-label="Modos de visibilidad para practicar solo">
              {(
                [
                  ['all', 'Ver todo'],
                  ['hide-en', 'Ocultar inglés'],
                  ['spanish-only', 'Solo español'],
                  ['role-a', 'Practicar Rol A'],
                  ['role-b', 'Practicar Rol B'],
                ] as const
              ).map(([mode, label]) => (
                <button
                  key={mode}
                  type="button"
                  className={viewMode === mode ? 'btn btn-soft btn-sm is-selected' : 'btn btn-soft btn-sm'}
                  onClick={() => {
                    setViewMode(mode);
                    setRevealedTurns(new Set());
                  }}
                >
                  {label}
                </button>
              ))}
            </div>

            <div className="toolbar-group" aria-label="Reproducción guiada y shadowing">
              <button
                type="button"
                className={
                  activeLoopMode === 'shadowing'
                    ? 'btn btn-danger-soft btn-sm'
                    : 'btn btn-primary btn-sm'
                }
                onClick={() => handleToggleShadowingLoop(1.0)}
              >
                {activeLoopMode === 'shadowing'
                  ? '⏹ Parar Shadowing'
                  : '🔁 Shadowing en bucle (15–30 s)'}
              </button>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => handlePlayDialogue(0.95, 2200)}
              >
                ▶ Diálogo con pausa
              </button>
              {activeLoopMode !== 'none' ? (
                <button
                  type="button"
                  className="btn btn-soft btn-sm"
                  onClick={handleStopAudio}
                >
                  ⏹ Silenciar
                </button>
              ) : null}
            </div>
          </div>

          <p className="note-line no-print">
            <strong>Ciclo solo:</strong> 1) Repite línea a línea · 2) Activa{' '}
            <strong>Shadowing en bucle</strong> sobre las líneas marcadas en ocre · 3) Activa{' '}
            <strong>Ocultar inglés</strong> o <strong>Practicar Rol A/B</strong> · 4) Grábate abajo
            y compara tu voz.
          </p>

          <div className="stack-sm">
            {session.guion.map((turn) => {
              const hiddenEn = isTurnEnglishHidden(turn.rol, turn.numero);
              const isSpeaking = speakingTurnNumber === turn.numero;
              const turnClass = [
                'script-turn',
                turn.shadowing ? 'is-shadowing-marked' : '',
                isSpeaking ? 'is-speaking-now' : '',
              ]
                .filter(Boolean)
                .join(' ');

              return (
                <article key={turn.numero} className={turnClass}>
                  <span
                    className={turn.rol === 'A' ? 'role-badge role-a' : 'role-badge role-b'}
                    aria-label={`Rol ${turn.rol}`}
                  >
                    {turn.rol}
                  </span>

                  <div className="stack-sm">
                    {hiddenEn ? (
                      <button
                        type="button"
                        className="recall-curtain"
                        onClick={() => toggleRevealTurn(turn.numero)}
                      >
                        👁 Revelar inglés (intenta decirlo en voz alta primero)
                      </button>
                    ) : (
                      <p className="english-line">{turn.en}</p>
                    )}

                    <p className="spanish-line">
                      <strong>ES:</strong> {turn.es}
                    </p>

                    {!hiddenEn && viewMode !== 'spanish-only' ? (
                      <p className="phonetic-line">{turn.pron}</p>
                    ) : null}

                    <div className="toolbar-group">
                      {turn.shadowing ? (
                        <span className="badge badge-linking">🔁 Tramo Shadowing</span>
                      ) : null}
                      {turn.linking && !hiddenEn ? (
                        <span className="badge badge-linking">Linking: {turn.linking}</span>
                      ) : null}
                    </div>
                  </div>

                  <div className="toolbar-group no-print">
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      onClick={() => speakLine(turn.en, 1.0)}
                    >
                      ▶
                    </button>
                    <button
                      type="button"
                      className="btn btn-soft btn-sm"
                      onClick={() => speakLine(turn.en, 0.72)}
                    >
                      🐢
                    </button>
                  </div>
                </article>
              );
            })}
          </div>

          <div className="card-subtle stack-sm no-print">
            <h3>Grábate diciendo el guion y compara con el modelo</h3>
            <VoiceRecorderControl
              label="Grabar mi pasada del guion"
              onPlayModel={() => handlePlayDialogue(1.0, 900)}
            />
          </div>

          <div className="stack-sm">
            <h3>Variaciones rápidas (combina palabras sin memorizar un único libreto)</h3>
            <div className="chunk-grid">
              {session.variaciones.map((v, idx) => (
                <div key={idx} className="chunk-card">
                  <p className="english-line">{v.en}</p>
                  <p className="spanish-line">{v.es}</p>
                  <p className="phonetic-line">{v.pron}</p>
                  <div className="toolbar-group no-print">
                    <button
                      type="button"
                      className="btn btn-soft btn-sm"
                      onClick={() => speakLine(v.en, 1.0)}
                    >
                      ▶ Normal
                    </button>
                    <button
                      type="button"
                      className="btn btn-soft btn-sm"
                      onClick={() => speakLine(v.en, 0.72)}
                    >
                      🐢 Lento
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      ) : null}

      {/* BLOCK 4: ACTIVE OUTPUT + THINK IN ENGLISH */}
      {activeBlock === 4 ? (
        <section className="card stack-md">
          <div className="section-header">
            <div>
              <h2>Bloque 4 · Output activo sin traductor (15 min)</h2>
              <p className="section-sub">{session.outputConsigna}</p>
            </div>
          </div>

          <div className="chunk-grid">
            {session.outputPlantillas.map((tpl, idx) => (
              <div key={idx} className="chunk-card">
                <p className="english-line">{tpl.plantilla}</p>
                <p className="spanish-line">{tpl.pistaEs}</p>
                <p className="note-line">
                  Ejemplo: <em>{tpl.ejemploEn}</em>
                </p>
                <button
                  type="button"
                  className="btn btn-soft btn-sm no-print"
                  style={{ alignSelf: 'flex-start' }}
                  onClick={() => speakLine(tpl.ejemploEn, 0.95)}
                >
                  ▶ Escuchar ejemplo
                </button>
              </div>
            ))}
          </div>

          <div className="stack-sm no-print">
            <label className="field-label">
              Tu borrador en inglés (escribe sin abrir traductor en tiempo real)
              <textarea
                className="field-textarea"
                rows={4}
                value={outputDraft}
                onChange={(e) => onSaveOutputDraft(session.id, e.target.value)}
                placeholder="Escribe aquí tus frases o mini-resumen sobre tu día real..."
              />
            </label>
            <VoiceRecorderControl label="Grabar mi micro-monólogo (30–60 s)" />
          </div>

          <div className="card-subtle stack-sm no-print">
            <h3>¿Te faltó alguna palabra o frase? Guárdala en Sentence Mining</h3>
            <div className="chunk-grid">
              <label className="field-label">
                Frase en inglés
                <input
                  type="text"
                  className="field-input"
                  value={mineEn}
                  onChange={(e) => setMineEn(e.target.value)}
                  placeholder="Ej. I'm running a little late"
                />
              </label>
              <label className="field-label">
                Significado en español
                <input
                  type="text"
                  className="field-input"
                  value={mineEs}
                  onChange={(e) => setMineEs(e.target.value)}
                  placeholder="Ej. Voy un poco tarde"
                />
              </label>
            </div>
            <div className="toolbar-group">
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                disabled={!mineEn.trim() || !mineEs.trim()}
                onClick={handleQuickMineSubmit}
              >
                + Guardar en Mis frases (SRS)
              </button>
              {mineSavedMsg ? <span className="note-line">{mineSavedMsg}</span> : null}
            </div>
          </div>

          <div className="notice-banner notice-ochre">
            <div className="stack-sm">
              <strong>🧠 Piensa en inglés hoy (narración mental cotidiana)</strong>
              <ul style={{ margin: '4px 0 0 18px', padding: 0 }}>
                {session.piensaEnIngles.map((prompt, idx) => (
                  <li key={idx}>{prompt}</li>
                ))}
              </ul>
            </div>
          </div>

          <div className="utility-footer-bar no-print">
            <div>
              <strong>
                {isCompleted
                  ? '✓ Sesión completada · Tu progreso y categoría SRS quedaron actualizados'
                  : '¿Terminaste tu práctica en voz alta?'}
              </strong>
              <p className="note-line">
                Al completarla, se guarda tu avance y se activa automáticamente su categoría en tu
                repaso SRS diario.
              </p>
            </div>
            <div className="toolbar-group">
              {!isCompleted ? (
                <button
                  type="button"
                  className="btn btn-success"
                  onClick={() => onCompleteSession(session)}
                >
                  ✓ Marcar sesión completada
                </button>
              ) : null}
              {onGoNext ? (
                <button type="button" className="btn btn-primary" onClick={onGoNext}>
                  {nextLabel ?? 'Siguiente →'}
                </button>
              ) : null}
            </div>
          </div>
        </section>
      ) : null}
    </div>
  );
}
