import { useEffect, useState } from 'react';
import {
  curriculum,
  examsById,
  sessionsById,
  srsCategories,
  weeklyExamByWeek,
} from './lib/curriculumData';
import type { ExamEvaluationResult } from './lib/examScoring';
import { exportTextFile } from './lib/fileExport';
import { setKeepAwakeEnabled } from './lib/keepAwake';
import { initNativeStorageBridge, subscribeAndroidBackButton } from './lib/platform';
import {
  getEnglishVoices,
  isSpeechSupported,
  loadAvailableVoices,
  pickBestEnglishVoice,
  speechController,
} from './lib/speech';
import {
  activateCategoriesForSession,
  addPersonalCard,
  applyCardReview,
  exportAnkiTsvFromProgress,
  getGlobalDueQueue,
  getQuickBurstQueue,
  getTodayIso,
  removePersonalCard,
  resolveAllSrsCards,
  starSessionChunkInProgress,
  toggleCategoryActive,
} from './lib/srs';
import {
  exportProgressJson,
  hydrateNativeProgress,
  importProgressJson,
  loadProgress,
  recordExamAttempt,
  saveProgress,
} from './lib/storage';
import { calculateStudyStreak, recordStudyDay } from './lib/streak';
import type { DailySession, PhraseItem } from './types/curriculum';
import type { SrsRating, UserProgress } from './types/progress';
import { DashboardView } from './components/DashboardView';
import { ExamView } from './components/ExamView';
import { GuideView } from './components/GuideView';
import { MobileBottomNav, type TopTab } from './components/MobileBottomNav';
import { PlayIcon } from './components/AppIcons';
import { QuickCommuteView } from './components/QuickCommuteView';
import { RoadmapView } from './components/RoadmapView';
import { SessionView } from './components/SessionView';
import { SettingsView } from './components/SettingsView';
import { SrsDeckView } from './components/SrsDeckView';

type ActiveRoute =
  | { view: 'hoy' }
  | { view: 'rapido' }
  | { view: 'srs' }
  | { view: 'ruta' }
  | { view: 'ajustes' }
  | { view: 'session'; id: string; returnTo: TopTab }
  | { view: 'exam'; id: string; returnTo: TopTab }
  | { view: 'guide' };

initNativeStorageBridge();

