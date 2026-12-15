import { parse as parseYaml } from 'yaml';

function normalizeNewlines(raw) {
  return raw.replace(/\r\n/g, '\n').replace(/\r/g, '\n');
}

function splitFrontmatter(markdown, filePath) {
  const normalized = normalizeNewlines(markdown).trimStart();
  const match = normalized.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
  if (!match) {
    throw new Error(`[${filePath}] Falta la cabecera YAML delimitada por ---`);
  }
  const frontmatter = parseYaml(match[1]);
  if (!frontmatter || typeof frontmatter !== 'object') {
    throw new Error(`[${filePath}] Cabecera YAML inválida`);
  }
  return { frontmatter, body: match[2] };
}

function splitByHeading(text, levelPrefix) {
  const lines = text.split('\n');
  const sections = new Map();
  let currentKey = null;
  let buffer = [];

  for (const line of lines) {
    if (line.startsWith(levelPrefix) && !line.startsWith(levelPrefix + '#')) {
      if (currentKey !== null) {
        sections.set(currentKey, buffer.join('\n').trim());
      }
      currentKey = line.slice(levelPrefix.length).trim();
      buffer = [];
    } else if (currentKey !== null) {
      buffer.push(line);
    }
  }
  if (currentKey !== null) {
    sections.set(currentKey, buffer.join('\n').trim());
  }
  return sections;
}

function findSection(sections, matcher, label, filePath) {
  for (const [heading, content] of sections.entries()) {
    if (matcher.test(heading)) {
      return content;
    }
  }
  throw new Error(`[${filePath}] Falta la sección obligatoria: ${label}`);
}

function extractLeadingBlockquote(sectionText) {
  const lines = sectionText.split('\n');
  const quoteLines = [];
  const restLines = [];
  let inLead = true;

  for (const line of lines) {
    if (inLead && line.trim() === '') {
      continue;
    }
    if (inLead && line.trim().startsWith('>')) {
      quoteLines.push(line.trim().replace(/^>\s?/, ''));
    } else {
      inLead = false;
      restLines.push(line);
    }
  }

  return {
    quote: quoteLines.join(' ').trim(),
    rest: restLines.join('\n').trim(),
  };
}

function parseFieldLine(line) {
  const match = line.match(/^\s*-\s+\*\*([A-Z0-9_]+):\*\*\s*(.*)$/);
  if (!match) return null;
  return { key: match[1], value: match[2].trim() };
}

function parseGroupedBulletItems(text, primaryKeys, filePath, contextLabel) {
  const items = [];
  let current = null;

  for (const rawLine of text.split('\n')) {
    const line = rawLine.trimEnd();
    if (!line.trim()) continue;
    const field = parseFieldLine(line);
    if (!field) continue;

    const isTopLevel = !rawLine.startsWith('  ') && primaryKeys.includes(field.key);
    if (isTopLevel) {
      if (current) items.push(current);
      current = { _primaryKey: field.key, [field.key]: field.value };
    } else if (current) {
      current[field.key] = field.value;
    } else {
      throw new Error(`[${filePath}] Línea inesperada en ${contextLabel}: "${line}"`);
    }
  }
  if (current) items.push(current);
  return items;
}

function requireNonEmpty(value, fieldName, filePath) {
  if (typeof value !== 'string' || !value.trim()) {
    throw new Error(`[${filePath}] Falta el campo obligatorio ${fieldName}`);
  }
  return value.trim();
}

function requireNumber(value, fieldName, filePath) {
  const num = Number(value);
  if (!Number.isFinite(num)) {
    throw new Error(`[${filePath}] El campo ${fieldName} debe ser numérico`);
  }
  return num;
}

