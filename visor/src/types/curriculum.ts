export interface RoadmapWeek {
  semana: number;
  mes: number;
  etapa: string;
  nivel: string;
  titulo: string;
  objetivo: string;
  temas: string[];
  outputProgresivo: string;
  disponible: boolean;
}

export interface PhraseItem {
  id: string;
  en: string;
  es: string;
  pron: string;
  linking?: string;
  nota?: string;
}

export interface DialogueTurn {
  numero: number;
  rol: 'A' | 'B';
  en: string;
  es: string;
  pron: string;
  linking?: string;
  shadowing: boolean;
}

export interface VariationItem {
  en: string;
  es: string;
  pron: string;
}

export interface OutputPrompt {
  plantilla: string;
  pistaEs: string;
  ejemploEn: string;
}

export type OutputLevel = 'frases' | 'mini-resumen' | 'monologo';

export interface DailySession {
  id: string;
  mes: number;
  semana: number;
  dia: number;
  titulo: string;
  objetivo: string;
  situacion: string;
  duracionMin: number;
  repasoDe: string | null;
  archivoFuente: string;
  calentamiento: PhraseItem[];
  enfoqueInput: string;
  chunks: PhraseItem[];
  contextoGuion: string;
  guion: DialogueTurn[];
  variaciones: VariationItem[];
  outputConsigna: string;
  outputNivel: OutputLevel;
  outputPlantillas: OutputPrompt[];
  piensaEnIngles: string[];
}

export interface ListeningQuestion {
  id: string;
  audioEn: string;
  pregunta: string;
  opciones: string[];
  correcta: number;
  explicacion: string;
  repasarDia: string;
}

export type PracticalQuestionType = 'opcion_multiple' | 'ordenar_bloques';

export interface PracticalQuestion {
  id: string;
  tipo: PracticalQuestionType;
  situacion: string;
  opciones?: string[];
  correcta?: number;
  ordenCorrecto?: string[];
  bloquesDesordenados?: string[];
  explicacion: string;
  repasarDia: string;
}

export interface OralChallenge {
  id: string;
  consignaEs: string;
  audioInterlocutorEn?: string;
  modeloEn: string;
  modeloPron: string;
  criterios: string[];
  repasarDia: string;
}

export interface ExamWeights {
  auditiva: number;
  practica: number;
  oral: number;
}

export interface Exam {
  id: string;
  tipo: 'semanal' | 'etapa';
  mes: number;
  semana: number;
  titulo: string;
  descripcion: string;
  minTotal: number;
  minOral: number;
  pesos: ExamWeights;
  archivoFuente: string;
  parteA: ListeningQuestion[];
  parteB: PracticalQuestion[];
  parteC: OralChallenge[];
}

export interface SrsCatalogCard {
  id: string;
  categoriaId: string;
  en: string;
  es: string;
  pron: string;
  linking?: string;
  nota?: string;
}

export interface SrsCategory {
  id: string;
  orden: number;
  mes: number;
  titulo: string;
  descripcion: string;
  sugeridaTras: string; // 'inicio' o sessionId (ej. 'm1-s1-d2')
  archivoFuente: string;
  tarjetas: SrsCatalogCard[];
}

export interface CurriculumData {
  generadoEn: string;
  hojaDeRuta: RoadmapWeek[];
  sesiones: DailySession[];
  examenes: Exam[];
  categoriasSrs: SrsCategory[];
}