export function App() {
  const [progress, setProgress] = useState<UserProgress>(() => loadProgress());
  const [route, setRoute] = useState<ActiveRoute>({ view: 'hoy' });
  const [srsCategoriesSignal, setSrsCategoriesSignal] = useState(0);
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>(() =>
    isSpeechSupported() && typeof window !== 'undefined' && 'speechSynthesis' in window
      ? window.speechSynthesis.getVoices()
      : []
  );

  // Hydrate persistent Android native Preferences on startup
  useEffect(() => {
    let active = true;
    void hydrateNativeProgress().then((hydrated) => {
      if (active && hydrated) {
        setProgress(hydrated);
      }
    });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    saveProgress(progress);
  }, [progress]);

  // Apply light/dark/system theme and sync browser theme-color cleanly
  useEffect(() => {
    document.documentElement.dataset.theme = progress.tema;
    const isDark =
      progress.tema === 'oscuro' ||
      (progress.tema === 'sistema' &&
        typeof window !== 'undefined' &&
        window.matchMedia?.('(prefers-color-scheme: dark)').matches);
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute('content', isDark ? '#0953b8' : '#f4f7fc');
    }
  }, [progress.tema]);

  // Apply Keep-Awake preference cleanly
  useEffect(() => {
    void setKeepAwakeEnabled(progress.mantenerPantallaEncendida);
    return () => {
      void setKeepAwakeEnabled(false);
    };
  }, [progress.mantenerPantallaEncendida]);

  // Load voices on Android native or browser Web Speech
  useEffect(() => {
    let active = true;
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      const refreshWeb = () => {
        setVoices(window.speechSynthesis.getVoices());
      };
      window.speechSynthesis.addEventListener?.('voiceschanged', refreshWeb);
      return () => {
        active = false;
        window.speechSynthesis.removeEventListener?.('voiceschanged', refreshWeb);
      };
    }
    void loadAvailableVoices().then((loaded) => {
      if (active && loaded.length > 0) setVoices(loaded);
    });
    return () => {
      active = false;
    };
  }, []);

  // Native Android hardware/gesture Back Button handling
  useEffect(() => {
    return subscribeAndroidBackButton(() => {
      speechController.stop();
      if (route.view === 'session' || route.view === 'exam') {
        setRoute({ view: route.returnTo });
        return true;
      }
      if (route.view === 'guide') {
        setRoute({ view: 'ajustes' });
        return true;
      }
      if (route.view !== 'hoy') {
        setRoute({ view: 'hoy' });
        return true;
      }
      return false;
    });
  }, [route]);

  const todayIso = getTodayIso();
  const streakDays = calculateStudyStreak(progress, todayIso);
  const englishVoices = getEnglishVoices(voices);
  const selectedVoice = pickBestEnglishVoice(voices, progress.preferenciasAudio.voiceName);
  const globalDueCards = getGlobalDueQueue(progress, srsCategories, todayIso);
  const quickBurstCards = getQuickBurstQueue(progress, srsCategories, todayIso, 10);
  const completedSet = new Set(progress.sesionesCompletadas);

  const priorityEnglishSet = new Set(
    resolveAllSrsCards(progress, srsCategories, todayIso)
      .filter((c) => c.prioritaria)
      .map((c) => c.en.trim().toLowerCase())
  );

  const activeTopTab: TopTab =
    route.view === 'session' || route.view === 'exam'
      ? route.returnTo
      : route.view === 'guide'
        ? 'ajustes'
        : route.view;

  function navigateTab(tab: TopTab) {
    speechController.stop();
    setRoute({ view: tab });
    window.scrollTo?.({ top: 0 });
  }

  function openSrsCategories() {
    speechController.stop();
    setRoute({ view: 'srs' });
    setSrsCategoriesSignal((n) => n + 1);
  }

  function openSession(sessionId: string, returnTo: TopTab = activeTopTab) {
    if (!sessionsById.has(sessionId)) return;
    speechController.stop();
    setRoute({ view: 'session', id: sessionId, returnTo });
    setProgress((prev) => ({ ...prev, ultimoIdAbierto: sessionId }));
    window.scrollTo?.({ top: 0 });
  }

  function openExam(examId: string, returnTo: TopTab = activeTopTab) {
    if (!examsById.has(examId)) return;
    speechController.stop();
    setRoute({ view: 'exam', id: examId, returnTo });
    window.scrollTo?.({ top: 0 });
  }

  function handleReviewCard(cardId: string, rating: SrsRating, countNewQuota: boolean) {
    const today = getTodayIso();
    setProgress((prev) =>
      recordStudyDay(applyCardReview(prev, cardId, rating, today, countNewQuota), today)
    );
  }

  function handleToggleChunkStar(chunk: PhraseItem) {
    setProgress((prev) => starSessionChunkInProgress(prev, srsCategories, chunk, getTodayIso()));
  }

  function handleToggleCategoryActive(categoryId: string) {
    setProgress((prev) => toggleCategoryActive(prev, categoryId));
  }

  function handleAddPersonalCard(en: string, es: string, pron?: string, nota?: string) {
    setProgress((prev) => addPersonalCard(prev, { en, es, pron, nota }, getTodayIso()));
  }

  function handleRemovePersonalCard(cardId: string) {
    setProgress((prev) => removePersonalCard(prev, cardId));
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
      const withSession: UserProgress = alreadyDone
        ? prev
        : { ...prev, sesionesCompletadas: [...prev.sesionesCompletadas, session.id] };
      return recordStudyDay(
        activateCategoriesForSession(withSession, srsCategories, session.id),
        today
      );
    });
  }

  function handleExamSubmitted(examId: string, result: ExamEvaluationResult) {
    const today = getTodayIso();
    setProgress((prev) =>
      recordStudyDay(
        recordExamAttempt(
          prev,
          examId,
          result.total,
          result.porcentajeC,
          result.aprobado,
          today
        ),
        today
      )
    );
  }

  function handleExportJson() {
    void exportTextFile(
      `engles-progreso-${todayIso}.json`,
      exportProgressJson(progress),
      'application/json;charset=utf-8',
      'Respaldo de progreso · Estudio de Inglés'
    );
  }

  function handleImportJson(jsonText: string) {
    const imported = importProgressJson(jsonText);
    setProgress(imported);
  }

  function handleExportAnki() {
    void exportTextFile(
      `engles-anki-${todayIso}.tsv`,
      exportAnkiTsvFromProgress(progress, srsCategories),
      'text/tab-separated-values;charset=utf-8',
      'Mazo SRS para Anki · Estudio de Inglés'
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
        onGo: () => openSession(nextInSameWeek.id, activeTopTab),
        label: `Ir al Día ${nextInSameWeek.dia} →`,
      };
    } else {
      const weekExam = weeklyExamByWeek.get(activeSession.semana);
      if (weekExam) {
        nextActionForSession = {
          onGo: () => openExam(weekExam.id, activeTopTab),
          label: `Ir al Examen Semana ${activeSession.semana} →`,
        };
      }
    }
  }

  return (
    <div className="app-shell" data-route={route.view}>
      <header className="top-header">
        <div className="top-header-inner">
          <button
            type="button"
            className="brand-mark"
            onClick={() => navigateTab('hoy')}
          >
            <span className="brand-title">Estudio de Inglés</span>
            <span className="brand-sub">Offline · A1 → B1</span>
          </button>

          <nav className="main-nav" aria-label="Navegación principal">
            <button
              type="button"
              className={activeTopTab === 'hoy' ? 'nav-tab is-active' : 'nav-tab'}
              onClick={() => navigateTab('hoy')}
            >
              Hoy
            </button>
            <button
              type="button"
              className={activeTopTab === 'rapido' ? 'nav-tab is-active' : 'nav-tab'}
              onClick={() => navigateTab('rapido')}
            >
              Rápido
            </button>
            <button
              type="button"
              className={activeTopTab === 'srs' ? 'nav-tab is-active' : 'nav-tab'}
              onClick={() => navigateTab('srs')}
            >
              SRS
              {globalDueCards.length > 0 ? (
                <span className="due-pill">{globalDueCards.length}</span>
              ) : null}
            </button>
            <button
              type="button"
              className={activeTopTab === 'ruta' ? 'nav-tab is-active' : 'nav-tab'}
              onClick={() => navigateTab('ruta')}
            >
              Ruta
            </button>
            <button
              type="button"
              className={activeTopTab === 'ajustes' ? 'nav-tab is-active' : 'nav-tab'}
              onClick={() => navigateTab('ajustes')}
            >
              Ajustes
            </button>
          </nav>
        </div>
      </header>

      {/* Desktop Quick Audio Bar (hidden on narrow mobile where Settings handles voice) */}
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
                    <option key={`${v.name}-${v.lang}`} value={v.name}>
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
                  <PlayIcon size={13} /> Probar voz
                </button>
              </div>
              <span className="note-line">
                PC para actualizar · Android offline para estudiar en tiempos muertos.
              </span>
            </>
          ) : (
            <span>
              <strong>Sin voz en inglés detectada aquí.</strong> Puedes estudiar con la guía
              fonética o configurar la voz en <strong>Ajustes</strong>.
            </span>
          )}
        </div>
      </div>

      <main className="main-content">
        {route.view === 'hoy' ? (
          <DashboardView
            progress={progress}
            dueCount={globalDueCards.length}
            streakDays={streakDays}
            onOpenSession={(id) => openSession(id, 'hoy')}
            onOpenExam={(id) => openExam(id, 'hoy')}
            onOpenQuickCommute={() => navigateTab('rapido')}
            onOpenSrs={() => navigateTab('srs')}
            onOpenCategories={openSrsCategories}
            onOpenRoadmap={() => navigateTab('ruta')}
          />
        ) : null}

        {route.view === 'rapido' ? (
          <QuickCommuteView
            burstCards={quickBurstCards}
            selectedVoice={selectedVoice}
            onReviewCard={handleReviewCard}
          />
        ) : null}

        {route.view === 'srs' ? (
          <SrsDeckView
            progress={progress}
            todayIso={todayIso}
            globalDueCards={globalDueCards}
            selectedVoice={selectedVoice}
            focusCategoriesSignal={srsCategoriesSignal}
            onReviewCard={handleReviewCard}
            onToggleCategoryActive={handleToggleCategoryActive}
            onAddPersonalCard={handleAddPersonalCard}
            onRemovePersonalCard={handleRemovePersonalCard}
            onExportAnki={handleExportAnki}
          />
        ) : null}

        {route.view === 'ruta' ? (
          <RoadmapView
            progress={progress}
            onOpenSession={(id) => openSession(id, 'ruta')}
            onOpenExam={(id) => openExam(id, 'ruta')}
          />
        ) : null}

        {route.view === 'ajustes' ? (
          <SettingsView
            progress={progress}
            dueCount={globalDueCards.length}
            englishVoices={englishVoices}
            selectedVoice={selectedVoice}
            onUpdateProgress={setProgress}
            onExportJson={handleExportJson}
            onImportJson={handleImportJson}
            onExportAnki={handleExportAnki}
            onOpenGuide={() => setRoute({ view: 'guide' })}
          />
        ) : null}

        {route.view === 'session' && activeSession ? (
          <SessionView
            session={activeSession}
            isCompleted={completedSet.has(activeSession.id)}
            dueCards={globalDueCards}
            priorityEnglishSet={priorityEnglishSet}
            outputDraft={progress.borradoresOutput[activeSession.id] ?? ''}
            selectedVoice={selectedVoice}
            onBack={() => navigateTab(route.returnTo)}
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
            onBack={() => navigateTab(route.returnTo)}
            onOpenSession={(id) => openSession(id, 'ruta')}
            onExamSubmitted={handleExamSubmitted}
          />
        ) : null}

        {route.view === 'guide' ? (
          <div className="stack-md">
            <div>
              <button
                type="button"
                className="btn btn-soft btn-sm"
                onClick={() => navigateTab('ajustes')}
              >
                ← Volver a Ajustes
              </button>
            </div>
            <GuideView />
          </div>
        ) : null}
      </main>

      <MobileBottomNav
        activeTab={activeTopTab}
        dueCount={globalDueCards.length}
        onSelectTab={navigateTab}
      />
    </div>
  );
}
