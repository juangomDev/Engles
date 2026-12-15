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

describe('localStorage persistence, v1->v2 migration, and JSON backup', () => {
  beforeEach(() => {
    localStorage.clear();
    resetStorageCacheForTests();
  });

  it('returns default version 2 progress with Category 1 active and locks OFF by default', () => {
    const initial = loadProgress();
    expect(initial.version).toBe(2);
    expect(initial.sesionesCompletadas).toEqual([]);
    expect(initial.categoriasSrsActivas).toEqual(['cat-01-saludos']);
    expect(initial.modoProgresivoCandados).toBe(false);
    expect(initial.limiteNuevasDiarias).toBe(10);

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

  it('migrates legacy version 1 backups cleanly into version 2 without losing progress or personal cards', () => {
    const legacyV1 = {
      version: 1,
      sesionesCompletadas: ['m1-s1-d1', 'm1-s1-d2'],
      examenes: {
        'm1-s1-examen': {
          examId: 'm1-s1-examen',
          ultimoTotal: 90,
          ultimoOral: 88,
          mejorTotal: 90,
          mejorOral: 88,
          aprobado: true,
          intentos: 1,
          fechaUltimo: '2026-12-13',
        },
      },
      tarjetasSrs: [
        {
          id: 'mine-1',
          en: 'I figured it out!',
          es: '¡Ya lo resolví!',
          pron: 'Ái fíguerd it áut!',
          origen: 'personal',
          prioritaria: true,
          creadaEn: '2026-12-13',
          repeticiones: 2,
          intervaloDias: 3,
          facilidad: 2.5,
          proximaRevision: '2026-12-16',
        },
      ],
      borradoresOutput: { 'm1-s1-d1': 'Hello!' },
      ultimoIdAbierto: 'm1-s1-d3',
      preferenciasAudio: {
        voiceName: 'Microsoft Aria',
        shadowingPauseMs: 900,
        dialoguePauseMs: 2200,
      },
    };

    const migrated = importProgressJson(JSON.stringify(legacyV1));
    expect(migrated.version).toBe(2);
    expect(migrated.sesionesCompletadas).toEqual(['m1-s1-d1', 'm1-s1-d2']);
    expect(migrated.examenes['m1-s1-examen'].aprobado).toBe(true);
    expect(migrated.tarjetasPersonales).toHaveLength(1);
    expect(migrated.tarjetasPersonales[0].en).toBe('I figured it out!');
    expect(migrated.estadoTarjetasSrs['mine-1'].intervaloDias).toBe(3);
    expect(migrated.preferenciasAudio.voiceName).toBe('Microsoft Aria');
    expect(migrated.modoProgresivoCandados).toBe(false);
  });

  it('tracks both best score and latest score across multiple exam attempts', () => {
    let state = createDefaultProgress();
    state = recordExamAttempt(state, 'm1-s1-examen', 72, 65, false, '2026-12-13');
    expect(state.examenes['m1-s1-examen'].aprobado).toBe(false);
    expect(state.examenes['m1-s1-examen'].intentos).toBe(1);

    state = recordExamAttempt(state, 'm1-s1-examen', 92, 88, true, '2026-12-14');
    expect(state.examenes['m1-s1-examen'].aprobado).toBe(true);
    expect(state.examenes['m1-s1-examen'].mejorTotal).toBe(92);

    state = recordExamAttempt(state, 'm1-s1-examen', 84, 75, true, '2026-12-15');
    expect(state.examenes['m1-s1-examen'].ultimoTotal).toBe(84);
    expect(state.examenes['m1-s1-examen'].mejorTotal).toBe(92);
  });

  it('exports valid v2 JSON and rejects malformed or incompatible versions', () => {
    const state = {
      ...createDefaultProgress(),
      sesionesCompletadas: ['m1-s1-d1'],
    };
    const parsed = importProgressJson(exportProgressJson(state));
    expect(parsed.version).toBe(2);
    expect(parsed.sesionesCompletadas).toEqual(['m1-s1-d1']);

    expect(() => importProgressJson('{broken')).toThrow(/JSON/i);
    expect(() => importProgressJson(JSON.stringify({ version: 99 }))).toThrow(/versión|formato/i);
  });
});
