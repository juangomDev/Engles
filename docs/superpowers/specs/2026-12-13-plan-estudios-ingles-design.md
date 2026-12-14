# Diseño: Sistema Personal de Estudio de Inglés Comunicativo (Plan, Guiones de Práctica y Exámenes)

**Fecha:** 2026-12-13  
**Estado:** Aprobado por el usuario (actualizado con metodología SRS, Input Comprensible, Shadowing, Sentence Mining y Output Activo)  
**Tamaño del trabajo:** Proyecto completo  

---

## 1. Intención y el porqué

Este proyecto construye un **sistema personal de autoaprendizaje de inglés** diseñado específicamente para una persona que hoy conoce **lo básico (palabras o frases aisladas), aún no habla** y quiere **aprender inglés para comunicarse en situaciones reales**, dedicando **1 hora diaria practicando completamente sola**.

El sistema combina los principios de aprendizaje de idiomas con mayor respaldo —**input comprensible (80–90%)**, **repetición espaciada (SRS)**, **chunking (bloques léxicos)**, **shadowing con *linking sounds*** y **output activo (*active recall*)**— adaptados específicamente a un nivel inicial (**A1 práctico**) para que no frustren el arranque.

El problema central que resuelve es el cuello de botella clásico de estudiar solo desde cero:
1. Los cursos centrados en gramática aislada dejan al estudiante sin abrir la boca, mientras que consumir contenido nativo demasiado avanzado (20–30% comprensible) frustra al principiante.
2. Los guiones en texto plano, por sí solos, no permiten escuchar el ritmo real del inglés ni ocultar respuestas para forzar la producción de memoria.
3. Sin repetición espaciada, las frases estudiadas el lunes se olvidan el viernes; y sin evaluaciones de escucha y habla real, quien estudia solo no sabe si realmente domina un módulo.

**Cómo se ve el éxito:**
- **Al terminar el Mes 1 (Semanas 1 a 4 — Etapa 1 / A1 práctico):** el estudiante puede desenvolverse en voz alta en situaciones cotidianas esenciales (presentarse, hablar de su rutina, pedir comida/comprar, ubicarse y pedir ayuda/hacer planes básicos) sin leer el texto en inglés, retiene sus frases clave mediante repaso SRS diario, entiende frases habladas a velocidad lenta y normal sobre esos temas, y supera las evaluaciones semanales y el examen de etapa con criterio claro (≥80%).
- **Al completar la ruta completa de 12 semanas (Meses 1 a 3):** alcanzar una base conversacional sólida (**A2 / B1 inicial**) capaz de sostener charlas cotidianas sobre presente, pasado, futuro, experiencias, opiniones e incorporar contenido nativo graduado mediante *Sentence Mining*.

---

## 2. Objetivos, No-Objetivos y Anti-Objetivos

### Objetivos
1. **Plan de estudios maestro de 12 semanas (3 meses)** dividido en 3 etapas progresivas, estructurado para **1 hora al día** (5 días de práctica activa + 1 día de examen y repaso + 1 día libre o de repaso ligero por semana).
2. **Mes 1 completo (Semanas 1 a 4) listo para estudiar desde el día 1:** 20 sesiones diarias guiadas de 1 hora (formato 10 / 15 / 20 / 15 min), cada una con guion graduado al 80–90% comprensible, bloques léxicos (*chunks*), notas de *linking sounds* y práctica de output activo, más 4 exámenes semanales y 1 examen integrador de Etapa 1.
3. **Repetición espaciada integrada (mini-Anki / SRS) + *Sentence Mining*:** mazo diario dentro del visor con oraciones completas + audio al anverso y significado al reverso, calificación en 4 niveles (*Otra vez / Difícil / Bien / Fácil*), incorporación automática de frases de módulos completados, alta rápida de frases propias de la vida real ("Mis frases") y **exportación a Anki (`.tsv`)**.
4. **Metodología de guiones pensada para practicar solo con *Shadowing* progresivo:** cada guion incluye inglés natural, significado natural en español, guía sencilla de pronunciación para hispanohablantes, marcación de *linking sounds* (conexiones entre palabras), reproducción normal y lenta, **modo *shadowing* en bucle** sobre fragmentos cortos de 15–30 segundos, modos para ocultar el inglés o asumir un rol (A o B), y grabación propia para escuchar y comparar.
5. **Output diario sin traductor (*Active Recall* + "Piensa en inglés hoy"):** cierre progresivo de 15 minutos con frases guiadas en Semanas 1–2 que escalan hacia un mini-párrafo escrito o micro-monólogo hablado de 30–60 s sobre el día del estudiante sin traductor en tiempo real, más un micro-reto de narración mental cotidiana.
6. **Exámenes centrados en comunicación real:** cada examen combina comprensión auditiva (35%), respuestas prácticas situacionales (35%) y un reto oral guiado (30%) con grabación y rúbrica concreta.
7. **Arquitectura híbrida real y escalable a Mes 2 y Mes 3:** todo el contenido vive en archivos Markdown ordenados, legibles e imprimibles (fuente única de verdad) consumidos por un visor web local sin cuentas ni internet obligatorio, junto con el mapa de Semanas 5–12 y plantillas listas para añadir Mes 2 y Mes 3 sin tocar el código del visor.

