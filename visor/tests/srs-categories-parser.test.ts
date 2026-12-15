import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { parseSrsCategoryMarkdown } from '../src/lib/markdownParser';
import { buildCurriculumFromDirectory } from '../scripts/sync-content.mjs';

const VALID_CATEGORY_MD = `---
id: cat-01-saludos
orden: 1
mes: 1
titulo: Saludos y primer contacto
descripcion: Frases clave para saludar, presentarte y cerrar una charla con naturalidad.
sugerida_tras: inicio
---

## Tarjetas SRS
- **EN:** Hi, how's it going?
  - **ES:** Hola, ¿cómo te va?
  - **PRON:** Jái, jáuzit góuin?
  - **LINKING:** "how's it" se une como "jáuzit".
  - **NOTA:** Más natural que "How are you?" en charlas cotidianas.
- **EN:** Nice to meet you!
  - **ES:** ¡Mucho gusto!
  - **PRON:** Náis tu míchu!
  - **LINKING:** "meet you" suena como "míchu".
`;

describe('SRS category Markdown parser and compiler', () => {
  it('parses a valid SRS category Markdown file with linking and notes', () => {
    const category = parseSrsCategoryMarkdown(
      VALID_CATEGORY_MD,
      'contenido/mes-01/srs-categorias/cat-01-saludos.md'
    );

    expect(category.id).toBe('cat-01-saludos');
    expect(category.orden).toBe(1);
    expect(category.sugeridaTras).toBe('inicio');
    expect(category.tarjetas).toHaveLength(2);
    expect(category.tarjetas[0].id).toBe('cat-01-saludos-1');
    expect(category.tarjetas[0].categoriaId).toBe('cat-01-saludos');
    expect(category.tarjetas[0].linking).toContain('jáuzit');
  });

  it('rejects categories missing PRON or containing duplicate English sentences', () => {
    const missingPron = VALID_CATEGORY_MD.replace('  - **PRON:** Náis tu míchu!\n', '');
    expect(() => parseSrsCategoryMarkdown(missingPron, 'bad-pron.md')).toThrow(/PRON/i);

    const dupSentence =
      VALID_CATEGORY_MD +
      `\n- **EN:** nice to meet you!\n  - **ES:** Repetida\n  - **PRON:** Náis tu míchu!\n`;
    expect(() => parseSrsCategoryMarkdown(dupSentence, 'dup.md')).toThrow(/duplicada/i);
  });

  it('validates the template file and rejects categories pointing to a missing sugerida_tras session', () => {
    const tplPath = path.resolve(
      process.cwd(),
      '..',
      'contenido',
      'plantillas',
      'plantilla-srs-categoria.md'
    );
    const parsedTpl = parseSrsCategoryMarkdown(
      fs.readFileSync(tplPath, 'utf8'),
      'contenido/plantillas/plantilla-srs-categoria.md'
    );
    expect(parsedTpl.tarjetas).toHaveLength(2);

    const tmpRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'engles-srs-cat-'));
    try {
      const catDir = path.join(tmpRoot, 'mes-01', 'srs-categorias');
      fs.mkdirSync(catDir, { recursive: true });
      fs.copyFileSync(
        path.resolve(process.cwd(), '..', 'contenido', 'hoja-de-ruta.md'),
        path.join(tmpRoot, 'hoja-de-ruta.md')
      );
      const brokenCat = VALID_CATEGORY_MD.replace('sugerida_tras: inicio', 'sugerida_tras: m1-s9-d9');
      fs.writeFileSync(path.join(catDir, 'cat-01.md'), brokenCat, 'utf8');

      expect(() => buildCurriculumFromDirectory(tmpRoot)).toThrow(/m1-s9-d9/);
    } finally {
      fs.rmSync(tmpRoot, { recursive: true, force: true });
    }
  });
});
