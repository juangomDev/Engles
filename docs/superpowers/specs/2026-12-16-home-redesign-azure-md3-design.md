# Diseño: Rediseño App Android MD3 · Inicio, Iconografía y Paleta Azul Eléctrico

**Fecha:** 2026-12-16  
**Estado:** Listo para aprobación del usuario  
**Ámbito:** Sistema visual global (`visor/src/styles.css`, `.interface-design/system.md`), librería de iconos SVG en toda la app, rediseño de `DashboardView` y `MobileBottomNav`, racha diaria offline, y branding nativo Android (Capacitor, `colors.xml`, launcher icon y `splash.png`).

---

## 1. Intención y por qué

La app actual en `visor/` funciona en Android vía Capacitor, pero visualmente se percibe como una **página web editorial/blog**: encabezados y frases en serif (`Georgia`), tarjetas largas apiladas con párrafos explicativos, flechas de enlace (`→`), paleta cálida marrón/terracota y emojis en navegación y botones. Además, en móvil el banner de *Modo tiempos muertos* empuja la sesión principal hacia abajo y corta el panel de avance al fondo.

El objetivo de este rediseño es transformar toda la app hacia una **identidad Android nativa, moderna y profesional** (siguiendo Material Design 3):
- Adoptar el azul eléctrico → azul medianoche de la referencia visual elegida (y su contraparte limpia blanco hielo / azul royal en modo claro).
- Eliminar por completo la tipografía editorial serif (`Georgia`) —incluyendo las frases de práctica en inglés— y reemplazar todos los emojis de UI por **iconografía vectorial SVG** consistente.
- Reordenar **Hoy** exactamente según la **Propuesta 1 aprobada sin tira semanal**: encabezado compacto con píldora de racha, tarjeta hero translúcida con anillo de progreso, tira de 4 accesos rápidos con icono, dos filas compactas (*Modo tiempos muertos* y *Avance Mes 1*) y barra inferior flotante tipo cápsula.

---

## 2. Metas, No-Metas y Anti-Metas

### Metas
- **Estilo nativo profesional en toda la app (Enfoque 1)**: actualizar tokens de color, superficies, tipografía sans-serif e iconografía SVG en **todas** las vistas (`DashboardView`, `MobileBottomNav`, `QuickCommuteView`, `SrsDeckView`, `SessionView`, `ExamView`, `RoadmapView`, `SettingsView`, `GuideView`, `VoiceRecorderControl` y cabecera de `App.tsx`).
- **Pantalla de inicio (`Hoy`) enfocada en móvil**: una sola pantalla limpia sin paredes de texto ni el catálogo de 12 categorías abajo (accesible con un toque desde el botón rápido `Temas`).
- **Racha real persistida offline**: píldora compacta de racha en el encabezado de `Hoy`, calculada sobre datos reales en `UserProgress` sin romper respaldos JSON existentes.
- **Soporte completo Claro / Oscuro / Sistema**: modo oscuro con fondo degradado azul atmosférico; modo claro con lienzo blanco hielo (`#F4F7FC`) y acento azul royal (`#0B6EF3`).
- **Branding Android alineado**: actualizar configuración Capacitor, `colors.xml` / `values-night/colors.xml`, `ic_launcher*` y `splash.png` al nuevo azul para eliminar destellos beige e iconos terracota al abrir la app.
- **100% offline**: cero dependencias de CDNs externos (fuentes locales del sistema e iconos SVG inline).

### No-Metas
- No migrar la app a Kotlin / Jetpack Compose nativo (se mantiene React 19 + Vite + Capacitor).
- No cambiar el contenido pedagógico, el algoritmo SM-2 del SRS, la lógica de exámenes ni el flujo funcional de los 4 bloques de `SessionView`.
- No incluir barra semanal de días (`L M X J V`) debajo del encabezado de `Hoy` (descartada por el usuario; la racha vive únicamente en la píldora del encabezado).

### Anti-Metas (qué haría fallar el diseño)
- Conservar fuentes serif (`Georgia`) en títulos o en frases de estudio (`.english-line`), o dejar emojis en botones/controles de la UI.
- Que en móvil aparezca doble encabezado en `Hoy` (el `.top-header` web encima del nuevo encabezado de `DashboardView`).
- Destellos beige o acentos terracota al arrancar la app Android o en notificaciones locales.
- Perder contraste WCAG en estados semánticos (`Otra vez`, `Difícil`, `Bien`, `Fácil`, examen aprobado/reprobado).

