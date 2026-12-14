export type SrsRating = 'otra_vez' | 'dificil' | 'bien' | 'facil';

export interface SrsCard {
  id: string;
  en: string;
  es: string;
  pron: string;
  linking?: string;
  nota?: string;
  origen: 'curso' | 'personal';
  sesionId?: string;
  prioritaria: boolean;
  creadaEn: string;
  repeticiones: number;
  intervaloDias: number;
  facilidad: number;
  proximaRevision: string; // YYYY-MM-DD
  ultimaRevision?: string; // YYYY-MM-DD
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

export interface UserProgress {
  version: 1;
  sesionesCompletadas: string[];
  examenes: Record<string, ExamAttemptSummary>;
  tarjetasSrs: SrsCard[];
  borradoresOutput: Record<string, string>;
  ultimoIdAbierto: string | null;
  preferenciasAudio: AudioPreferences;
}