### No-Objetivos
- No es una preparación para exámenes académicos estandarizados (TOEFL, IELTS, Cambridge).
- No es un manual exhaustivo de gramática teórica; la gramática aparece solo como micro-notas prácticas ligadas a los *chunks* hablados del día.
- No es una plataforma en la nube: sin cuentas de usuario, sin servidor remoto, sin bases de datos externas, sin suscripciones ni APIs de pago.
- **No incluye calificación automática de pronunciación por IA/reconocimiento de voz (ASR) en la versión 1** *(decisión del diseñador)*: la parte oral se evalúa grabando la propia voz, comparándola al instante con el audio modelo y verificando una rúbrica objetiva punto por punto, evitando fricción técnica, internet obligatorio o costos.
- **El contenido detallado de Mes 2 (Semanas 5–8) y Mes 3 (Semanas 9–12) queda fuera del alcance de redacción de la versión 1** *(decisión del usuario — Opción 1)*; en v1 solo se entregan su mapa curricular semanal (incluyendo la transición gradual a clips reales y técnica Feynman adaptada) y las plantillas listas para redactarlos tras probar el Mes 1.

### Anti-Objetivos (qué haría fracasar el proyecto aunque técnicamente funcione)
- Una hora de estudio pasivo leyendo reglas o memorizando palabras sueltas sin contexto ni voz alta.
- Material de nivel demasiado alto en Mes 1 (<60% comprensible) que bloquee al principiante en lugar de ofrecer input comprensible (80–90%).
- Diálogos robóticos o antinaturales sin ritmo ni conexiones reales del habla cotidiana.
- Fricción alta para arrancar cada día (comandos manuales complejos cada mañana para abrir el visor).
- Encerrar el contenido dentro de código difícil de leer o editar, perdiendo la ventaja de tener apuntes y guiones claros e imprimibles.
- Mostrar siempre el inglés visible durante la práctica, permitiendo lectura pasiva en lugar de recuperación activa (*active recall*).
- Exámenes donde se pueda aprobar únicamente adivinando opción múltiple sin comprobar escucha ni habla.

---

## 3. Restricciones