---

## 3. Restricciones técnicas

- **Stack**: React 19 + TypeScript + Vite (`visor/src/`), empaquetado con Capacitor 7 en `visor/android/`.
- **Pruebas automatizadas**: Vitest + Testing Library en `visor/tests/app-ui.test.tsx`. Al reemplazar emojis o ajustar textos visibles (por ejemplo `Iniciar sesión de hoy` o quitar emojis de botones en `QuickCommuteView`/`SessionView`), se deben conservar `aria-label` claros y actualizar los selectores de prueba que dependan de emojis o literales viejos.
- **Áreas táctiles MD3**: mínimo `48px` de altura en botones, accesos rápidos y barra inferior en móvil (`<= 860px`).
- **Safe areas**: respetar `env(safe-area-inset-top)` y `env(safe-area-inset-bottom)` en Android edge-to-edge.

---

## 4. Enfoques considerados y elección

1. **Enfoque 1 (Elegido) · Sistema visual unificado para toda la app + nuevo `Hoy`**
   - Renueva variables globales de `styles.css`, `.interface-design/system.md`, todas las vistas e iconografía SVG, `DashboardView.tsx`, `MobileBottomNav.tsx`, cálculo de racha en `UserProgress` y branding nativo Android (`capacitor.config.ts`, `colors.xml`, `ic_launcher*`, `splash.png`).
   - *Trade-off*: mayor superficie de cambio (toca todas las vistas y recursos Android), pero garantiza consistencia total sin saltos entre `Hoy` y el resto de la app.
2. **Enfoque 2 (Descartado) · Rediseño aislado solo en `Hoy` y barra inferior**
   - Descartado porque dejaba las vistas internas en terracota/serif/emojis rompiendo el estilo profesional nativo.

---

## 5. Especificación del diseño

### 5.1 Sistema de Color y Tipografía (`styles.css` + `.interface-design/system.md`)

#### Tipografía (100% Sans-Serif MD3 nativa)
- Eliminar `--font-editorial` (`Georgia`). Todo texto de UI, encabezados (`h1`, `h2`, `.brand-title`), botones y **frases de práctica en inglés (`.english-line`)** pasa a usar la pila sans-serif nativa (`'Segoe UI Variable Text', 'Roboto', system-ui, -apple-system, sans-serif`).
- Para distinguir visualmente las frases en inglés de su traducción al español dentro de `SessionView`, `SrsDeckView` y `QuickCommuteView`, `.english-line` usa mayor peso/escala (`font-weight: 600`–`700`, `color: var(--ink-primary)`, tamaño ligeramente superior al cuerpo secundario).
- Conservar `--font-phonetic` (`'Cascadia Mono', 'Consolas', monospace`) únicamente para guías fonéticas / IPA y `font-variant-numeric: tabular-nums` en contadores, temporizadores, porcentajes y racha.

#### Paleta Modo Oscuro (`oscuro` / `sistema` en dark)
- **Fondo atmosférico de app**: base `#020713` con degradado radial superior `radial-gradient(130% 56% at 50% -6%, #1888f7 0%, #0953b8 30%, #041840 62%, #020713 100%)`.
- **Superficies translúcidas / elevadas**:
  - `--linen-card` (superficie de tarjeta): `rgba(11, 20, 42, 0.72)` con borde `1px solid rgba(255, 255, 255, 0.09)` y `backdrop-filter: blur(12px)`.
  - `--surface-hero`: `rgba(9, 18, 40, 0.64)` con borde luminoso `1px solid rgba(125, 195, 255, 0.28)`.
  - `--linen-subtle`: `rgba(15, 27, 56, 0.78)`; `--margin-well`: `#0a1326`.
- **Tinta**: `--ink-primary: #F8FAFC`, `--ink-secondary: #CBD5E1`, `--ink-tertiary: #94A3B8`, `--ink-muted: #64748B`.
- **Acento primario y semánticos**:
  - Primario (`--accent-primary`, manteniendo alias `--terracotta-cue` donde haga falta o migrando selectores): `#1888F7` para fondos de botón sólido (texto `#FFFFFF`), `#38BDF8` / `#60A5FA` para iconos/texto acentuado sobre oscuro, soft `rgba(56, 189, 248, 0.16)`.
  - Éxito / Bien (`--sage-mastered`): `#34D399`, soft `rgba(52, 211, 153, 0.16)`.
  - Linking / Difícil / Racha (`--ochre-linking`): `#FBBF24`, soft `rgba(251, 191, 36, 0.16)`.
  - Grabación / Otra vez (`--crimson-record`): `#F87171`, soft `rgba(248, 113, 113, 0.16)`.

