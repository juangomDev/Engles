import { useEffect, useState } from 'react';
import {
  curriculum,
  examsById,
  getNextStudyTarget,
  sessionsById,
  weeklyExamByWeek,
} from './lib/curriculumData';
import type { ExamEvaluationResult } from './lib/examScoring';
import {
  getEnglishVoices,
  isSpeechSupported,
  pickBestEnglishVoice,
  speechController,
} from './lib/speech';
import {
  addPersonalSrsCard,
  addSessionChunksToSrs,
  exportAnkiTsv,
  getDueSrsCards,
  getTodayIso,
  removeSrsCard,
  reviewSrsCard,
  toggleCardPriority,
} from './lib/srs';
import {
  exportProgressJson,
  importProgressJson,
  loadProgress,
  recordExamAttempt,
  saveProgress,
} from './lib/storage';
import type { DailySession, PhraseItem } from './types/curriculum';
import type { SrsRating, UserProgress } from './types/progress';
import { DashboardView } from './components/DashboardView';
import { ExamView } from './components/ExamView';
import { GuideView } from './components/GuideView';
import { SessionView } from './components/SessionView';
import { SrsDeckView } from './components/SrsDeckView';

type ActiveRoute =
  | { view: 'dashboard' }
  | { view: 'session'; id: string }
  | { view: 'exam'; id: string }
  | { view: 'srs' }
  | { view: 'guide' };

