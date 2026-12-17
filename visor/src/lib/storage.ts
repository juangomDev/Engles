import type { PersonalSrsCard, SrsReviewState, UserProgress } from '../types/progress';
import { normalizeStudyDays } from './streak';

const STORAGE_KEY_V2 = 'engles_progress_v2';
const STORAGE_KEY_V1 = 'engles_progress_v1';
let memoryCache: UserProgress | null = null;

export interface NativeStorageAdapter {
  get: (key: string) => Promise<string | null>;
  set: (key: string, value: string) => Promise<void>;
}

let nativeAdapter: NativeStorageAdapter | null = null;

export function registerNativeStorageAdapter(adapter: NativeStorageAdapter | null): void {
  nativeAdapter = adapter;
}

export function createDefaultProgress(): UserProgress {
  return {
    version: 2,
    sesionesCompletadas: [],
    examenes: {},
    estadoTarjetasSrs: {},
    tarjetasPersonales: [],
    categoriasSrsActivas: ['cat-01-saludos'],
    limiteNuevasDiarias: 10,
    nuevasEstudiadasHoy: {
      fecha: '',
      cantidad: 0,
    },
    modoProgresivoCandados: false,
    recordatorios: {
      activo: false,
      hora1: '07:30',
      hora2: '19:30',
    },
    mantenerPantallaEncendida: false,
    tema: 'sistema',
    borradoresOutput: {},
    ultimoIdAbierto: null,
    preferenciasAudio: {
      voiceName: null,
      shadowingPauseMs: 900,
      dialoguePauseMs: 2200,
    },
    diasEstudio: [],
  };
}

export function resetStorageCacheForTests(): void {
  memoryCache = null;
}

interface LegacyV1Card {
  id?: string;
  en?: string;
  es?: string;
  pron?: string;
  linking?: string;
  nota?: string;
  origen?: string;
  prioritaria?: boolean;
  creadaEn?: string;
  repeticiones?: number;
  intervaloDias?: number;
  facilidad?: number;
  proximaRevision?: string;
  ultimaRevision?: string;
}

function migrateV1ToV2(rawV1: Record<string, unknown>): UserProgress {
  const defaults = createDefaultProgress();
  const legacyCards = Array.isArray(rawV1.tarjetasSrs) ? (rawV1.tarjetasSrs as LegacyV1Card[]) : [];

  const tarjetasPersonales: PersonalSrsCard[] = [];
  const estadoTarjetasSrs: Record<string, SrsReviewState> = {};

  for (const card of legacyCards) {
    if (!card || typeof card.id !== 'string' || typeof card.en !== 'string') continue;

    if (card.origen === 'personal') {
      tarjetasPersonales.push({
        id: card.id,
        en: card.en,
        es: typeof card.es === 'string' ? card.es : '',
        pron: typeof card.pron === 'string' ? card.pron : 'Usa el audio del visor',
        ...(typeof card.linking === 'string' ? { linking: card.linking } : {}),
        ...(typeof card.nota === 'string' ? { nota: card.nota } : {}),
        creadaEn: typeof card.creadaEn === 'string' ? card.creadaEn : '',
      });
    }

    if (typeof card.proximaRevision === 'string') {
      estadoTarjetasSrs[card.id] = {
        repeticiones: typeof card.repeticiones === 'number' ? card.repeticiones : 0,
        intervaloDias: typeof card.intervaloDias === 'number' ? card.intervaloDias : 0,
        facilidad: typeof card.facilidad === 'number' ? card.facilidad : 2.5,
        proximaRevision: card.proximaRevision,
        ...(typeof card.ultimaRevision === 'string' ? { ultimaRevision: card.ultimaRevision } : {}),
        prioritaria: Boolean(card.prioritaria),
      };
    }
  }

  const audio = rawV1.preferenciasAudio as Partial<UserProgress['preferenciasAudio']> | undefined;

  return {
    ...defaults,
    sesionesCompletadas: Array.isArray(rawV1.sesionesCompletadas)
      ? rawV1.sesionesCompletadas.filter((x): x is string => typeof x === 'string')
      : [],
    examenes:
      rawV1.examenes && typeof rawV1.examenes === 'object'
        ? (rawV1.examenes as UserProgress['examenes'])
        : {},
    estadoTarjetasSrs,
    tarjetasPersonales,
    borradoresOutput:
      rawV1.borradoresOutput && typeof rawV1.borradoresOutput === 'object'
        ? (rawV1.borradoresOutput as Record<string, string>)
        : {},
    ultimoIdAbierto: typeof rawV1.ultimoIdAbierto === 'string' ? rawV1.ultimoIdAbierto : null,
    preferenciasAudio: {
      voiceName:
        typeof audio?.voiceName === 'string'
          ? audio.voiceName
          : defaults.preferenciasAudio.voiceName,
      shadowingPauseMs:
        typeof audio?.shadowingPauseMs === 'number'
          ? audio.shadowingPauseMs
          : defaults.preferenciasAudio.shadowingPauseMs,
      dialoguePauseMs:
        typeof audio?.dialoguePauseMs === 'number'
          ? audio.dialoguePauseMs
          : defaults.preferenciasAudio.dialoguePauseMs,
    },
  };
}