#### Paleta Modo Claro (`claro` / `sistema` en light)
- **Canvas**: `#F4F7FC`; tarjeta hero de `Hoy` con degradado `linear-gradient(145deg, #1687F5 0%, #0952BD 100%)` y texto `#FFFFFF`.
- **Superficies**: `--linen-card: #FFFFFF`, `--linen-subtle: #EAF1FB`, `--margin-well: #E2EAF6`.
- **Tinta**: `#0F172A`, `#334155`, `#64748B`, `#94A3B8`.
- **Acento primario**: `#0B6EF3` (hover `#0958C7`), soft `rgba(11, 110, 243, 0.11)`.
- **Semánticos**: `#12805C` (éxito), `#B45309` (linking/racha), `#DC2626` (error/grabación).

---

### 5.2 Iconografía SVG Global (`AppIcons.tsx`)

- Crear un módulo liviano de iconos SVG inline (`visor/src/components/AppIcons.tsx`) con trazo/relleno uniforme (estilo Material Symbols / Lucide limpio, `aria-hidden="true"`).
- Reemplazar todos los emojis decorativos y de acción en:
  - `DashboardView.tsx` y `MobileBottomNav.tsx` (`Home`, `Bolt`, `Cards/Layers`, `Map`, `Grid`, `Headphones`, `Check`, `Flame`, `Play`, `ChevronRight`, `Settings`).
  - `QuickCommuteView.tsx`, `SrsDeckView.tsx`, `SessionView.tsx`, `ExamView.tsx`, `RoadmapView.tsx`, `SettingsView.tsx`, `GuideView.tsx` y `VoiceRecorderControl.tsx` (sustituyendo `⚡`, `🎧`, `🎯`, `🐢`, `💡`, `🔒`, `🔊`, `▶`, `✓` inconsistentes por iconos vectoriales).

---

### 5.3 Pantalla de Inicio (`DashboardView.tsx`) y Encabezado Móvil

En móvil (`<= 860px`), cuando la ruta activa es `hoy`, se oculta `.top-header` para evitar doble encabezado; `DashboardView` renderiza su encabezado compacto nativo. En escritorio (`> 860px`), `.top-header` permanece visible con navegación horizontal.

Estructura exacta de **Hoy** (de arriba a abajo):
1. **Encabezado (`hoy-header`)**:
   - Izquierda: subtítulo `Mes 1 · A1 → B1 · Offline` y título `Tu práctica de hoy`.
   - Derecha: **Píldora de Racha** con icono SVG de llama (`#FBBF24`) y `<N> día(s)` en `tabular-nums`.
2. **Tarjeta Hero Principal (`hoy-hero-card`)**:
   - Kicker (`SEMANA X · DÍA Y`, o `EVALUACIÓN SEMANA X` / `EXAMEN FINAL MES 1` si `nextTarget.kind === 'exam'`) + título corto (`nextTarget.subtitle`).
   - Derecha: **Anillo de progreso SVG circular** (`progressPct%` del Mes 1).
   - 4 micro-chips de duración (`10m SRS`, `15m Input`, `20m Voz`, `15m Reto` para sesiones; o resumen de partes si es examen).
   - Botón protagonista ancho completo blanco (`#FFFFFF`, texto `#062B6E`, icono Play SVG): `Iniciar sesión de hoy` (o `Abrir evaluación`) con `aria-label` claro.
3. **Tira de 4 accesos rápidos (`hoy-quick-strip`)**:
   - `Rápido` → pestaña `rapido`.
   - `SRS (N)` → pestaña `srs`.
   - `Ruta` → pestaña `ruta`.
   - `Temas` → pestaña `srs` haciendo scroll/foco directo al bloque de categorías (`#srs-categories-section` en `SrsDeckView`).
4. **Dos filas nativas compactas (`hoy-row-list`)**:
   - **Modo tiempos muertos**: icono audífonos SVG, subtítulo `<dueCount> pendientes · una mano · audífonos`, chevron derecha; abre `rapido`.
   - **Avance Mes 1**: icono check esmeralda, título `Avance Mes 1 · <completedCount> / <totalSessions>`, barra lineal de progreso y `<progressPct>%` a la derecha; abre `ruta`.