- **Entorno:** equipo local con Windows 11, uso individual.
- **Costo cero y operación local/offline:** sin dependencias obligatorias de internet ni servicios pagos.
- **Audio del sistema/navegador:** la reproducción de inglés usa síntesis de voz local (`Web Speech API`) con velocidad normal (~1.0x) y lenta (~0.72x) y selector de voz en inglés disponible. Se recomienda priorizar **voces *Natural* en inglés** (por ejemplo, abriendo el visor en Microsoft Edge en Windows 11) para lograr entonación y *linking sounds* más realistas durante el *shadowing*. Si el sistema no tiene una voz en inglés instalada, el visor avisa con pasos claros para instalarla en Windows 11 y sigue permitiendo estudiar con la guía fonética.
- **Grabación de voz local:** usa el micrófono del navegador (`MediaRecorder`) solo en memoria durante la sesión para escuchar y comparar (sin subir nada a internet). Si no hay micrófono o el permiso es denegado, el visor permite continuar la práctica y el reto oral en voz alta con la misma rúbrica sin bloquear el flujo.
- **Ejecución local sin bloqueos de navegador:** en Windows, abrir archivos con `file://` suele restringir micrófono y lectura local. Por ello, `iniciar-estudio.bat` levanta un servidor local en `localhost` con Node.js (ya instalado) y abre el navegador en un clic.
- **Idioma y variedad:** interfaz, explicaciones, guías de pronunciación y rúbricas en español claro y neutral. El inglés objetivo usa **inglés americano estándar** como base *(decisión del diseñador)*, permitiendo elegir otras voces en inglés disponibles en el sistema.
- **Persistencia segura:** el progreso (días completados, estado SRS de tarjetas, frases de *Sentence Mining*, puntajes de exámenes y preferencias) se guarda en `localStorage`, con botones simples de **Exportar / Importar progreso (JSON)** y **Exportar mazo a Anki (`.tsv`)**.

---

## 4. Enfoques evaluados

| Enfoque | Descripción | Ventajas | Desventajas |
|---|---|---|---|
| **1. Solo documentos estructurados** | Carpetas con archivos Markdown listos para leer o imprimir (plan, guiones, exámenes y claves aparte). | Cero complejidad técnica, rápido de crear, totalmente portable e imprimible. | Sin audio integrado, sin SRS automático ni modo *shadowing* en bucle; corrección manual y mayor tentación de ver respuestas. |
| **2. App web local cerrada** | Aplicación interactiva local con todo el contenido embebido en el código. | Experiencia fluida con audio, SRS, grabación y exámenes en un solo lugar. | El contenido queda atrapado dentro de la app (incómodo para leer como cuaderno, imprimir o ampliar con nuevos meses). |
| **3. Híbrido: documentos legibles + visor web local** *(Elegido)* | Plan, guiones y exámenes viven en archivos Markdown ordenados (fuente única de verdad) que un visor web local carga para añadir audio, SRS, *shadowing*, grabación, guía de 1 hora y exámenes autocalificables. | Mantiene apuntes claros, editables e imprimibles **y** resuelve audio, repetición espaciada, práctica de memoria y autoevaluación para estudiar solo. | Requiere construir el visor ligero y mantener un formato consistente en los archivos `.md`. |

**Enfoque elegido por el usuario:** **Enfoque 3 (Híbrido)**.  
**Alcance inicial elegido por el usuario:** **Opción 1** — Mapa completo de las 12 semanas + **Mes 1 (Semanas 1 a 4)** completamente desarrollado + visor web completo + plantillas para Mes 2 y Mes 3.

---

## 5. Decisiones de diseño

### 5.1 Decisiones fijadas por el usuario
- **Destinatario y propósito:** uso personal; meta principal de comunicación real en inglés.
- **Nivel inicial:** lo básico (reconocimiento elemental), aún no habla.
- **Dedicación y modalidad:** 1 hora al día, practicando solo.
- **Formato:** Enfoque 3 (Híbrido: archivos ordenados legibles + visor local interactivo).
- **Alcance de la versión 1:** Opción 1 (ruta maestra de 12 semanas + Mes 1 completo [Semanas 1–4] + visor + plantillas para Mes 2 y Mes 3).
- **Metodología integrada (confirmada):** combinación de input comprensible graduado (80–90%), SRS integrado con exportación a Anki, *Sentence Mining* personal, *chunking*, *shadowing* con *linking sounds* y *output* diario sin traductor (*Active Recall* + "Piensa en inglés hoy").

