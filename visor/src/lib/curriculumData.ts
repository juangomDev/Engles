import rawCurriculum from '../generated/curriculum.json';
import type {
  CurriculumData,
  DailySession,
  Exam,
  RoadmapWeek,
  SrsCategory,
} from '../types/curriculum';
import type { UserProgress } from '../types/progress';

export const curriculum = rawCurriculum as CurriculumData;

export const sessionsById = new Map<string, DailySession>(
  curriculum.sesiones.map((session) => [session.id, session])
);

export const examsById = new Map<string, Exam>(
  curriculum.examenes.map((exam) => [exam.id, exam])
);

export const sessionsByWeek = new Map<number, DailySession[]>();
for (const session of curriculum.sesiones) {
  const list = sessionsByWeek.get(session.semana) ?? [];
  list.push(session);
  sessionsByWeek.set(session.semana, list);
}

export const weeklyExamByWeek = new Map<number, Exam>();
export const stageExams: Exam[] = [];
for (const exam of curriculum.examenes) {
  if (exam.tipo === 'semanal') {
    weeklyExamByWeek.set(exam.semana, exam);
  } else {
    stageExams.push(exam);
  }
}

export const roadmapWeeks: RoadmapWeek[] = curriculum.hojaDeRuta;
export const srsCategories: SrsCategory[] = curriculum.categoriasSrs ?? [];
export const srsCategoriesById = new Map<string, SrsCategory>(
  srsCategories.map((cat) => [cat.id, cat])
);

export type StudyTarget =
  | { kind: 'session'; id: string; label: string; subtitle: string }
  | { kind: 'exam'; id: string; label: string; subtitle: string };

export function getNextStudyTarget(progress: UserProgress): StudyTarget {
  const completed = new Set(progress.sesionesCompletadas);

  for (let week = 1; week <= 4; week++) {
    const weekSessions = sessionsByWeek.get(week) ?? [];
    for (const session of weekSessions) {
      if (!completed.has(session.id)) {
        return {
          kind: 'session',
          id: session.id,
          label: `Semana ${session.semana} · Día ${session.dia}: ${session.titulo}`,
          subtitle: session.objetivo,
        };
      }
    }
    const weeklyExam = weeklyExamByWeek.get(week);
    if (weeklyExam && !progress.examenes[weeklyExam.id]?.aprobado) {
      return {
        kind: 'exam',
        id: weeklyExam.id,
        label: weeklyExam.titulo,
        subtitle: weeklyExam.descripcion,
      };
    }
  }

  const stage1 = stageExams[0];
  if (stage1 && !progress.examenes[stage1.id]?.aprobado) {
    return {
      kind: 'exam',
      id: stage1.id,
      label: stage1.titulo,
      subtitle: stage1.descripcion,
    };
  }

  const first = curriculum.sesiones[0];
  return {
    kind: 'session',
    id: first.id,
    label: `Repasar · Semana ${first.semana} Día ${first.dia}: ${first.titulo}`,
    subtitle: '¡Mes 1 completado! Puedes repasar cualquier sesión, tus tarjetas SRS o agregar Mes 2.',
  };
}