export function parseSessionMarkdown(markdown, filePath) {
  const { frontmatter, body } = splitFrontmatter(markdown, filePath);

  const id = requireNonEmpty(frontmatter.id, 'id', filePath);
  const mes = requireNumber(frontmatter.mes, 'mes', filePath);
  const semana = requireNumber(frontmatter.semana, 'semana', filePath);
  const dia = requireNumber(frontmatter.dia, 'dia', filePath);
  const titulo = requireNonEmpty(frontmatter.titulo, 'titulo', filePath);
  const objetivo = requireNonEmpty(frontmatter.objetivo, 'objetivo', filePath);
  const situacion = requireNonEmpty(frontmatter.situacion, 'situacion', filePath);
  const duracionMin = requireNumber(frontmatter.duracion_min ?? 60, 'duracion_min', filePath);
  const repasoDe =
    frontmatter.repaso_de === null || frontmatter.repaso_de === undefined || frontmatter.repaso_de === ''
      ? null
      : String(frontmatter.repaso_de).trim();
  const outputNivel = frontmatter.output_nivel || 'frases';
  if (!['frases', 'mini-resumen', 'monologo'].includes(outputNivel)) {
    throw new Error(`[${filePath}] output_nivel inválido: ${outputNivel}`);
  }

  const h2 = splitByHeading(body, '## ');

  // 1. Calentamiento
  const sec1 = findSection(h2, /^1\./, '## 1. Calentamiento', filePath);
  const rawWarmup = parseGroupedBulletItems(sec1, ['EN'], filePath, 'Calentamiento');
  if (rawWarmup.length === 0) {
    throw new Error(`[${filePath}] Calentamiento debe tener al menos 1 frase`);
  }
  const calentamiento = rawWarmup.map((item, idx) => ({
    id: `${id}-w${idx + 1}`,
    en: requireNonEmpty(item.EN, `Calentamiento #${idx + 1} EN`, filePath),
    es: requireNonEmpty(item.ES, `Calentamiento #${idx + 1} ES`, filePath),
    pron: requireNonEmpty(item.PRON, `Calentamiento #${idx + 1} PRON`, filePath),
  }));

  // 2. Input comprensible y Chunks
  const sec2 = findSection(h2, /^2\./, '## 2. Input comprensible y Chunks', filePath);
  const { quote: enfoqueInput, rest: sec2Rest } = extractLeadingBlockquote(sec2);
  const rawChunks = parseGroupedBulletItems(sec2Rest, ['EN'], filePath, 'Chunks');
  if (rawChunks.length === 0) {
    throw new Error(`[${filePath}] Chunks debe tener al menos 1 bloque léxico`);
  }
  const chunks = rawChunks.map((item, idx) => ({
    id: `${id}-c${idx + 1}`,
    en: requireNonEmpty(item.EN, `Chunk #${idx + 1} EN`, filePath),
    es: requireNonEmpty(item.ES, `Chunk #${idx + 1} ES`, filePath),
    pron: requireNonEmpty(item.PRON, `Chunk #${idx + 1} PRON`, filePath),
    ...(item.LINKING ? { linking: item.LINKING.trim() } : {}),
    ...(item.NOTA ? { nota: item.NOTA.trim() } : {}),
  }));

  // 3. Guion + Variaciones
  const sec3 = findSection(h2, /^3\./, '## 3. Guion de práctica', filePath);
  const [dialoguePart, variationsPart = ''] = sec3.split(/\n###\s+Variaciones[^\n]*\n?/i);
  const { quote: contextoGuion, rest: dialogueRest } = extractLeadingBlockquote(dialoguePart);
  const rawTurns = parseGroupedBulletItems(dialogueRest, ['A', 'B'], filePath, 'Guion');
  if (rawTurns.length < 2) {
    throw new Error(`[${filePath}] El guion debe tener al menos 2 turnos (A y B)`);
  }
  const guion = rawTurns.map((item, idx) => {
    const rol = item._primaryKey;
    const rawEn = requireNonEmpty(item[rol], `Guion turno #${idx + 1} ${rol}`, filePath);
    const hasShadowing = /`?\[SHADOWING\]`?/i.test(rawEn);
    const en = rawEn.replace(/\s*`?\[SHADOWING\]`?\s*/gi, '').trim();
    return {
      numero: idx + 1,
      rol,
      en,
      es: requireNonEmpty(item.ES, `Guion turno #${idx + 1} ES`, filePath),
      pron: requireNonEmpty(item.PRON, `Guion turno #${idx + 1} PRON`, filePath),
      ...(item.LINKING ? { linking: item.LINKING.trim() } : {}),
      shadowing: hasShadowing,
    };
  });

  if (!guion.some((t) => t.shadowing)) {
    throw new Error(
      `[${filePath}] El guion debe marcar al menos una línea con [SHADOWING] para el modo bucle`
    );
  }

  const hasAnyLinking =
    chunks.some((c) => Boolean(c.linking)) || guion.some((t) => Boolean(t.linking));
  if (!hasAnyLinking) {
    throw new Error(
      `[${filePath}] La sesión debe incluir al menos una nota LINKING en chunks o guion`
    );
  }

  const rawVariations = parseGroupedBulletItems(variationsPart, ['EN'], filePath, 'Variaciones');
  if (rawVariations.length === 0) {
    throw new Error(`[${filePath}] El guion debe incluir al menos 1 variación rápida`);
  }
  const variaciones = rawVariations.map((item, idx) => ({
    en: requireNonEmpty(item.EN, `Variación #${idx + 1} EN`, filePath),
    es: requireNonEmpty(item.ES, `Variación #${idx + 1} ES`, filePath),
    pron: requireNonEmpty(item.PRON, `Variación #${idx + 1} PRON`, filePath),
  }));

  // 4. Output activo y Piensa en inglés
  const sec4 = findSection(h2, /^4\./, '## 4. Output activo', filePath);
  const { quote: outputConsigna, rest: sec4Rest } = extractLeadingBlockquote(sec4);
  const h3Sec4 = splitByHeading(sec4Rest, '### ');

  const templatesText = findSection(h3Sec4, /Plantillas/i, '### Plantillas de producción', filePath);
  const rawTemplates = parseGroupedBulletItems(
    templatesText,
    ['PLANTILLA'],
    filePath,
    'Plantillas de producción'
  );
  if (rawTemplates.length === 0) {
    throw new Error(`[${filePath}] Debe incluir al menos 1 plantilla en Output activo`);
  }
  const outputPlantillas = rawTemplates.map((item, idx) => ({
    plantilla: requireNonEmpty(item.PLANTILLA, `Plantilla #${idx + 1} PLANTILLA`, filePath),
    pistaEs: requireNonEmpty(item.PISTA, `Plantilla #${idx + 1} PISTA`, filePath),
    ejemploEn: requireNonEmpty(item.EJEMPLO, `Plantilla #${idx + 1} EJEMPLO`, filePath),
  }));

  const thinkText = findSection(h3Sec4, /Piensa en ingl[eé]s/i, '### Piensa en inglés hoy', filePath);
  const piensaEnIngles = thinkText
    .split('\n')
    .map((l) => l.trim())
    .filter((l) => l.startsWith('- '))
    .map((l) => l.slice(2).trim())
    .filter(Boolean);
  if (piensaEnIngles.length === 0) {
    throw new Error(`[${filePath}] Debe incluir al menos 1 reto en Piensa en inglés hoy`);
  }

  return {
    id,
    mes,
    semana,
    dia,
    titulo,
    objetivo,
    situacion,
    duracionMin,
    repasoDe,
    archivoFuente: filePath,
    calentamiento,
    enfoqueInput: enfoqueInput || 'Escucha el guion primero para captar la idea general por contexto.',
    chunks,
    contextoGuion: contextoGuion || situacion,
    guion,
    variaciones,
    outputConsigna:
      outputConsigna || 'Produce tus propias frases en voz alta sin usar traductor en tiempo real.',
    outputNivel,
    outputPlantillas,
    piensaEnIngles,
  };
}

function parsePipeList(raw) {
  return raw
    .split('|')
    .map((part) => part.trim())
    .filter(Boolean);
}

function parseOptions(optionValues, itemId, filePath) {
  if (optionValues.length < 2) {
    throw new Error(`[${filePath}] ${itemId} debe tener al menos 2 opciones`);
  }
  let correctIndex = -1;
  const cleaned = optionValues.map((raw, idx) => {
    const isCorrect = /`?\[\*\]`?\s*$/.test(raw);
    if (isCorrect) {
      if (correctIndex !== -1) {
        throw new Error(`[${filePath}] ${itemId} tiene más de una opción correcta marcada con [*]`);
      }
      correctIndex = idx;
    }
    return raw.replace(/\s*`?\[\*\]`?\s*$/, '').trim();
  });

  if (correctIndex === -1) {
    throw new Error(`[${filePath}] ${itemId} debe marcar exactamente una opción correcta con [*]`);
  }
  return { opciones: cleaned, correcta: correctIndex };
}

function parseKeyMultiMap(blockText) {
  const fields = new Map();
  for (const rawLine of blockText.split('\n')) {
    const parsed = parseFieldLine(rawLine.trim());
    if (!parsed) continue;
    const list = fields.get(parsed.key) ?? [];
    list.push(parsed.value);
    fields.set(parsed.key, list);
  }
  return fields;
}

export function parseExamMarkdown(markdown, filePath) {
  const { frontmatter, body } = splitFrontmatter(markdown, filePath);

  const id = requireNonEmpty(frontmatter.id, 'id', filePath);
  const tipo = requireNonEmpty(frontmatter.tipo, 'tipo', filePath);
  if (tipo !== 'semanal' && tipo !== 'etapa') {
    throw new Error(`[${filePath}] tipo de examen inválido: ${tipo}`);
  }
  const mes = requireNumber(frontmatter.mes, 'mes', filePath);
  const semana = requireNumber(frontmatter.semana, 'semana', filePath);
  const titulo = requireNonEmpty(frontmatter.titulo, 'titulo', filePath);
  const descripcion = requireNonEmpty(frontmatter.descripcion, 'descripcion', filePath);
  const minTotal = requireNumber(frontmatter.min_total ?? 80, 'min_total', filePath);
  const minOral = requireNumber(frontmatter.min_oral ?? 70, 'min_oral', filePath);
  const pesoAuditiva = requireNumber(frontmatter.peso_auditiva ?? 35, 'peso_auditiva', filePath);
  const pesoPractica = requireNumber(frontmatter.peso_practica ?? 35, 'peso_practica', filePath);
  const pesoOral = requireNumber(frontmatter.peso_oral ?? 30, 'peso_oral', filePath);

  if (pesoAuditiva + pesoPractica + pesoOral !== 100) {
    throw new Error(
      `[${filePath}] Los pesos del examen deben sumar 100 (actual: ${pesoAuditiva + pesoPractica + pesoOral})`
    );
  }

  const h2 = splitByHeading(body, '## ');

  // Parte A
  const secA = findSection(h2, /^Parte A/i, '## Parte A', filePath);
  const itemsA = splitByHeading(secA, '### ');
  const parteA = [];
  for (const [qId, qText] of itemsA.entries()) {
    const fields = parseKeyMultiMap(qText);
    const { opciones, correcta } = parseOptions(fields.get('OPCION') ?? [], qId, filePath);
    parteA.push({
      id: qId,
      audioEn: requireNonEmpty(fields.get('AUDIO')?.[0], `${qId} AUDIO`, filePath),
      pregunta: requireNonEmpty(fields.get('PREGUNTA')?.[0], `${qId} PREGUNTA`, filePath),
      opciones,
      correcta,
      explicacion: requireNonEmpty(fields.get('EXPLICACION')?.[0], `${qId} EXPLICACION`, filePath),
      repasarDia: requireNonEmpty(fields.get('REPASAR_DIA')?.[0], `${qId} REPASAR_DIA`, filePath),
    });
  }
  if (parteA.length === 0) {
    throw new Error(`[${filePath}] Parte A debe contener al menos 1 reactivo`);
  }

  // Parte B
  const secB = findSection(h2, /^Parte B/i, '## Parte B', filePath);
  const itemsB = splitByHeading(secB, '### ');
  const parteB = [];
  for (const [qId, qText] of itemsB.entries()) {
    const fields = parseKeyMultiMap(qText);
    const qTipo = requireNonEmpty(fields.get('TIPO')?.[0], `${qId} TIPO`, filePath);
    const situacion = requireNonEmpty(fields.get('SITUACION')?.[0], `${qId} SITUACION`, filePath);
    const explicacion = requireNonEmpty(
      fields.get('EXPLICACION')?.[0],
      `${qId} EXPLICACION`,
      filePath
    );
    const repasarDia = requireNonEmpty(
      fields.get('REPASAR_DIA')?.[0],
      `${qId} REPASAR_DIA`,
      filePath
    );

    if (qTipo === 'opcion_multiple') {
      const { opciones, correcta } = parseOptions(fields.get('OPCION') ?? [], qId, filePath);
      parteB.push({
        id: qId,
        tipo: 'opcion_multiple',
        situacion,
        opciones,
        correcta,
        explicacion,
        repasarDia,
      });
    } else if (qTipo === 'ordenar_bloques') {
      const ordenCorrecto = parsePipeList(
        requireNonEmpty(fields.get('ORDEN')?.[0], `${qId} ORDEN`, filePath)
      );
      const bloquesDesordenados = parsePipeList(
        requireNonEmpty(fields.get('DESORDEN')?.[0], `${qId} DESORDEN`, filePath)
      );
      const sortedA = [...ordenCorrecto].sort().join('\u0000');
      const sortedB = [...bloquesDesordenados].sort().join('\u0000');
      if (ordenCorrecto.length < 2 || sortedA !== sortedB) {
        throw new Error(
          `[${filePath}] ${qId} ORDEN y DESORDEN deben contener exactamente los mismos bloques`
        );
      }
      parteB.push({
        id: qId,
        tipo: 'ordenar_bloques',
        situacion,
        ordenCorrecto,
        bloquesDesordenados,
        explicacion,
        repasarDia,
      });
    } else {
      throw new Error(`[${filePath}] ${qId} TIPO inválido: ${qTipo}`);
    }
  }
  if (parteB.length === 0) {
    throw new Error(`[${filePath}] Parte B debe contener al menos 1 reactivo`);
  }

  // Parte C
  const secC = findSection(h2, /^Parte C/i, '## Parte C', filePath);
  const itemsC = splitByHeading(secC, '### ');
  const parteC = [];
  for (const [qId, qText] of itemsC.entries()) {
    const fields = parseKeyMultiMap(qText);
    const criterios = (fields.get('CRITERIO') ?? []).map((c) => c.trim()).filter(Boolean);
    if (criterios.length < 3) {
      throw new Error(`[${filePath}] ${qId} debe tener al menos 3 criterios de rúbrica`);
    }
    const interlocutor = fields.get('INTERLOCUTOR')?.[0]?.trim();
    parteC.push({
      id: qId,
      consignaEs: requireNonEmpty(fields.get('CONSIGNA')?.[0], `${qId} CONSIGNA`, filePath),
      ...(interlocutor ? { audioInterlocutorEn: interlocutor } : {}),
      modeloEn: requireNonEmpty(fields.get('MODELO_EN')?.[0], `${qId} MODELO_EN`, filePath),
      modeloPron: requireNonEmpty(fields.get('MODELO_PRON')?.[0], `${qId} MODELO_PRON`, filePath),
      criterios,
      repasarDia: requireNonEmpty(fields.get('REPASAR_DIA')?.[0], `${qId} REPASAR_DIA`, filePath),
    });
  }
  if (parteC.length === 0) {
    throw new Error(`[${filePath}] Parte C debe contener al menos 1 reto oral`);
  }

  return {
    id,
    tipo,
    mes,
    semana,
    titulo,
    descripcion,
    minTotal,
    minOral,
    pesos: {
      auditiva: pesoAuditiva,
      practica: pesoPractica,
      oral: pesoOral,
    },
    archivoFuente: filePath,
    parteA,
    parteB,
    parteC,
  };
}

export function parseRoadmapMarkdown(markdown, filePath) {
  const { body } = splitFrontmatter(markdown, filePath);
  const h3 = splitByHeading(body, '### ');
  const weeks = [];

  for (const [heading, text] of h3.entries()) {
    const weekMatch = heading.match(/Semana\s+(\d+)/i);
    if (!weekMatch) {
      throw new Error(`[${filePath}] Encabezado de semana inválido: "${heading}"`);
    }
    const semana = Number(weekMatch[1]);
    const fields = parseKeyMultiMap(text);
    const disponibleRaw = requireNonEmpty(
      fields.get('DISPONIBLE')?.[0],
      `Semana ${semana} DISPONIBLE`,
      filePath
    ).toLowerCase();

    weeks.push({
      semana,
      mes: requireNumber(fields.get('MES')?.[0], `Semana ${semana} MES`, filePath),
      etapa: requireNonEmpty(fields.get('ETAPA')?.[0], `Semana ${semana} ETAPA`, filePath),
      nivel: requireNonEmpty(fields.get('NIVEL')?.[0], `Semana ${semana} NIVEL`, filePath),
      titulo: requireNonEmpty(fields.get('TITULO')?.[0], `Semana ${semana} TITULO`, filePath),
      objetivo: requireNonEmpty(
        fields.get('OBJETIVO')?.[0],
        `Semana ${semana} OBJETIVO`,
        filePath
      ),
      temas: parsePipeList(
        requireNonEmpty(fields.get('TEMAS')?.[0], `Semana ${semana} TEMAS`, filePath)
      ),
      outputProgresivo: requireNonEmpty(
        fields.get('OUTPUT')?.[0],
        `Semana ${semana} OUTPUT`,
        filePath
      ),
      disponible: disponibleRaw === 'si' || disponibleRaw === 'sí' || disponibleRaw === 'true',
    });
  }

  weeks.sort((a, b) => a.semana - b.semana);
  return weeks;
}

export function parseSrsCategoryMarkdown(markdown, filePath) {
  const { frontmatter, body } = splitFrontmatter(markdown, filePath);

  const id = requireNonEmpty(frontmatter.id, 'id', filePath);
  const orden = requireNumber(frontmatter.orden, 'orden', filePath);
  const mes = requireNumber(frontmatter.mes, 'mes', filePath);
  const titulo = requireNonEmpty(frontmatter.titulo, 'titulo', filePath);
  const descripcion = requireNonEmpty(frontmatter.descripcion, 'descripcion', filePath);
  const sugeridaTras = requireNonEmpty(frontmatter.sugerida_tras, 'sugerida_tras', filePath);

  const h2 = splitByHeading(body, '## ');
  const cardsSection = findSection(h2, /Tarjetas/i, '## Tarjetas SRS', filePath);
  const rawCards = parseGroupedBulletItems(cardsSection, ['EN'], filePath, 'Tarjetas SRS');
  if (rawCards.length === 0) {
    throw new Error(`[${filePath}] La categoría SRS debe tener al menos 1 tarjeta`);
  }

  const seenNormalized = new Set();
  const tarjetas = rawCards.map((item, idx) => {
    const en = requireNonEmpty(item.EN, `Tarjeta #${idx + 1} EN`, filePath);
    const norm = en.toLowerCase();
    if (seenNormalized.has(norm)) {
      throw new Error(`[${filePath}] Oración duplicada en categoría SRS: "${en}"`);
    }
    seenNormalized.add(norm);

    return {
      id: `${id}-${idx + 1}`,
      categoriaId: id,
      en,
      es: requireNonEmpty(item.ES, `Tarjeta #${idx + 1} ES`, filePath),
      pron: requireNonEmpty(item.PRON, `Tarjeta #${idx + 1} PRON`, filePath),
      ...(item.LINKING ? { linking: item.LINKING.trim() } : {}),
      ...(item.NOTA ? { nota: item.NOTA.trim() } : {}),
    };
  });

  return {
    id,
    orden,
    mes,
    titulo,
    descripcion,
    sugeridaTras,
    archivoFuente: filePath,
    tarjetas,
  };
}