### 5.2 Estructura curricular y rutina diaria confirmadas
- **Hoja de ruta de 12 semanas (3 meses / 3 etapas):**
  - **Etapa 1 — Mes 1 (Semanas 1 a 4 · A1 práctico):** input comprensible graduado del curso, bases para soltar la lengua, micro-output diario y supervivencia cotidiana *(desarrollado completamente en v1)*.
    - *Semana 1:* Presentarte, saludar, frases de rescate (*Could you repeat that?*, *How do you say...?*), datos personales y números/horas/precios rápidos.
    - *Semana 2:* Rutina diaria, horarios y frecuencia, gustos/tiempo libre, familia y ocupación en presente simple.
    - *Semana 3:* Cafetería, restaurante, supermercado, tienda de ropa y compras cotidianas con cortesía.
    - *Semana 4:* Direcciones simples, transporte, pedir ayuda ante imprevistos, hacer planes + **Examen integrador de Etapa 1**.
  - **Etapa 2 — Mes 2 (Semanas 5 a 8 · A1+ / A2):** conversaciones reales sobre pasado y futuro, trabajo/estudios, salud/citas y resolver problemas; incorporación guiada de clips cortos graduados, *Sentence Mining* activo y párrafos diarios de 4–6 líneas *(mapa semanal + plantillas en v1)*.
  - **Etapa 3 — Mes 3 (Semanas 9 a 12 · A2 / B1 inicial):** contar experiencias y anécdotas, opiniones y acuerdos/desacuerdos, llamadas simples, imprevistos y técnica Feynman simplificada (explicar un tema cotidiano o técnico con palabras sencillas en voz alta) *(mapa semanal + plantillas en v1)*.
- **Cadencia semanal fija:**
  - **Días 1 a 5:** 5 sesiones prácticas de 1 hora.
  - **Día 6:** Examen semanal + repaso enfocado en los puntos débiles (~45–60 min).
  - **Día 7:** Día libre o repaso SRS ligero opcional (10 min).
- **Estructura fija de cada sesión diaria de 1 hora (60 min — 10 / 15 / 20 / 15):**
  1. **Bloque 1 — Repaso SRS integrado (10 min):** repaso de tarjetas vencidas hoy (oración completa en inglés + audio al frente; significado en español al reverso) alimentado con *chunks* de sesiones previas y frases propias de *Sentence Mining*. En el Día 1 presenta las frases base de calentamiento para iniciar el mazo.
  2. **Bloque 2 — Input comprensible (80–90%) + Chunking (15 min):** escucha inicial del guion graduado del día (primero oído y contexto, sin traducir palabra por palabra), seguido de **6 a 8 bloques léxicos (*chunks*)** con inglés natural, significado natural en español, guía intuitiva de pronunciación, nota de ***linking sounds*** (cómo se conectan las palabras al hablar rápido) y micro-nota práctica de uso.
  3. **Bloque 3 — Práctica oral + Shadowing progresivo (20 min):** diálogo realista de 8 a 14 intervenciones con un **fragmento marcado de *shadowing* (15–30 s)** y ciclo de 4 pasos practicando solo:
     - *Paso 1 (Escuchar y repetir con pausa):* línea por línea, lento → normal.
     - *Paso 2 (Shadowing en bucle 15–30 s):* reproducción continua del fragmento clave para imitar ritmo, pausas, entonación y *linking sounds*.
     - *Paso 3 (Active Recall sin leer inglés):* ocultar inglés (solo pista en español) o activar **Practicar Rol A / Rol B** y responder de memoria antes de revelar.
     - *Paso 4 (Grabación y variaciones):* grabarse en al menos 1 pasada para compararse con el modelo y practicar 2–3 sustituciones rápidas (*variaciones*).
  4. **Bloque 4 — Output activo sin traductor + "Piensa en inglés hoy" (15 min):**
     - **Producción personal sin traductor en tiempo real:** en Semanas 1–2, completar y decir en voz alta 3–5 frases propias sobre tu día; en Semanas 3–4, escribir/hablar un mini-resumen libre de 4–6 frases o micro-monólogo grabado de 30–60 s y luego revisar qué palabras te hicieron falta (con botón directo para enviarlas a *Sentence Mining*).
     - **Reto "Piensa en inglés hoy":** 2–3 acciones cotidianas concretas para narrar mentalmente en inglés a lo largo del día.
     - Botón para marcar la sesión completada (que desbloquea los *chunks* del día en tu mazo SRS para mañana).