function validateAndNormalizeProgress(raw: unknown): UserProgress {
  if (!raw || typeof raw !== 'object') {
    throw new Error('El archivo no tiene un formato de progreso válido.');
  }
  const obj = raw as Record<string, unknown>;
  if (obj.version === 1) {
    return migrateV1ToV2(obj);
  }
  if (obj.version !== 2) {
    throw new Error('Versión de respaldo no compatible (se esperaba versión 1 o 2).');
  }

  const defaults = createDefaultProgress();
  const v2 = obj as Partial<UserProgress>;
  const tema =
    v2.tema === 'claro' || v2.tema === 'oscuro' || v2.tema === 'sistema' ? v2.tema : 'sistema';

  return {
    version: 2,
    sesionesCompletadas: Array.isArray(v2.sesionesCompletadas)
      ? v2.sesionesCompletadas.filter((x): x is string => typeof x === 'string')
      : [],
    examenes: v2.examenes && typeof v2.examenes === 'object' ? v2.examenes : {},
    estadoTarjetasSrs:
      v2.estadoTarjetasSrs && typeof v2.estadoTarjetasSrs === 'object' ? v2.estadoTarjetasSrs : {},
    tarjetasPersonales: Array.isArray(v2.tarjetasPersonales) ? v2.tarjetasPersonales : [],
    categoriasSrsActivas:
      Array.isArray(v2.categoriasSrsActivas) && v2.categoriasSrsActivas.length > 0
        ? v2.categoriasSrsActivas.filter((x): x is string => typeof x === 'string')
        : defaults.categoriasSrsActivas,
    limiteNuevasDiarias:
      typeof v2.limiteNuevasDiarias === 'number' && v2.limiteNuevasDiarias >= 1
        ? Math.min(50, Math.round(v2.limiteNuevasDiarias))
        : defaults.limiteNuevasDiarias,
    nuevasEstudiadasHoy:
      v2.nuevasEstudiadasHoy &&
      typeof v2.nuevasEstudiadasHoy.fecha === 'string' &&
      typeof v2.nuevasEstudiadasHoy.cantidad === 'number'
        ? v2.nuevasEstudiadasHoy
        : defaults.nuevasEstudiadasHoy,
    modoProgresivoCandados: Boolean(v2.modoProgresivoCandados),
    recordatorios: {
      activo: Boolean(v2.recordatorios?.activo),
      hora1:
        typeof v2.recordatorios?.hora1 === 'string'
          ? v2.recordatorios.hora1
          : defaults.recordatorios.hora1,
      hora2:
        typeof v2.recordatorios?.hora2 === 'string' || v2.recordatorios?.hora2 === null
          ? v2.recordatorios.hora2
          : defaults.recordatorios.hora2,
    },
    mantenerPantallaEncendida: Boolean(v2.mantenerPantallaEncendida),
    tema,
    borradoresOutput:
      v2.borradoresOutput && typeof v2.borradoresOutput === 'object' ? v2.borradoresOutput : {},
    ultimoIdAbierto: typeof v2.ultimoIdAbierto === 'string' ? v2.ultimoIdAbierto : null,
    preferenciasAudio: {
      voiceName:
        typeof v2.preferenciasAudio?.voiceName === 'string'
          ? v2.preferenciasAudio.voiceName
          : defaults.preferenciasAudio.voiceName,
      shadowingPauseMs:
        typeof v2.preferenciasAudio?.shadowingPauseMs === 'number'
          ? v2.preferenciasAudio.shadowingPauseMs
          : defaults.preferenciasAudio.shadowingPauseMs,
      dialoguePauseMs:
        typeof v2.preferenciasAudio?.dialoguePauseMs === 'number'
          ? v2.preferenciasAudio.dialoguePauseMs
          : defaults.preferenciasAudio.dialoguePauseMs,
    },
    diasEstudio: normalizeStudyDays(v2.diasEstudio),
  };
}

export function loadProgress(): UserProgress {
  if (memoryCache) return memoryCache;
  try {
    const rawV2 = window.localStorage.getItem(STORAGE_KEY_V2);
    if (rawV2) {
      memoryCache = validateAndNormalizeProgress(JSON.parse(rawV2));
      return memoryCache;
    }
    const rawV1 = window.localStorage.getItem(STORAGE_KEY_V1);
    if (rawV1) {
      memoryCache = validateAndNormalizeProgress(JSON.parse(rawV1));
      saveProgress(memoryCache);
      return memoryCache;
    }
    memoryCache = createDefaultProgress();
    return memoryCache;
  } catch {
    memoryCache = createDefaultProgress();
    return memoryCache;
  }
}

export async function hydrateNativeProgress(): Promise<UserProgress | null> {
  if (!nativeAdapter) return null;
  try {
    const stored = await nativeAdapter.get(STORAGE_KEY_V2);
    if (!stored) return null;
    const parsed = validateAndNormalizeProgress(JSON.parse(stored));
    memoryCache = parsed;
    try {
      window.localStorage.setItem(STORAGE_KEY_V2, JSON.stringify(parsed));
    } catch {
      // Ignore mirror error
    }
    return parsed;
  } catch {
    return null;
  }
}

export function saveProgress(progress: UserProgress): void {
  memoryCache = progress;
  const serialized = JSON.stringify(progress);
  try {
    window.localStorage.setItem(STORAGE_KEY_V2, serialized);
  } catch {
    // Ignore storage quota failures
  }
  if (nativeAdapter) {
    void nativeAdapter.set(STORAGE_KEY_V2, serialized).catch(() => {});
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
