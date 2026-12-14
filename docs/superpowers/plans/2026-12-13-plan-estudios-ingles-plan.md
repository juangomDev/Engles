# Plan de Construcción Paso a Paso: Sistema Personal de Estudio de Inglés Comunicativo

**Fecha:** 2026-12-13  
**Diseño de referencia:** [2026-12-13-plan-estudios-ingles-design.md](file:///c:/Users/Windows%2011/Documents/pro-n/Engles/docs/superpowers/specs/2026-12-13-plan-estudios-ingles-design.md)  
**Alcance v1:** Hoja de ruta completa de 12 semanas + **Mes 1 completo (Semanas 1–4: 20 sesiones diarias de 1 h en formato 10/15/20/15 + 4 exámenes semanales + 1 examen de Etapa 1)** + visor web local con **SRS integrado (tipo Anki + exportación `.tsv`)**, **Sentence Mining personal**, audio normal/lento, **modo *shadowing* en bucle (15–30 s)**, *linking sounds*, grabación y exámenes autocalificables + plantillas para Mes 2 y Mes 3 + lanzador `iniciar-estudio.bat`.  
**Stack aprobado:** Markdown (`.md`) + Node.js v22 + Vite + React + TypeScript + Web Speech API + MediaRecorder + `localStorage`/JSON + Vitest.

---

## Arquitectura general del sistema

```mermaid
flowchart LR
    MD["Archivos Markdown (.md)<br/>plan-de-estudios/ + contenido/mes-01/"] -->|"npm run sync-content<br/>(valida y compila)"| JSON["curriculum.json<br/>(índice estructurado)"]
    JSON --> VISOR["Visor Web Local<br/>(Vite + React + TS)"]
    VISOR --> SRS["Motor SRS + Sentence Mining<br/>(Repaso diario + Export Anki .tsv)"]
    VISOR --> TTS["Web Speech API<br/>(Normal, Lento y Shadowing bucle)"]
    VISOR --> MIC["MediaRecorder<br/>(Grabación en sesión)"]
    VISOR --> LS["localStorage + JSON<br/>(Progreso, SRS y Exámenes)"]
    BAT["iniciar-estudio.bat"] -->|"Node.js localhost"| VISOR
```

---

## Fase 0: Estructura del proyecto y configuración base

**Objetivo:** dejar lista la estructura de carpetas, el proyecto `visor/` con Vite + React + TypeScript + Vitest, el servidor local sin dependencias externas y el lanzador en un clic para Windows.

### Pasos
1. Crear la estructura de carpetas en `c:\Users\Windows 11\Documents\pro-n\Engles`:
   - `plan-de-estudios/`
   - `contenido/mes-01/semana-01` .. `semana-04`
   - `contenido/plantillas/`
   - `visor/` (`src/`, `scripts/`, `tests/`)
2. Configurar `visor/package.json`, `visor/tsconfig.json`, `visor/vite.config.ts` y `visor/vitest.config.ts`:
   - Dependencias mínimas: `react`, `react-dom`, `yaml` y devDependencies (`vite`, `@vitejs/plugin-react`, `typescript`, `vitest`, `jsdom`, `@testing-library/react`, `@testing-library/jest-dom`).
   - Scripts npm: `sync-content`, `test`, `build` (`sync-content` + `tsc --noEmit` + `vite build`) y `serve`.
3. Crear `visor/scripts/serve-local.mjs` usando solo módulos nativos de Node 22 (`node:http`, `node:fs`, `node:path`) para servir `visor/dist/` en `http://localhost:4173` (con fallback a puerto libre).
4. Crear `iniciar-estudio.bat` en la raíz: verifica/compila `visor/dist/` si falta, arranca el servidor local y abre `http://localhost:4173` (priorizando Microsoft Edge en Windows 11 si está disponible para mejores voces *Natural* en inglés, con fallback al navegador por defecto).

**Verificación de Fase 0:** `npm install`, `npm run build` y `npm run test` ejecutan sin errores.

---

## Fase 1: Contrato Markdown, validador y compilador de contenido (TDD)

**Objetivo:** establecer el formato Markdown legible e imprimible como fuente única de verdad y construir su parser/validador guiado por pruebas antes de redactar el Mes 1.

### Pasos
1. Definir los tipos TypeScript en `visor/src/types/curriculum.ts`:
   - `RoadmapWeek` (Semanas 1–12 con etapa, nivel, tema, objetivos y estado `disponible` | `planificada`).
   - `DailySession` (metadatos + 4 bloques **10 / 15 / 20 / 15 min**):
     - Bloque 1 (`10 min` — Repaso SRS): frases semilla de repaso conectadas al día anterior (que complementan las tarjetas SRS vencidas hoy).
     - Bloque 2 (`15 min` — Input comprensible + Chunking): nota de enfoque de escucha + 6–8 *chunks* (`en`, `es`, `pron`, `linking`, `nota`).
     - Bloque 3 (`20 min` — Práctica oral + Shadowing): contexto + 8–14 líneas A/B (`en`, `es`, `pron`, `linking`, `shadowing: true/false` marcando el tramo de 15–30 s para bucle) + 2–3 variaciones rápidas.
     - Bloque 4 (`15 min` — Output activo + Piensa en inglés): 3–5 plantillas o consigna progresiva de mini-resumen hablado/escrito sin traductor + 2–3 micro-retos de "Piensa en inglés hoy".
   - `Exam` (metadatos + Parte A auditiva 35% + Parte B práctica 35% [opción situacional y armado de bloques] + Parte C reto oral 30% con 4 criterios de rúbrica).
2. Escribir primero las pruebas en `visor/tests/content-parser.test.ts`:
   - Parseo completo de una sesión diaria `.md` (incluyendo `linking`, tramo de `shadowing` y reto "Piensa en inglés hoy").
   - Parseo completo de un examen semanal y un examen de etapa `.md`.
   - Validación estricta: falla con mensaje claro si falta `ES`, `PRON`, al menos 1 nota de `linking`, el fragmento de `shadowing`, turno `A:`/`B:`, clave correcta o `repasar_dia`, o si los pesos no suman 100%.
3. Implementar `visor/src/lib/markdownParser.ts` y `visor/scripts/sync-content.mjs` para generar `visor/src/generated/curriculum.json`.
4. Crear las plantillas reutilizables para Mes 2 y Mes 3 en `contenido/plantillas/`:
   - `plantilla-sesion.md`
   - `plantilla-examen.md`
   - `guia-formato.md`

**Verificación de Fase 1:** todas las pruebas de `content-parser.test.ts` pasan en verde y las plantillas validan sin errores.

---

## Fase 2: Plan maestro de 12 semanas y guía de estudio solo

**Objetivo:** entregar el mapa completo de 3 meses (Etapas 1, 2 y 3) y la guía práctica para estudiar 1 hora al día aplicando SRS, input comprensible, *shadowing* y *active recall*.

### Pasos
1. Redactar `plan-de-estudios/ruta-12-semanas.md`:
   - Mapa de 3 etapas: Mes 1 (*A1 práctico*: guiones graduados 80–90% + micro-output), Mes 2 (*A1+/A2*: pasado/futuro + primeros clips cortos + *Sentence Mining* + párrafos diarios) y Mes 3 (*A2/B1 inicial*: opiniones/anécdotas + técnica Feynman simplificada en voz alta).
   - Cadencia semanal fija (Días 1–5 práctica 1 h, Día 6 examen + repaso, Día 7 descanso o repaso SRS ligero de 10 min).
   - Desglose de las 12 semanas con objetivo comunicativo, situaciones reales y criterio de avance.
2. Redactar `plan-de-estudios/guia-practica-solo.md`:
   - Cómo ejecutar la rutina **10 / 15 / 20 / 15 min** sin caer en estudio pasivo.
   - Uso correcto del SRS (por qué se repasan oraciones completas con audio y no palabras sueltas) y de *Sentence Mining*.
   - Cómo hacer *shadowing* progresivo en nivel inicial (pausa primero → bucle continuo de 15–30 s imitando ritmo y *linking sounds*).
   - Cómo practicar el output sin traductor en tiempo real y detectar huecos de vocabulario.
   - Guía breve para activar voces *Natural* en inglés en Microsoft Edge / Windows 11.
3. Crear `contenido/hoja-de-ruta.md` con los metadatos de las 12 semanas para el visor.

**Verificación de Fase 2:** `npm run sync-content` carga correctamente las 12 semanas en `curriculum.json`.

---

## Fase 3: Redacción completa del Mes 1 (20 sesiones + 5 exámenes)

**Objetivo:** redactar el primer mes en inglés americano cotidiano natural, graduado para lograr **80–90% de comprensibilidad progresiva** desde nivel básico sin hablar, validando automáticamente al cerrar cada semana.

### Distribución del Mes 1

| Semana | Enfoque comunicativo | Sesiones (`dia-01.md` a `dia-05.md`) | Output diario progresivo | Evaluación |
|---|---|---|---|---|
| **Semana 1** | Primer contacto y supervivencia básica | 1. Saludar y presentarte · 2. Frases de rescate (*Could you repeat?*) · 3. Datos personales y deletreo · 4. Números, horas y precios · 5. Diálogo integrador | 3–4 frases guiadas en voz alta sobre ti + 2 acciones "Piensa en inglés" | `examen-semanal.md` |
| **Semana 2** | Rutina, horarios, gustos y entorno | 1. Tu mañana y rutina · 2. Horarios y frecuencia · 3. Gustos y tiempo libre · 4. Familia y ocupación · 5. Charla casual sobre tu semana | 4–5 frases sobre tu rutina real sin traductor + grabación de 30 s | `examen-semanal.md` |
| **Semana 3** | Comida, café y compras reales | 1. Pedir en cafetería · 2. Restaurante (mesa, menú y cuenta) · 3. Supermercado y cantidades · 4. Tienda de ropa y cambios · 5. Salida completa | Mini-resumen de 4–5 líneas sobre tu día/comidas sin traductor + grabación 30–45 s | `examen-semanal.md` |
| **Semana 4** | Ubicaciones, ayuda y hacer planes | 1. Direcciones simples · 2. Transporte y boletos · 3. Pedir ayuda ante imprevistos · 4. Invitar y hacer planes · 5. Día completo quedando en la ciudad | Mini-párrafo o monólogo de 45–60 s sin traductor (mezclando rutina, planes y lugares) | `examen-semanal.md` + `examen-etapa-1.md` |

### Estándar obligatorio por archivo
- **Cada sesión diaria:** frases de repaso del día anterior, 6–8 *chunks* con inglés + español + pronunciación guía + *linking sounds* + micro-nota, 1 guion de 8–14 turnos A/B con fragmento marcado de *shadowing* (3–5 turnos / ~15–30 s) + 2–3 variaciones rápidas, consigna de output activo sin traductor y 2–3 micro-retos de "Piensa en inglés hoy".
- **Cada examen semanal:** Parte A auditiva (35%, 5–6 reactivos), Parte B práctica/armado de *chunks* (35%, 5–6 reactivos), Parte C reto oral con modelo y rúbrica de 4 criterios (30%, 3–4 retos), todo enlazado a `repasar_dia`.
- **Examen de Etapa 1 (`contenido/mes-01/examen-etapa-1.md`):** evaluación integradora de las 4 semanas con listening mixto, situaciones combinadas y simulación oral encadenada de 5 turnos.

### Verificación de Fase 3
- Escribir y pasar `visor/tests/month1-integrity.test.ts` validando los 25 archivos del Mes 1: 20 sesiones, 4 exámenes semanales, 1 examen de etapa, presencia de *chunks*, *linking sounds*, tramos de *shadowing*, retos "Piensa en inglés hoy", pesos 35/35/30 y referencias `repasar_dia` válidas.

---

## Fase 4: Motor lógico del visor (SRS, Calificación, Progreso, Audio y Grabación — TDD)

**Objetivo:** implementar y probar la lógica central del visor aislada de la interfaz visual.

### Pasos
1. **`visor/src/lib/srs.ts` + `visor/tests/srs.test.ts` (TDD):**
   - Algoritmo SM-2 simplificado para botones *Otra vez / Difícil / Bien / Fácil* (cálculo determinista de próxima fecha de repaso, facilidad e intervalos).
   - Alta automática de *chunks* al completar una sesión y alta manual de frases propias (*Sentence Mining*) sin duplicados.
   - Selección de tarjetas vencidas hoy (ordenadas por prioridad).
   - Generador `exportAnkiTsv(cards)` en formato separado por tabulaciones (`Oración en inglés<TAB>Significado en español + pronunciación/nota<TAB>Etiqueta`) listo para importar en Anki.
2. **`visor/src/lib/examScoring.ts` + `visor/tests/exam-scoring.test.ts` (TDD):**
   - Cálculo exacto de Parte A (35%), Parte B (35%) y Parte C oral (30%).
   - Regla de aprobación: `total >= 80 && oral >= 70`.
   - Recomendaciones automáticas de repaso agrupadas por `repasar_dia`.
3. **`visor/src/lib/storage.ts` + `visor/tests/storage.test.ts` (TDD):**
   - Esquema versionado (`engles_progress_v1`) en `localStorage`: sesiones completadas, estado completo de tarjetas SRS, frases de *Sentence Mining*, borradores de output diario, historial de exámenes (mejor y último puntaje) y preferencias de voz/velocidad.
   - `exportProgressJson()` e `importProgressJson()` con validación segura.
4. **`visor/src/lib/speech.ts`:**
   - Controlador sobre `window.speechSynthesis` con priorización automática de voces *Natural* `en-US` (fallback a cualquier `en-US` / `en-*`), velocidad `normal (1.0)` y `lento (0.72)`.
   - Tres modos de reproducción: línea individual, diálogo con pausa configurable entre turnos (repetición guiada) y **bucle continuo de *shadowing*** sobre el fragmento de 15–30 s (con pausa mínima natural y botón detener al instante).
5. **`visor/src/lib/recorder.ts`:**
   - Controlador sobre `MediaRecorder`: grabación en memoria por línea, diálogo o monólogo de cierre (30–60 s), reproducción inmediata, limpieza de URLs y degradación limpia sin bloquear si falta micrófono.

**Verificación de Fase 4:** `npm run test` pasa 100% en verde para parser, integridad del Mes 1, SRS + exportación Anki, calificación de exámenes y almacenamiento.

---

## Fase 5: Interfaz del visor web local

**Objetivo:** construir una interfaz limpia, sin fatiga visual para 1 hora diaria, totalmente en español para controles y guías, enfocada en practicar en voz alta solo.

*(Nota de implementación: al empezar esta fase se consultará la skill `interface-design` para cuidar jerarquía visual, contraste, tipografía y estados claros).*

### Pantallas y componentes
1. **Navegación y barra de audio (`App.tsx`, `AudioSettingsBar.tsx`):**
   - Pestañas claras: **Inicio / Ruta**, **Sesión de hoy**, **Repaso SRS y Mis frases** (con contador de tarjetas vencidas hoy) y **Guía de estudio**.
   - Selector de voz en inglés disponible + botón de prueba + aviso útil sobre voces *Natural* en Microsoft Edge / Windows 11.
2. **Inicio / Ruta de 12 semanas (`DashboardView.tsx`):**
   - Tarjeta principal **"Continuar hoy"** (abre la siguiente sesión o examen pendiente) y acceso rápido a **"Repasar X tarjetas SRS hoy"**.
   - Progreso del Mes 1 (días de 20, exámenes de 5, tarjetas activas en SRS).
   - Mapa de 12 semanas: Semanas 1–4 activas (Días 1–5 + examen semanal + examen de Etapa 1); Semanas 5–12 como hoja de ruta planificada.
   - Controles de **Exportar / Importar progreso (JSON)** y **Exportar mazo a Anki (`.tsv`)**.
3. **Vista de sesión diaria de 1 hora (`SessionView.tsx` — 10 / 15 / 20 / 15 min):**
   - Barra de los 4 bloques con temporizador guía opcional (iniciar, pausar, reiniciar; nunca bloquea).
   - **Bloque 1 (10m — Repaso SRS):** cola interactiva en vivo de tarjetas vencidas hoy (oración + audio al frente → mostrar significado → *Otra vez / Difícil / Bien / Fácil*), complementada con las frases de calentamiento del día.
   - **Bloque 2 (15m — Input comprensible + Chunks):** reproductor de escucha inicial del guion completo ("Escucha primero sin traducir") + tarjetas de *chunks* con inglés, español, guía fonética, etiqueta visual de ***linking sounds***, audio `▶ Normal` / `🐢 Lento` y estrella de prioridad SRS.
   - **Bloque 3 (20m — Práctica oral + Shadowing):**
     - Selector del ciclo de 4 pasos: 1 Repetir con pausa → 2 **Shadowing en bucle (15–30 s)** → 3 Ocultar inglés / Rol A-B → 4 Grabarte y variaciones.
     - Controles de visibilidad (`Ver todo`, `Ocultar inglés`, `Solo pista en español`, `Practicar Rol A`, `Practicar Rol B`, revelar línea individual).
     - Botón destacado **"🔁 Shadowing en bucle"** sobre el tramo marcado del guion (normal o lento).
     - Grabadora inline (`🎙 Grabar`, `⏹ Parar`, `▶ Mi voz`, `🔊 Comparar con modelo`) + panel de **Variaciones rápidas** con audio.
   - **Bloque 4 (15m — Output activo sin traductor):**
     - Espacio de escritura rápida (sin traductor) con las consignas del día + grabadora para tu micro-monólogo de 30–60 s.
     - Botón rápido **"+ Guardar palabra/frase que me faltó"** que la añade al instante a *Sentence Mining* / SRS.
     - Tarjeta destacada **"Piensa en inglés hoy"** con los 2–3 micro-retos mentales del día.
     - Botón **"Completar sesión de hoy"** (guarda avance y agrega los *chunks* del día al mazo SRS).
   - Hoja de estilos `@media print` para imprimir cualquier sesión o guion limpio sin botones.
4. **Mazo SRS y "Mis frases" (*Sentence Mining*) (`SrsDeckView.tsx`):**
   - Modo repaso diario con tarjetas de oración completa + audio y botones *Otra vez / Difícil / Bien / Fácil*.
   - Formulario simple para capturar frases reales propias (*Sentence Mining*: oración en inglés, significado en español, contexto/fuente opcional) con botón de escuchar en vivo.
   - Buscador/filtro (todas, vencidas hoy, propias, del curso) y botón **Exportar a Anki (`.tsv`)**.
5. **Vista de examen (`ExamView.tsx`):**
   - Modo enfocado sin notas de estudio.
   - **Parte A:** audio normal/lento (inglés oculto hasta entregar) + opciones múltiples.
   - **Parte B:** respuestas situacionales + armado interactivo de *chunks* por clic.
   - **Parte C:** reto oral con audio del interlocutor + grabadora + botón "Ver y escuchar modelo" + 4 casillas de rúbrica por reto.
   - **Resultados:** desglose A/B/C, nota final, estado Aprobado (`≥80%` total y `≥70%` oral) o lista clicable de días a repasar + reintentar.

**Verificación de Fase 5:** `tsc --noEmit`, `npm run test` y `npm run build` pasan sin errores.

---

## Fase 6: Documentación final y verificación integral de punta a punta

**Objetivo:** verificar que todo funciona de principio a fin en Windows 11 listo para tu primera hora de estudio.

### Pasos
1. Redactar `README.md` en la raíz con:
   - Arranque diario en 1 clic (`iniciar-estudio.bat`).
   - Explicación breve de carpetas y cómo imprimir apuntes.
   - Cómo activar voces *Natural* en inglés en Windows 11 / Microsoft Edge.
   - Cómo exportar tu mazo a Anki y cómo añadir Mes 2 y Mes 3 usando `contenido/plantillas/`.
2. Verificación completa:
   - `npm run sync-content` sobre los 25 archivos del Mes 1 + hoja de ruta de 12 semanas.
   - `npm run test` (suite completa en verde).
   - `npm run build` limpio.
   - Prueba real en navegador sobre `http://localhost:4173`:
     - Inicio / ruta de 12 semanas + contador SRS.
     - Sesión diaria completa (Bloque 1 SRS, Bloque 2 input + chunks con *linking sounds*, Bloque 3 *shadowing* en bucle + ocultar inglés + Rol A/B + grabación/fallback, Bloque 4 output sin traductor + guardar frase en *Sentence Mining* + completar día).
     - Pestaña **Repaso SRS y Mis frases**: alta de frase propia, repaso con los 4 botones y descarga del archivo `.tsv` para Anki.
     - Examen semanal en escenario aprobado y no aprobado (con enlaces de repaso).
     - Vista de impresión y Exportar/Importar progreso JSON tras recargar.