- **Sistema de exámenes reales de comunicación:**
  - **Examen semanal (Semanas 1 a 4):**
    - *Parte A — Comprensión auditiva (35%):* 5–6 reactivos donde se escucha una frase o mini-diálogo (texto oculto hasta entregar) y se elige significado o respuesta adecuada. Autocalificable.
    - *Parte B — Producción práctica / Situaciones (35%):* 5–6 reactivos situacionales (respuesta natural o armado de *chunks* hablados por clic). Autocalificable.
    - *Parte C — Reto oral guiado (30%):* 3–4 situaciones breves mostradas en español o como pregunta en audio (sin mostrar guion inglés). El estudiante graba su respuesta en voz alta, la compara con el modelo y marca una rúbrica simple de 4 criterios binarios por reto (respondió sin leer, idea completa comunicada, pronunciación y ritmo inteligibles al escucharse, uso natural de *chunks* del módulo).
  - **Examen de Etapa 1 (cierre de Semana 4):** formato integrador de las 4 semanas con listening mixto, situaciones combinadas y una simulación oral encadenada de 5 turnos.
  - **Regla de aprobación y avance:** ≥80% de puntaje total **y** ≥70% en la Parte C (oral). Si no se alcanza, muestra qué días/bloques repasar antes de reintentar (intentos ilimitados, guardando mejor y último puntaje).

### 5.3 Decisiones tomadas por el diseñador *(confirmadas)*
1. **Fuente única de verdad en Markdown estructurado + índice compilado para el visor:** cada sesión, guion y examen vive en `.md` limpios dentro de `contenido/`. Un script en Node.js valida todo y genera `curriculum.json` para el visor.
2. **Algoritmo SRS liviano (SM-2 simplificado) dentro del visor + exportación a Anki:** al completar una sesión, sus *chunks* entran al mazo SRS; cada repaso ofrece 4 botones (*Otra vez* = vuelve en la misma sesión/mañana, *Difícil* = +1 día, *Bien* = intervalo progresivo 1→3→7→14→30 días, *Fácil* = salto mayor), evitando que el estudiante tenga que configurar Anki desde el día 1, pero permitiendo exportar todas sus tarjetas (incluidas las de *Sentence Mining*) en formato `.tsv` listo para importar en Anki.
3. **Guía de pronunciación intuitiva + *linking sounds*:** transcripción aproximada para hispanohablantes con sílaba tónica marcada más una pista breve de uniones reales de palabras (*"What do you..." → "Wáduya..."*), siempre indicando que el audio es la referencia principal.
4. **Temporizador guía no punitivo:** muestra la guía 10 / 15 / 20 / 15 min sin bloquear ni cortar el estudio.
5. **Impresión limpia:** tanto los archivos `.md` como la vista `@media print` del visor permiten imprimir cualquier sesión o guion sin ruido visual.

---

## 6. Organización propuesta del proyecto

```text
Engles/
├── iniciar-estudio.bat           # Lanzador en un clic para Windows (abre el visor local)
├── README.md                     # Guía rápida de uso diario, voces Edge/Windows y expansión
├── plan-de-estudios/
│   ├── ruta-12-semanas.md        # Mapa completo de Meses 1, 2 y 3 (objetivos, temas y progresión)
│   └── guia-practica-solo.md     # Método 10/15/20/15: SRS, input 80-90%, shadowing y active recall
├── contenido/
│   ├── hoja-de-ruta.md           # Metadatos de Semanas 1–12 para el visor
│   ├── mes-01/
│   │   ├── semana-01/            # dia-01.md .. dia-05.md + examen-semanal.md
│   │   ├── semana-02/            # dia-01.md .. dia-05.md + examen-semanal.md
│   │   ├── semana-03/            # dia-01.md .. dia-05.md + examen-semanal.md
│   │   ├── semana-04/            # dia-01.md .. dia-05.md + examen-semanal.md
│   │   └── examen-etapa-1.md     # Examen integrador del Mes 1
│   └── plantillas/
│       ├── plantilla-sesion.md   # Plantilla lista para redactar sesiones de Mes 2 y 3
│       ├── plantilla-examen.md   # Plantilla lista para redactar exámenes de Mes 2 y 3
│       └── guia-formato.md       # Reglas simples para añadir módulos sin romper el visor
└── visor/                        # App web local + validador/compilador de Markdown + pruebas
```