function downloadTextFile(filename: string, content: string, mimeType: string) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function App() {
  const [progress, setProgress] = useState<UserProgress>(() => loadProgress());
  const [route, setRoute] = useState<ActiveRoute>({ view: 'dashboard' });
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>(() =>
    isSpeechSupported() ? window.speechSynthesis.getVoices() : []
  );

  useEffect(() => {
    saveProgress(progress);
  }, [progress]);

  useEffect(() => {
    if (!isSpeechSupported()) return;
    const refresh = () => {
      setVoices(window.speechSynthesis.getVoices());
    };
    refresh();
    window.speechSynthesis.addEventListener?.('voiceschanged', refresh);
    return () => {
      window.speechSynthesis.removeEventListener?.('voiceschanged', refresh);
    };
  }, []);

  const todayIso = getTodayIso();
  const englishVoices = getEnglishVoices(voices);
  const selectedVoice = pickBestEnglishVoice(voices, progress.preferenciasAudio.voiceName);
  const dueCards = getDueSrsCards(progress.tarjetasSrs, todayIso);
  const priorityIds = new Set(
    progress.tarjetasSrs.filter((c) => c.prioritaria).map((c) => c.id)
  );
  const completedSet = new Set(progress.sesionesCompletadas);

  function openSession(sessionId: string) {
    if (!sessionsById.has(sessionId)) return;
    speechController.stop();
    setRoute({ view: 'session', id: sessionId });
    setProgress((prev) => ({ ...prev, ultimoIdAbierto: sessionId }));
    window.scrollTo?.({ top: 0 });
  }

  function openExam(examId: string) {
    if (!examsById.has(examId)) return;
    speechController.stop();
    setRoute({ view: 'exam', id: examId });
    window.scrollTo?.({ top: 0 });
  }

  function openCurrentSessionOrNext() {
    if (progress.ultimoIdAbierto && sessionsById.has(progress.ultimoIdAbierto)) {
      openSession(progress.ultimoIdAbierto);
      return;
    }
    const target = getNextStudyTarget(progress);
    if (target.kind === 'session') {
      openSession(target.id);
    } else {
      openExam(target.id);
    }
  }

  function handleReviewCard(cardId: string, rating: SrsRating) {
    setProgress((prev) => ({
      ...prev,
      tarjetasSrs: prev.tarjetasSrs.map((card) =>
        card.id === cardId ? reviewSrsCard(card, rating, getTodayIso()) : card
      ),
    }));
  }

  function handleToggleChunkStar(chunk: PhraseItem, sessionId: string) {
    setProgress((prev) => {
      const exists = prev.tarjetasSrs.some((c) => c.id === chunk.id);
      if (exists) {
        return {
          ...prev,
          tarjetasSrs: toggleCardPriority(prev.tarjetasSrs, chunk.id),
        };
      }
      const added = addSessionChunksToSrs(prev.tarjetasSrs, [chunk], sessionId, getTodayIso());
      return {
        ...prev,
        tarjetasSrs: toggleCardPriority(added, chunk.id),
      };
    });
  }

  function handleAddPersonalCard(en: string, es: string, pron?: string, nota?: string) {
    setProgress((prev) => ({
      ...prev,
      tarjetasSrs: addPersonalSrsCard(prev.tarjetasSrs, { en, es, pron, nota }, getTodayIso()),
    }));
  }

  function handleToggleCardPriority(cardId: string) {
    setProgress((prev) => ({
      ...prev,
      tarjetasSrs: toggleCardPriority(prev.tarjetasSrs, cardId),
    }));
  }

  function handleRemoveCard(cardId: string) {
    setProgress((prev) => ({
      ...prev,
      tarjetasSrs: removeSrsCard(prev.tarjetasSrs, cardId),
    }));
  }

  function handleSaveOutputDraft(sessionId: string, text: string) {
    setProgress((prev) => ({
      ...prev,
      borradoresOutput: {
        ...prev.borradoresOutput,
        [sessionId]: text,
      },
    }));
  }

  function handleCompleteSession(session: DailySession) {
    const today = getTodayIso();
    setProgress((prev) => {
      const alreadyDone = prev.sesionesCompletadas.includes(session.id);
      const nextCompleted = alreadyDone
        ? prev.sesionesCompletadas
        : [...prev.sesionesCompletadas, session.id];
      const nextCards = addSessionChunksToSrs(prev.tarjetasSrs, session.chunks, session.id, today);
      return {
        ...prev,
        sesionesCompletadas: nextCompleted,
        tarjetasSrs: nextCards,
      };
    });
  }

  function handleExamSubmitted(examId: string, result: ExamEvaluationResult) {
    setProgress((prev) =>
      recordExamAttempt(prev, examId, result.total, result.porcentajeC, result.aprobado, getTodayIso())
    );
  }

  function handleExportJson() {
    downloadTextFile(
      `engles-progreso-${todayIso}.json`,
      exportProgressJson(progress),
      'application/json;charset=utf-8'
    );
  }

  function handleImportJson(jsonText: string) {
    const imported = importProgressJson(jsonText);
    setProgress(imported);
  }

  function handleExportAnki() {
    if (progress.tarjetasSrs.length === 0) return;
    downloadTextFile(
      `engles-anki-${todayIso}.tsv`,
      exportAnkiTsv(progress.tarjetasSrs),
      'text/tab-separated-values;charset=utf-8'
    );
  }

  const activeSession = route.view === 'session' ? sessionsById.get(route.id) ?? null : null;
  const activeExam = route.view === 'exam' ? examsById.get(route.id) ?? null : null;

  let nextActionForSession: { onGo: () => void; label: string } | undefined;
  if (activeSession) {
    const idx = curriculum.sesiones.findIndex((s) => s.id === activeSession.id);
    const nextInSameWeek = curriculum.sesiones[idx + 1];
    if (nextInSameWeek && nextInSameWeek.semana === activeSession.semana) {
      nextActionForSession = {
        onGo: () => openSession(nextInSameWeek.id),
        label: `Ir al Día ${nextInSameWeek.dia} →`,
      };
    } else {
      const weekExam = weeklyExamByWeek.get(activeSession.semana);
      if (weekExam) {
        nextActionForSession = {
          onGo: () => openExam(weekExam.id),
          label: `Ir al Examen Semana ${activeSession.semana} →`,
        };
      }
    }
  }

  return (
    <div className="app-shell">
      <header className="top-header">
        <div className="top-header-inner">
          <button
            type="button"
            className="brand-mark"
            onClick={() => {
              speechController.stop();
              setRoute({ view: 'dashboard' });
            }}
          >
            <span className="brand-title">Estudio de Inglés</span>
            <span className="brand-sub">Tu hora diaria · A1 → B1</span>
          </button>

          <nav className="main-nav" aria-label="Navegación principal">
            <button
              type="button"
              className={route.view === 'dashboard' ? 'nav-tab is-active' : 'nav-tab'}
              onClick={() => {
                speechController.stop();
                setRoute({ view: 'dashboard' });
              }}
            >
              Inicio y Ruta
            </button>
            <button
              type="button"
              className={route.view === 'session' ? 'nav-tab is-active' : 'nav-tab'}
              onClick={openCurrentSessionOrNext}
            >
              Sesión diaria
            </button>
            <button
              type="button"
              className={route.view === 'srs' ? 'nav-tab is-active' : 'nav-tab'}
              onClick={() => {
                speechController.stop();
                setRoute({ view: 'srs' });
              }}
            >
              Repaso SRS y Mis frases
              {dueCards.length > 0 ? <span className="due-pill">{dueCards.length}</span> : null}
            </button>
            <button
              type="button"
              className={route.view === 'guide' ? 'nav-tab is-active' : 'nav-tab'}
              onClick={() => {
                speechController.stop();
                setRoute({ view: 'guide' });
              }}
            >
              Guía de método
            </button>
          </nav>
        </div>
      </header>

      {/* Voice Selector & Audio Bar */}
      <div className="audio-bar">
        <div className="audio-bar-inner">
          {englishVoices.length > 0 ? (
            <>
              <div className="audio-bar-controls">
                <label htmlFor="voice-select">
                  <strong>Voz en inglés:</strong>
                </label>
                <select
                  id="voice-select"
                  className="voice-select"
                  value={selectedVoice?.name ?? ''}
                  onChange={(e) =>
                    setProgress((prev) => ({
                      ...prev,
                      preferenciasAudio: {
                        ...prev.preferenciasAudio,
                        voiceName: e.target.value || null,
                      },
                    }))
                  }
                >
                  {englishVoices.map((v) => (
                    <option key={v.name} value={v.name}>
                      {v.name} ({v.lang})
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() =>
                    speechController.speakText(
                      'Hi! Welcome to your daily English practice.',
                      1.0,
                      selectedVoice
                    )
                  }
                >
                  ▶ Probar voz
                </button>
              </div>
              <span className="note-line">
                Consejo: en Microsoft Edge elige una voz <strong>Natural (en-US)</strong> para mejor
                shadowing.
              </span>
            </>
          ) : (
            <span>
              <strong>Sin voz en inglés detectada en este navegador.</strong> Puedes estudiar con la
              guía de pronunciación o abrir en Microsoft Edge / instalar Inglés (EE. UU.) en
              Configuración de Windows → Hora e idioma → Voz.
            </span>
          )}
        </div>
      </div>

      <main className="main-content">
        {route.view === 'dashboard' ? (
          <DashboardView
            progress={progress}
            dueCount={dueCards.length}
            onOpenSession={openSession}
            onOpenExam={openExam}
            onOpenSrs={() => setRoute({ view: 'srs' })}
            onExportJson={handleExportJson}
            onImportJson={handleImportJson}
            onExportAnki={handleExportAnki}
          />
        ) : null}

        {route.view === 'session' && activeSession ? (
          <SessionView
            session={activeSession}
            isCompleted={completedSet.has(activeSession.id)}
            dueCards={dueCards}
            priorityIds={priorityIds}
            outputDraft={progress.borradoresOutput[activeSession.id] ?? ''}
            selectedVoice={selectedVoice}
            onBack={() => setRoute({ view: 'dashboard' })}
            onReviewCard={handleReviewCard}
            onToggleChunkStar={handleToggleChunkStar}
            onSaveOutputDraft={handleSaveOutputDraft}
            onAddSentenceMining={(en, es, nota) => handleAddPersonalCard(en, es, undefined, nota)}
            onCompleteSession={handleCompleteSession}
            onGoNext={nextActionForSession?.onGo}
            nextLabel={nextActionForSession?.label}
          />
        ) : null}

        {route.view === 'exam' && activeExam ? (
          <ExamView
            exam={activeExam}
            selectedVoice={selectedVoice}
            onBack={() => setRoute({ view: 'dashboard' })}
            onOpenSession={openSession}
            onExamSubmitted={handleExamSubmitted}
          />
        ) : null}

        {route.view === 'srs' ? (
          <SrsDeckView
            allCards={progress.tarjetasSrs}
            dueCards={dueCards}
            selectedVoice={selectedVoice}
            onReviewCard={handleReviewCard}
            onAddPersonalCard={handleAddPersonalCard}
            onTogglePriority={handleToggleCardPriority}
            onRemoveCard={handleRemoveCard}
            onExportAnki={handleExportAnki}
          />
        ) : null}

        {route.view === 'guide' ? <GuideView /> : null}
      </main>
    </div>
  );
}
