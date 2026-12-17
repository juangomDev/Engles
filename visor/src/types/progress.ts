export type SrsRating = 'otra_vez' | 'dificil' | 'bien' | 'facil';

export interface SrsReviewState {
  repeticiones: number;
  intervaloDias: number;
  facilidad: number;
  proximaRevision: string; // YYYY-MM-DD
  ultimaRevision?: string; // YYYY-MM-DD
  prioritaria: boolean;
}

export interface PersonalSrsCard {
  id: string;
  en: string;
  es: string;
  pron: string;
  linking?: string;
  nota?: string;
  creadaEn: string;
}

export interface ResolvedSrsCard {
  id: string;
  en: string;
  es: string;
  pron: string;
  linking?: string;
  nota?: string;
  origen: 'categoria' | 'personal';
  categoriaId: string; // category id or 'personal'
  categoriaTitulo: string;
  esNueva: boolean;
  prioritaria: boolean;
  repeticiones: number;
  intervaloDias: number;
  facilidad: number;
  proximaRevision: string;
  ultimaRevision?: string;
}

export interface ExamAttemptSummary {
  examId: string;
  ultimoTotal: number;
  ultimoOral: number;
  mejorTotal: number;
  mejorOral: number;
  aprobado: boolean;
  intentos: number;
  fechaUltimo: string;
}

export interface AudioPreferences {
  voiceName: string | null;
  shadowingPauseMs: number;
  dialoguePauseMs: number;
}

export interface ReminderSettings {
  activo: boolean;
  hora1: string; // HH:MM
  hora2: string | null; // HH:MM o null
}

export type ThemeMode = 'sistema' | 'claro' | 'oscuro';

export interface UserProgress {
  version: 2;
  sesionesCompletadas: string[];
  examenes: Record<string, ExamAttemptSummary>;
  estadoTarjetasSrs: Record<string, SrsReviewState>;
  tarjetasPersonales: PersonalSrsCard[];
  categoriasSrsActivas: string[];
  limiteNuevasDiarias: number;
  nuevasEstudiadasHoy: {
    fecha: string;
    cantidad: number;
  };
  modoProgresivoCandados: boolean;
  recordatorios: ReminderSettings;
  mantenerPantallaEncendida: boolean;
  tema: ThemeMode;
  borradoresOutput: Record<string, string>;
  ultimoIdAbierto: string | null;
  preferenciasAudio: AudioPreferences;
  diasEstudio?: string[];
}
