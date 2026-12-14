import { describe, expect, it } from 'vitest';
import {
  parseExamMarkdown,
  parseRoadmapMarkdown,
  parseSessionMarkdown,
} from '../src/lib/markdownParser';

const VALID_SESSION_MD = `---
id: m1-s1-d1
mes: 1
semana: 1
dia: 1
titulo: Saludar y presentarte con naturalidad
objetivo: Saludar, decir tu nombre y de dónde eres sin quedarte en blanco.
situacion: Primer encuentro casual con alguien nuevo.
duracion_min: 60
repaso_de: null
output_nivel: frases
---

## 1. Calentamiento (10 min)
- **EN:** Hi, nice to meet you!
  - **ES:** ¡Hola, mucho gusto!
  - **PRON:** Jái, náis tu mít yu!

## 2. Input comprensible y Chunks (15 min)
> Escucha el diálogo primero para captar el saludo y los nombres por contexto.

- **EN:** Nice to meet you.
  - **ES:** Mucho gusto.
  - **PRON:** Náis tu mít yu.
  - **LINKING:** "meet you" suena como "míchu".
  - **NOTA:** Úsalo al conocer a alguien por primera vez.

## 3. Guion de práctica en voz alta (20 min)
> Conoces a Alex en una reunión informal.

- **A:** Hi! I'm Alex. What's your name? \`[SHADOWING]\`
  - **ES:** ¡Hola! Soy Alex. ¿Cómo te llamas?
  - **PRON:** Jái! Áim Álex. Wáts yor néim?
  - **LINKING:** "What's your" se une como "wáts-yor".
- **B:** Hi, Alex! I'm Carlos. Nice to meet you. \`[SHADOWING]\`
  - **ES:** ¡Hola, Alex! Soy Carlos. Mucho gusto.
  - **PRON:** Jái, Álex! Áim Kárlos. Náis tu mít yu.
  - **LINKING:** "meet you" se une como "míchu".

### Variaciones rápidas
- **EN:** Hi, I'm Maria. I'm from Mexico.
  - **ES:** Hola, soy María. Soy de México.
  - **PRON:** Jái, áim María. Áim from Méksikou.

## 4. Output activo y Piensa en inglés (15 min)
> Sin traductor, completa estas frases con tus datos reales y dilas en voz alta.

### Plantillas de producción
- **PLANTILLA:** Hi! I'm ___. I'm from ___.
  - **PISTA:** Di tu nombre y tu país.
  - **EJEMPLO:** Hi! I'm Diego. I'm from Colombia.

### Piensa en inglés hoy
- Al saludar a alguien hoy, piensa en inglés: "Hi, how's it going?"
- Piensa cómo decir tu nombre y ciudad en una sola frase.
`;

const VALID_EXAM_MD = `---
id: m1-s1-examen
tipo: semanal
mes: 1
semana: 1
titulo: Examen Semana 1 · Primer contacto
descripcion: Comprueba que puedes entender y responder en un primer encuentro real.
min_total: 80
min_oral: 70
peso_auditiva: 35
peso_practica: 35
peso_oral: 30
---

## Parte A: Comprensión auditiva (35%)

### A1
- **AUDIO:** Could you repeat that slower, please?
- **PREGUNTA:** ¿Qué está pidiendo la persona?
- **OPCION:** Que repitas más despacio \`[*]\`
- **OPCION:** Que le digas la hora
- **OPCION:** Que deletrees tu correo
- **EXPLICACION:** "Repeat that slower" pide repetir más despacio.
- **REPASAR_DIA:** m1-s1-d2

## Parte B: Producción práctica y situaciones (35%)

### B1
- **TIPO:** opcion_multiple
- **SITUACION:** No entendiste algo y quieres pedir que lo repitan con cortesía.
- **OPCION:** Sorry, could you say that again? \`[*]\`
- **OPCION:** Repeat me fast.
- **OPCION:** What price are you?
- **EXPLICACION:** "Could you say that again?" es natural y cortés.
- **REPASAR_DIA:** m1-s1-d2

### B2
- **TIPO:** ordenar_bloques
- **SITUACION:** Quieres preguntar cuánto cuesta algo.
- **ORDEN:** How much | is | this?
- **DESORDEN:** this? | How much | is
- **EXPLICACION:** La estructura natural es "How much is this?".
- **REPASAR_DIA:** m1-s1-d4

## Parte C: Reto oral guiado (30%)

### C1
- **CONSIGNA:** Saluda, di tu nombre y de dónde eres.
- **INTERLOCUTOR:** Hi! I'm Sam. Nice to meet you.
- **MODELO_EN:** Hi Sam! Nice to meet you too. I'm Carlos, from Peru.
- **MODELO_PRON:** Jái Sam! Náis tu míchu tu. Áim Kárlos, from Perú.
- **CRITERIO:** Respondí sin leer el texto en inglés
- **CRITERIO:** Incluí saludo, nombre y país
- **CRITERIO:** Mi grabación se entiende claramente
- **CRITERIO:** Usé un ritmo natural con al menos un chunk
- **REPASAR_DIA:** m1-s1-d1
`;

