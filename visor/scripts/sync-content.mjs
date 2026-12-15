import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  parseExamMarkdown,
  parseRoadmapMarkdown,
  parseSessionMarkdown,
  parseSrsCategoryMarkdown,
} from './markdown-parser-core.mjs';

function walkMarkdownFiles(dirPath) {
  const results = [];
  if (!fs.existsSync(dirPath)) return results;
  for (const entry of fs.readdirSync(dirPath, { withFileTypes: true })) {
    const fullPath = path.join(dirPath, entry.name);
    if (entry.isDirectory()) {
      results.push(...walkMarkdownFiles(fullPath));
    } else if (entry.isFile() && entry.name.toLowerCase().endsWith('.md')) {
      results.push(fullPath);
    }
  }
  return results;
}

export function buildCurriculumFromDirectory(contentDir) {
  const resolvedRoot = path.resolve(contentDir);
  const roadmapPath = path.join(resolvedRoot, 'hoja-de-ruta.md');
  if (!fs.existsSync(roadmapPath)) {
    throw new Error(`Falta el archivo de hoja de ruta: ${roadmapPath}`);
  }

  const hojaDeRuta = parseRoadmapMarkdown(
    fs.readFileSync(roadmapPath, 'utf8'),
    path.relative(path.dirname(resolvedRoot), roadmapPath).replace(/\\/g, '/')
  );

  const monthDirs = fs
    .readdirSync(resolvedRoot, { withFileTypes: true })
    .filter((entry) => entry.isDirectory() && /^mes-\d+$/i.test(entry.name))
    .map((entry) => path.join(resolvedRoot, entry.name));

  const sesiones = [];
  const examenes = [];
  const categoriasSrs = [];
  const sessionIds = new Set();
  const examIds = new Set();
  const categoryIds = new Set();

  for (const monthDir of monthDirs) {
    const files = walkMarkdownFiles(monthDir).sort();
    for (const file of files) {
      const baseName = path.basename(file).toLowerCase();
      const parentDirName = path.basename(path.dirname(file)).toLowerCase();
      const relPath = path.relative(path.dirname(resolvedRoot), file).replace(/\\/g, '/');
      const raw = fs.readFileSync(file, 'utf8');

      if (parentDirName === 'srs-categorias' && baseName.endsWith('.md')) {
        const category = parseSrsCategoryMarkdown(raw, relPath);
        if (categoryIds.has(category.id)) {
          throw new Error(`ID de categoría SRS duplicado: ${category.id} (${relPath})`);
        }
        categoryIds.add(category.id);
        categoriasSrs.push(category);
      } else if (/^dia-\d+\.md$/.test(baseName)) {
        const session = parseSessionMarkdown(raw, relPath);
        if (sessionIds.has(session.id)) {
          throw new Error(`ID de sesión duplicado: ${session.id} (${relPath})`);
        }
        sessionIds.add(session.id);
        sesiones.push(session);
      } else if (/^examen-.*\.md$/.test(baseName)) {
        const exam = parseExamMarkdown(raw, relPath);
        if (examIds.has(exam.id)) {
          throw new Error(`ID de examen duplicado: ${exam.id} (${relPath})`);
        }
        examIds.add(exam.id);
        examenes.push(exam);
      }
    }
  }

  sesiones.sort((a, b) => a.mes - b.mes || a.semana - b.semana || a.dia - b.dia);
  examenes.sort(
    (a, b) =>
      a.mes - b.mes ||
      a.semana - b.semana ||
      (a.tipo === 'semanal' ? 0 : 1) - (b.tipo === 'semanal' ? 0 : 1)
  );
  categoriasSrs.sort((a, b) => a.orden - b.orden || a.id.localeCompare(b.id));

  // Cross-reference validation for SRS categories
  for (const cat of categoriasSrs) {
    if (cat.sugeridaTras !== 'inicio' && !sessionIds.has(cat.sugeridaTras)) {
      throw new Error(
        `[${cat.archivoFuente}] sugerida_tras "${cat.sugeridaTras}" no existe en las sesiones`
      );
    }
  }

  // Cross-reference validation: every exam item's repasarDia must exist in sesiones
  for (const exam of examenes) {
    const allRefs = [
      ...exam.parteA.map((q) => ({ qid: q.id, ref: q.repasarDia })),
      ...exam.parteB.map((q) => ({ qid: q.id, ref: q.repasarDia })),
      ...exam.parteC.map((q) => ({ qid: q.id, ref: q.repasarDia })),
    ];
    for (const { qid, ref } of allRefs) {
      if (!sessionIds.has(ref)) {
        throw new Error(
          `[${exam.archivoFuente}] ${qid} referencia REPASAR_DIA "${ref}" que no existe en las sesiones`
        );
      }
    }
  }

  return {
    generadoEn: new Date().toISOString(),
    hojaDeRuta,
    sesiones,
    examenes,
    categoriasSrs,
  };
}

function runCli() {
  const __dirname = path.dirname(fileURLToPath(import.meta.url));
  const contentDir = path.resolve(__dirname, '..', '..', 'contenido');
  const outFile = path.resolve(__dirname, '..', 'src', 'generated', 'curriculum.json');

  const data = buildCurriculumFromDirectory(contentDir);
  fs.mkdirSync(path.dirname(outFile), { recursive: true });
  fs.writeFileSync(outFile, JSON.stringify(data, null, 2), 'utf8');

  const totalSrsCards = data.categoriasSrs.reduce((acc, c) => acc + c.tarjetas.length, 0);
  console.log(
    `Contenido sincronizado: ${data.hojaDeRuta.length} semanas en hoja de ruta, ${data.sesiones.length} sesiones, ${data.examenes.length} exámenes, ${data.categoriasSrs.length} categorías SRS (${totalSrsCards} tarjetas).`
  );
}

const isDirectExecution =
  process.argv[1] &&
  path.resolve(process.argv[1]) === path.resolve(fileURLToPath(import.meta.url));

if (isDirectExecution) {
  runCli();
}
