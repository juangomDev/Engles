import { beforeEach, describe, expect, it } from 'vitest';
import {
  createDefaultProgress,
  exportProgressJson,
  importProgressJson,
  loadProgress,
  recordExamAttempt,
  resetStorageCacheForTests,
  saveProgress,
} from '../src/lib/storage';

describe('localStorage persistence and JSON backup', () => {
  beforeEach(() => {
    localStorage.clear();
    resetStorageCacheForTests();
  });

  it('returns default versioned progress when storage is empty and persists round-trips', () => {
    const initial = loadProgress();
    expect(initial.version).toBe(1);
    expect(initial.sesionesCompletadas).toEqual([]);

    const updated = {
      ...initial,
      sesionesCompletadas: ['m1-s1-d1'],
      ultimoIdAbierto: 'm1-s1-d2',
    };
    saveProgress(updated);

    resetStorageCacheForTests();
    const reloaded = loadProgress();
    expect(reloaded.sesionesCompletadas).toEqual(['m1-s1-d1']);
    expect(reloaded.ultimoIdAbierto).toBe('m1-s1-d2');
  });

  it('tracks both best score and latest score across multiple exam attempts', () => {
    let state = createDefaultProgress();
    state = recordExamAttempt(state, 'm1-s1-examen', 72, 65, false, '2026-12-13');
    expect(state.examenes['m1-s1-examen'].aprobado).toBe(false);
    expect(state.examenes['m1-s1-examen'].intentos).toBe(1);

    state = recordExamAttempt(state, 'm1-s1-examen', 92, 88, true, '2026-12-14');
    expect(state.examenes['m1-s1-examen'].aprobado).toBe(true);
    expect(state.examenes['m1-s1-examen'].mejorTotal).toBe(92);
    expect(state.examenes['m1-s1-examen'].intentos).toBe(2);

    state = recordExamAttempt(state, 'm1-s1-examen', 84, 75, true, '2026-12-15');
    expect(state.examenes['m1-s1-examen'].ultimoTotal).toBe(84);
    expect(state.examenes['m1-s1-examen'].mejorTotal).toBe(92);
  });

  it('exports valid JSON and rejects malformed or incompatible backups cleanly', () => {
    const state = {
      ...createDefaultProgress(),
      sesionesCompletadas: ['m1-s1-d1', 'm1-s1-d2'],
    };
    const json = exportProgressJson(state);
    const parsed = importProgressJson(json);
    expect(parsed.sesionesCompletadas).toEqual(['m1-s1-d1', 'm1-s1-d2']);

    expect(() => importProgressJson('{not valid json')).toThrow(/JSON/i);
    expect(() => importProgressJson(JSON.stringify({ version: 99 }))).toThrow(/versión|formato/i);
  });
});
