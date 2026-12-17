import { beforeEach, describe, expect, it } from 'vitest';
import { calculateStudyStreak, recordStudyDay } from '../src/lib/streak';
import {
  createDefaultProgress,
  exportProgressJson,
  importProgressJson,
  resetStorageCacheForTests,
} from '../src/lib/storage';

describe('study streak calculation and persistence', () => {
  beforeEach(() => {
    localStorage.clear();
    resetStorageCacheForTests();
  });

  it('returns 0 when no study activity exists', () => {
    const progress = createDefaultProgress();
    expect(calculateStudyStreak(progress, '2026-12-16')).toBe(0);
  });

  it('counts consecutive days ending today and ignores duplicates', () => {
    let progress = createDefaultProgress();
    progress = recordStudyDay(progress, '2026-12-14');
    progress = recordStudyDay(progress, '2026-12-15');
    progress = recordStudyDay(progress, '2026-12-16');
    progress = recordStudyDay(progress, '2026-12-16');

    expect(progress.diasEstudio).toEqual(['2026-12-14', '2026-12-15', '2026-12-16']);
    expect(calculateStudyStreak(progress, '2026-12-16')).toBe(3);
  });

  it('preserves streak from yesterday if today has no activity yet', () => {
    let progress = createDefaultProgress();
    progress = recordStudyDay(progress, '2026-12-13');
    progress = recordStudyDay(progress, '2026-12-14');
    progress = recordStudyDay(progress, '2026-12-15');

    expect(calculateStudyStreak(progress, '2026-12-16')).toBe(3);
  });

  it('resets streak to 0 when both today and yesterday have no activity', () => {
    let progress = createDefaultProgress();
    progress = recordStudyDay(progress, '2026-12-13');
    progress = recordStudyDay(progress, '2026-12-14');

    expect(calculateStudyStreak(progress, '2026-12-16')).toBe(0);
  });

  it('merges legacy dates from SRS reviews, exams, and daily new quota', () => {
    const progress = createDefaultProgress();
    progress.estadoTarjetasSrs = {
      c1: {
        repeticiones: 1,
        intervaloDias: 1,
        facilidad: 2.5,
        proximaRevision: '2026-12-15',
        ultimaRevision: '2026-12-14',
        prioritaria: false,
      },
    };
    progress.examenes = {
      'm1-s1-examen': {
        examId: 'm1-s1-examen',
        ultimoTotal: 90,
        ultimoOral: 90,
        mejorTotal: 90,
        mejorOral: 90,
        aprobado: true,
        intentos: 1,
        fechaUltimo: '2026-12-15',
      },
    };
    progress.nuevasEstudiadasHoy = { fecha: '2026-12-16', cantidad: 2 };

    expect(calculateStudyStreak(progress, '2026-12-16')).toBe(3);
  });

  it('persists diasEstudio across JSON export and import', () => {
    let progress = createDefaultProgress();
    progress = recordStudyDay(progress, '2026-12-15');
    progress = recordStudyDay(progress, '2026-12-16');

    const imported = importProgressJson(exportProgressJson(progress));
    expect(imported.diasEstudio).toEqual(['2026-12-15', '2026-12-16']);
    expect(calculateStudyStreak(imported, '2026-12-16')).toBe(2);
  });
});
