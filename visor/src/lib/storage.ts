import type { UserProgress } from '../types/progress';

const STORAGE_KEY = 'engles_progress_v1';
let memoryCache: UserProgress | null = null;

export function createDefaultProgress(): UserProgress {
  return {
    version: 1,
    sesionesCompletadas: [],
    examenes: {},
    tarjetasSrs: [],
    borradoresOutput: {},
    ultimoIdAbierto: null,
    preferenciasAudio: {
      voiceName: null,
      shadowingPauseMs: 900,
      dialoguePauseMs: 2200,
    },
  };
}

export function resetStorageCacheForTests(): void {
  memoryCache = null;
}

function validateAndNormalizeProgress(raw: unknown): UserProgress {
  if (!raw || typeof raw !== 'object') {
    throw new Error('El archivo no tiene un formato de progreso válido.');
  }
  const obj = raw as Partial<UserProgress>;
  if (obj.version !== 1) {
    throw new Error('Versión de respaldo no compatible (se esperaba versión 1).');
  }
  const defaults = createDefaultProgress();
  return {
    version: 1,
    sesionesCompletadas: Array.isArray(obj.sesionesCompletadas)
      ? obj.sesionesCompletadas.filter((x): x is string => typeof x === 'string')
      : [],
    examenes: obj.examenes && typeof obj.examenes === 'object' ? obj.examenes : {},
    tarjetasSrs: Array.isArray(obj.tarjetasSrs) ? obj.tarjetasSrs : [],
    borradoresOutput:
      obj.borradoresOutput && typeof obj.borradoresOutput === 'object'
        ? obj.borradoresOutput
        : {},
    ultimoIdAbierto: typeof obj.ultimoIdAbierto === 'string' ? obj.ultimoIdAbierto : null,
    preferenciasAudio: {
      voiceName:
        typeof obj.preferenciasAudio?.voiceName === 'string'
          ? obj.preferenciasAudio.voiceName
          : defaults.preferenciasAudio.voiceName,
      shadowingPauseMs:
        typeof obj.preferenciasAudio?.shadowingPauseMs === 'number'
          ? obj.preferenciasAudio.shadowingPauseMs
          : defaults.preferenciasAudio.shadowingPauseMs,
      dialoguePauseMs:
        typeof obj.preferenciasAudio?.dialoguePauseMs === 'number'
          ? obj.preferenciasAudio.dialoguePauseMs
          : defaults.preferenciasAudio.dialoguePauseMs,
    },
  };
}

export function loadProgress(): UserProgress {
  if (memoryCache) return memoryCache;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      memoryCache = createDefaultProgress();
      return memoryCache;
    }
    memoryCache = validateAndNormalizeProgress(JSON.parse(raw));
    return memoryCache;
  } catch {
    memoryCache = createDefaultProgress();
    return memoryCache;
  }
}

export function saveProgress(progress: UserProgress): void {
  memoryCache = progress;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
  } catch {
    // Ignore storage quota or private mode failures without breaking study flow
  }
}

export function recordExamAttempt(
  progress: UserProgress,
  examId: string,
  total: number,
  oral: number,
  aprobado: boolean,
  dateIso: string
): UserProgress {
  const prev = progress.examenes[examId];
  const next = {
    examId,
    ultimoTotal: total,
    ultimoOral: oral,
    mejorTotal: prev ? Math.max(prev.mejorTotal, total) : total,
    mejorOral: prev ? Math.max(prev.mejorOral, oral) : oral,
    aprobado: prev ? prev.aprobado || aprobado : aprobado,
    intentos: prev ? prev.intentos + 1 : 1,
    fechaUltimo: dateIso,
  };
  return {
    ...progress,
    examenes: {
      ...progress.examenes,
      [examId]: next,
    },
  };
}

export function exportProgressJson(progress: UserProgress): string {
  return JSON.stringify(progress, null, 2);
}

export function importProgressJson(jsonText: string): UserProgress {
  let parsed: unknown;
  try {
    parsed = JSON.parse(jsonText);
  } catch {
    throw new Error('El texto o archivo no es un JSON válido.');
  }
  return validateAndNormalizeProgress(parsed);
}