---

### 5.4 Barra de Navegación Inferior Flotante (`MobileBottomNav.tsx`)

- Visible en móvil (`<= 860px`), fija abajo con margen lateral (`12px`) y `padding-bottom` sobre `env(safe-area-inset-bottom)`, formando una **cápsula flotante** (`border-radius: 999px`) translúcida (`rgba(11, 20, 42, 0.90)` + `backdrop-filter: blur(12px)` en oscuro; `#FFFFFF` con sombra en claro).
- 5 pestañas (`Hoy`, `Rápido`, `SRS`, `Ruta`, `Ajustes`) con iconos SVG de `AppIcons.tsx`, altura mínima táctil `>= 48px`, píldora activa (`rgba(56, 189, 248, 0.18)` / soft royal en claro) y badge numérico en `SRS` cuando `dueCount > 0`.

---

### 5.5 Cálculo y Persistencia de Racha Diaria

- Añadir `diasEstudio?: string[]` (fechas ISO locales `YYYY-MM-DD` únicas ordenadas) en `UserProgress` (`visor/src/types/progress.ts`) y normalizarlo en `validateAndNormalizeProgress` (`visor/src/lib/storage.ts`).
- **Compatibilidad retroactiva**: al calcular racha, unir `diasEstudio` con fechas ya existentes en `estadoTarjetasSrs[id].ultimaRevision`, `examenes[id].fechaUltimo` y `nuevasEstudiadasHoy.fecha` (si `cantidad > 0`).
- **Registro automático**: agregar `getTodayIso()` a `diasEstudio` de forma idempotente al calificar una tarjeta SRS (`handleReviewCard`), completar una sesión (`handleCompleteSession`) o enviar un examen (`handleExamSubmitted`).
- **Cálculo (`calculateStudyStreak(progress, todayIso)`)**: cuenta días consecutivos hacia atrás partiendo de `todayIso` si hay actividad hoy, o desde ayer (`todayIso - 1 día`) si hoy aún no registra actividad, para no mostrar `0` por la mañana antes de estudiar; si ni hoy ni ayer tienen actividad, devuelve `0`.

---

### 5.6 Branding Nativo Android y Arranque

- **`visor/index.html`**: actualizar `<meta name="theme-color" content="#0953b8" />` y sincronizar dinámicamente la meta tag desde `App.tsx` al aplicar `data-theme` (`#0953b8` en oscuro, `#F4F7FC` en claro).
- **`visor/capacitor.config.ts`**: cambiar `android.backgroundColor` a `'#020713'` (eliminando el flash beige `#f7f4ee`) y `LocalNotifications.iconColor` a `'#0B6EF3'`.
- **Recursos Android (`visor/android/app/src/main/res/`)**:
  - `values/colors.xml` + nuevo `values-night/colors.xml`: `colorPrimary` `#0B6EF3`, `colorPrimaryDark` `#041840`, `colorAccent` `#38BDF8`, `paperCanvas` `#F4F7FC` (día) / `#020713` (noche).
  - `values/ic_launcher_background.xml` y `drawable/ic_launcher_background.xml`: actualizar el fondo del icono adaptativo al azul eléctrico/medianoche (`#0953B8` / `#041840`) y ajustar `ic_launcher_foreground.xml` + PNGs en `mipmap-*` para mantener armonía.
  - Regenerar `drawable/splash.png` y variantes `drawable-port-*` / `drawable-land-*` con fondo azul medianoche → azul eléctrico y emblema centrado limpio acorde al nuevo branding.

---

## 6. Decisiones de implementación delegadas al plan/builder

- Valores exactos de sombras, radios y disposición responsive de escritorio (`> 860px`) para el nuevo `Hoy`.
- Script o flujo local de generación de los PNGs (`splash.png` y `mipmap-*/ic_launcher*.png`) a partir de assets vectoriales/SVG para mantener todas las densidades Android sincronizadas.
- Actualización de `visor/tests/app-ui.test.tsx` (adaptando selectores donde cambie el texto visible o se quiten emojis) + nuevas pruebas unitarias para `calculateStudyStreak` y migración de `diasEstudio`.
- Verificación completa: `npm run typecheck`, `npm test`, `npm run build` y `npm run cap:sync`.
