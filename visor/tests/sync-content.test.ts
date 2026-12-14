import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { parseExamMarkdown, parseSessionMarkdown } from '../src/lib/markdownParser';
import { buildCurriculumFromDirectory } from '../scripts/sync-content.mjs';

describe('sync-content compiler and templates', () => {
  it('validates that the Month 2/3 authoring templates parse cleanly', () => {
    const templatesDir = path.resolve(process.cwd(), '..', 'contenido', 'plantillas');
    const sessionMd = fs.readFileSync(path.join(templatesDir, 'plantilla-sesion.md'), 'utf8');
    const examMd = fs.readFileSync(path.join(templatesDir, 'plantilla-examen.md'), 'utf8');

    const session = parseSessionMarkdown(sessionMd, 'contenido/plantillas/plantilla-sesion.md');
    const exam = parseExamMarkdown(examMd, 'contenido/plantillas/plantilla-examen.md');

    expect(session.id).toBe('m2-s5-d1');
    expect(exam.id).toBe('m2-s5-examen');
  });

  it('compiles a content directory and rejects exams referencing a missing repasarDia', () => {
    const tmpRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'engles-sync-'));
    try {
      const weekDir = path.join(tmpRoot, 'mes-01', 'semana-01');
      fs.mkdirSync(weekDir, { recursive: true });

      const templatesDir = path.resolve(process.cwd(), '..', 'contenido', 'plantillas');
      const roadmapSrc = path.resolve(process.cwd(), '..', 'contenido', 'hoja-de-ruta.md');
      fs.copyFileSync(roadmapSrc, path.join(tmpRoot, 'hoja-de-ruta.md'));

      const sessionMd = fs
        .readFileSync(path.join(templatesDir, 'plantilla-sesion.md'), 'utf8')
        .replace('id: m2-s5-d1', 'id: m1-s1-d1')
        .replace('mes: 2', 'mes: 1')
        .replace('semana: 5', 'semana: 1')
        .replace('repaso_de: m1-s4-d5', 'repaso_de: null');
      fs.writeFileSync(path.join(weekDir, 'dia-01.md'), sessionMd, 'utf8');

      const examMd = fs
        .readFileSync(path.join(templatesDir, 'plantilla-examen.md'), 'utf8')
        .replace(/m2-s5-d1/g, 'm1-s1-d1')
        .replace(/m2-s5-d2/g, 'm1-s1-d1')
        .replace('id: m2-s5-examen', 'id: m1-s1-examen')
        .replace('mes: 2', 'mes: 1')
        .replace('semana: 5', 'semana: 1');
      fs.writeFileSync(path.join(weekDir, 'examen-semanal.md'), examMd, 'utf8');

      const built = buildCurriculumFromDirectory(tmpRoot);
      expect(built.hojaDeRuta).toHaveLength(12);
      expect(built.sesiones).toHaveLength(1);
      expect(built.examenes).toHaveLength(1);

      const brokenExam = examMd.replace('REPASAR_DIA:** m1-s1-d1', 'REPASAR_DIA:** m1-s9-d9');
      fs.writeFileSync(path.join(weekDir, 'examen-semanal.md'), brokenExam, 'utf8');
      expect(() => buildCurriculumFromDirectory(tmpRoot)).toThrow(/m1-s9-d9/);
    } finally {
      fs.rmSync(tmpRoot, { recursive: true, force: true });
    }
  });
});