### Pantallas clave del visor web local
1. **Inicio / Ruta de 12 semanas:** botón principal **"Continuar hoy"**, indicador de tarjetas SRS pendientes hoy, progreso del Mes 1, mapa de 12 semanas (Semanas 1–4 activas; Semanas 5–12 como hoja de ruta planificada), selector/prueba de voz en inglés (con recomendación de voces Natural en Edge/Windows 11) y botones de Exportar/Importar JSON + Exportar a Anki (`.tsv`).
2. **Vista de sesión diaria (1 hora — 10 / 15 / 20 / 15 min):** barra de 4 bloques con temporizador guía opcional, Bloque 1 con repaso SRS integrado en vivo, Bloque 2 con audio del guion como input inicial + tarjetas de *chunks* con *linking sounds*, Bloque 3 con el ciclo de 4 pasos, modo *shadowing* en bucle (15–30 s), controles de visibilidad (`Ver todo`, `Ocultar inglés`, `Solo pista en español`, `Practicar Rol A`, `Practicar Rol B`), grabadora inline + comparación con modelo y variaciones rápidas, y Bloque 4 con espacio de output activo sin traductor (escrito + grabación 30–60 s), reto "Piensa en inglés hoy", botón para enviar palabras faltantes a *Sentence Mining* e impresión limpia.
3. **Mazo SRS y "Mis frases" (*Sentence Mining*):** sesión de repaso diario con tarjetas de oración completa + audio y botones *Otra vez / Difícil / Bien / Fácil*, formulario rápido para agregar frases reales propias (inglés, español, nota/contexto) que entran de inmediato al SRS, filtro de frases difíciles y botón **Exportar a Anki (`.tsv`)**.
4. **Vista de examen:** modo enfocado (sin notas de estudio), Partes A (auditiva), B (situaciones + armado de *chunks* por clic) y C (reto oral con grabadora + rúbrica), desglose de puntajes, criterio ≥80% total y ≥70% oral y recomendaciones directas de días a repasar.

---

## 7. Stack de herramientas aprobado y lo que se deja al constructor

### Herramientas aprobadas por el usuario
- **Contenido fuente:** archivos Markdown (`.md`) estructurados con cabecera YAML.
- **Procesador, validador y servidor local:** Node.js v22 (ya instalado en el equipo).
- **Visor web local:** Vite + React + TypeScript + CSS limpio (compilado a estáticos locales offline).
- **Audio, micrófono y guardado:** APIs nativas del navegador (`Web Speech API`, `MediaRecorder`, `localStorage` + respaldo JSON + exportación `.tsv` para Anki).
- **Pruebas:** Vitest.
- **Arranque diario en Windows:** lanzador `iniciar-estudio.bat` sirviendo en `localhost`.

### Detalles que se dejan al constructor
- **Esquema exacto del formato Markdown:** definir la sintaxis precisa (frontmatter YAML + bloques estructurados) de `dia-XX.md` y `examen-*.md`, asegurando legibilidad/impresión humana y validación estricta antes de compilar.
- **Diseño visual y experiencia de usuario:** paleta de colores, tipografía, espaciado y jerarquía cómoda para sesiones de 1 hora sin fatiga visual.
- **Pruebas y validación automática:** verificar parseo e integridad de los 25 archivos del Mes 1, lógica SRS, exportación Anki, calificación de exámenes y persistencia.
- **Redacción pedagógica detallada de Mes 1:** escribir las 20 sesiones (graduadas al 80–90% comprensible, con *chunks*, *linking sounds*, fragmentos de *shadowing* de 15–30 s y output progresivo), los 4 exámenes semanales y el examen de Etapa 1.