const VALID_ROADMAP_MD = `---
titulo: Ruta de 12 semanas
---

### Semana 1
- **MES:** 1
- **ETAPA:** Etapa 1 · Mes 1
- **NIVEL:** A1 práctico
- **TITULO:** Primer contacto y supervivencia básica
- **OBJETIVO:** Soltar la lengua para saludar, presentarte y pedir ayuda si no entiendes.
- **TEMAS:** Presentarte | Frases de rescate | Datos personales | Números y precios
- **OUTPUT:** 3–4 frases guiadas en voz alta sobre ti
- **DISPONIBLE:** si

### Semana 5
- **MES:** 2
- **ETAPA:** Etapa 2 · Mes 2
- **NIVEL:** A1+ / A2
- **TITULO:** Contar tu día en pasado
- **OBJETIVO:** Hablar de lo que hiciste ayer y la semana pasada.
- **TEMAS:** Pasado cotidiano | Fines de semana | Clips cortos graduados
- **OUTPUT:** Párrafo corto diario sin traductor
- **DISPONIBLE:** no
`;

describe('markdownParser', () => {
  it('parses a complete daily session with chunks, linking, shadowing, and output prompts', () => {
    const session = parseSessionMarkdown(VALID_SESSION_MD, 'contenido/mes-01/semana-01/dia-01.md');

    expect(session.id).toBe('m1-s1-d1');
    expect(session.semana).toBe(1);
    expect(session.dia).toBe(1);
    expect(session.duracionMin).toBe(60);
    expect(session.repasoDe).toBeNull();
    expect(session.calentamiento).toHaveLength(1);
    expect(session.chunks).toHaveLength(1);
    expect(session.chunks[0].linking).toContain('míchu');
    expect(session.guion).toHaveLength(2);
    expect(session.guion[0].rol).toBe('A');
    expect(session.guion[0].shadowing).toBe(true);
    expect(session.guion[1].rol).toBe('B');
    expect(session.variaciones).toHaveLength(1);
    expect(session.outputPlantillas).toHaveLength(1);
    expect(session.piensaEnIngles).toHaveLength(2);
  });

  it('throws a clear validation error when a session is missing pronunciation or shadowing lines', () => {
    const brokenMd = VALID_SESSION_MD.replace(/`\[SHADOWING\]`/g, '');
    expect(() => parseSessionMarkdown(brokenMd, 'dia-roto.md')).toThrow(/shadowing/i);

    const missingPron = VALID_SESSION_MD.replace('  - **PRON:** Náis tu mít yu.\n', '');
    expect(() => parseSessionMarkdown(missingPron, 'dia-sin-pron.md')).toThrow(/PRON/i);
  });

  it('parses a weekly exam with Parts A, B (both question types), and C', () => {
    const exam = parseExamMarkdown(VALID_EXAM_MD, 'contenido/mes-01/semana-01/examen-semanal.md');

    expect(exam.id).toBe('m1-s1-examen');
    expect(exam.pesos).toEqual({ auditiva: 35, practica: 35, oral: 30 });
    expect(exam.parteA).toHaveLength(1);
    expect(exam.parteA[0].correcta).toBe(0);
    expect(exam.parteB).toHaveLength(2);
    expect(exam.parteB[0].tipo).toBe('opcion_multiple');
    expect(exam.parteB[1].tipo).toBe('ordenar_bloques');
    expect(exam.parteB[1].ordenCorrecto).toEqual(['How much', 'is', 'this?']);
    expect(exam.parteC).toHaveLength(1);
    expect(exam.parteC[0].criterios).toHaveLength(4);
    expect(exam.parteC[0].audioInterlocutorEn).toBe("Hi! I'm Sam. Nice to meet you.");
  });

  it('rejects exams whose weights do not sum to 100 or lack a marked correct option', () => {
    const badWeights = VALID_EXAM_MD.replace('peso_oral: 30', 'peso_oral: 20');
    expect(() => parseExamMarkdown(badWeights, 'bad-weights.md')).toThrow(/100/);

    const noAnswer = VALID_EXAM_MD.replace("Que repitas más despacio `[*]`", 'Que repitas más despacio');
    expect(() => parseExamMarkdown(noAnswer, 'no-answer.md')).toThrow(/correcta/i);
  });

  it('parses the 12-week roadmap metadata file', () => {
    const weeks = parseRoadmapMarkdown(VALID_ROADMAP_MD, 'contenido/hoja-de-ruta.md');

    expect(weeks).toHaveLength(2);
    expect(weeks[0].semana).toBe(1);
    expect(weeks[0].disponible).toBe(true);
    expect(weeks[0].temas).toHaveLength(4);
    expect(weeks[1].semana).toBe(5);
    expect(weeks[1].disponible).toBe(false);
  });
});
