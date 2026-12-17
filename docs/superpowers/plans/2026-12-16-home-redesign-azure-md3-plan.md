# Plan de Implementación: Rediseño App Android MD3 · Inicio, Iconografía y Paleta Azul Eléctrico

**Fecha:** 2026-12-16  
**Diseño aprobado:** [2026-12-16-home-redesign-azure-md3-design.md](file:///c:/Users/Windows%2011/Documents/pro-n/Engles/docs/superpowers/specs/2026-12-16-home-redesign-azure-md3-design.md)  
**Principios aplicados:** `/mobile-android-design` (MD3, áreas táctiles ≥ 48dp, safe areas, claro/oscuro/sistema) · `/test-driven-development` (TDD en lógica de racha y flujos UI).

---

## Fase 1 · Racha diaria offline (TDD)
1. Extender `UserProgress` en `visor/src/types/progress.ts` con `diasEstudio?: string[]`.
2. Escribir pruebas unitarias primero en `visor/tests/streak.test.ts` (RED):
   - Racha `0` sin actividad.
   - Racha activa cuando hoy tiene actividad (`1 + días consecutivos`).
   - Conservación matutina: si ayer tuvo actividad y hoy aún no, conserva la racha hasta ayer.
   - Fusión retroactiva con fechas previas (`estadoTarjetasSrs[].ultimaRevision`, `examenes[].fechaUltimo`, `nuevasEstudiadasHoy.fecha`).
   - Registro idempotente de `recordStudyDay` sin duplicados y orden ascendente.
   - Normalización segura en `validateAndNormalizeProgress` (`visor/src/lib/storage.ts`).
3. Implementar `visor/src/lib/streak.ts` (`recordStudyDay`, `calculateStudyStreak`) y normalización de `diasEstudio` en `visor/src/lib/storage.ts` (GREEN).
4. Conectar `recordStudyDay` en `visor/src/App.tsx` dentro de `handleReviewCard`, `handleCompleteSession` y `handleExamSubmitted`.

## Fase 2 · Sistema visual global, tipografía e iconos SVG
1. Crear `visor/src/components/AppIcons.tsx` con iconos SVG inline (24×24 viewBox, `aria-hidden="true"`, tamaño adaptable): `HomeIcon`, `BoltIcon`, `CardsIcon`, `MapIcon`, `GridIcon`, `HeadphonesIcon`, `FlameIcon`, `PlayIcon`, `ChevronRightIcon`, `CheckIcon`, `SettingsIcon`, `SlowSpeedIcon`, `BulbIcon`, `LockIcon`, `MicIcon`, `VolumeIcon`, `EyeIcon`, `RepeatIcon`, `PrintIcon`, `BrainIcon`, `BookIcon`, `TargetIcon`, `StarIcon`.
2. Actualizar `visor/src/styles.css` y `.interface-design/system.md`:
   - Retirar `--font-editorial` (`Georgia`); usar sans-serif nativa en todo el sitio incluida `.english-line` (`font-weight: 600`–`700`, limpio y legible).
   - Aplicar fondo atmosférico radial azul eléctrico → azul medianoche en oscuro (`html[data-theme='oscuro']` y `@media (prefers-color-scheme: dark)` bajo `sistema`), con superficies translúcidas `backdrop-filter: blur(12px)`.
   - Aplicar lienzo blanco hielo `#F4F7FC` + acento azul royal `#0B6EF3` en modo claro, conservando alto contraste en botones y estados semánticos.
   - Añadir estilos para `.hoy-*` (encabezado compacto, píldora de racha, tarjeta hero con anillo SVG, tira de 4 accesos rápidos, filas compactas) y cápsula flotante `.mobile-bottom-nav`.
   - Ocultar `.top-header` en móvil (`<= 860px`) cuando `.app-shell` está en la ruta `hoy` (`data-route="hoy"`).

## Fase 3 · Rediseño de Inicio (`DashboardView`), Barra Flotante (`MobileBottomNav`) y Navegación `Temas`
1. Rediseñar `visor/src/components/DashboardView.tsx` exactamente según la Opción 1 aprobada sin tira semanal:
   - Encabezado compacto + píldora de racha (`calculateStudyStreak`).
   - Hero translúcida (en claro, degradado azul eléctrico) con `Semana · Día`, título, anillo de progreso SVG (`progressPct%`), 4 chips de bloques (`10m SRS`, `15m Input`, `20m Voz`, `15m Reto`) o chips de examen, y botón protagonista `Iniciar sesión de hoy` (`aria-label` claro).
   - Tira de 4 accesos (`Rápido`, `SRS (N)`, `Ruta`, `Temas`).
   - Filas compactas: `Modo tiempos muertos` (`aria-label="Abrir Modo tiempos muertos"`) y `Avance Mes 1 · X / 20` con barra lineal.
2. Actualizar `visor/src/components/MobileBottomNav.tsx` con iconos SVG y diseño de cápsula flotante.
3. Añadir navegación directa a categorías (`onOpenCategories`) desde `App.tsx` hacia `SrsDeckView` (`#srs-categories-section`) con scroll/foco automático cuando se pulse `Temas`.

## Fase 4 · Migración de emojis a SVG en vistas internas y pruebas UI
1. Reemplazar los emojis de UI por componentes de `AppIcons.tsx` en:
   - `QuickCommuteView.tsx` (`⚡`, `🎧`, `🎯`, `🐢`, `🔁`) — sin emojis dentro de `<option>` (texto limpio `Lento (0.72x · claridad máxima)`).
   - `SessionView.tsx` (`🐢`, `💡`, `🔁`, `🖨`, `👁`, `🧠`, `✓`, `★/☆`).
   - `SrsDeckView.tsx` (`🐢`, `💡`, `🔒`).
   - `ExamView.tsx` (`🐢`, `💡`, `✓`).
   - `VoiceRecorderControl.tsx` (`🎙`, `🔊`), `SettingsView.tsx` (`📖`), `RoadmapView.tsx` (`✓`).
2. Actualizar `visor/tests/app-ui.test.tsx` para reflejar los nuevos botones accesibles y verificar el acceso `Temas` y píldora de racha en `Hoy`.

## Fase 5 · Branding Nativo Android, Splash e Ícono
1. Actualizar `visor/index.html` (`<meta name="theme-color" content="#0953b8" />`) y sincronizar dinámicamente `theme-color` desde `App.tsx` según el tema efectivo.
2. Actualizar `visor/capacitor.config.ts` (`android.backgroundColor: '#020713'`, `LocalNotifications.iconColor: '#0B6EF3'`).
3. Actualizar `visor/android/app/src/main/res/values/colors.xml` y crear `values-night/colors.xml`, actualizar `ic_launcher_background.xml` / `ic_launcher_foreground.xml` y regenerar los PNGs de `mipmap-*/ic_launcher*.png` y `drawable*/splash.png` con el azul eléctrico → medianoche mediante script reproducible en Node/SVG o Canvas/PNG en scratch.

## Fase 6 · Verificación Final
1. Ejecutar `npm --prefix visor run typecheck`
2. Ejecutar `npm --prefix visor test`
3. Ejecutar `npm --prefix visor run build`
4. Ejecutar `npm --prefix visor run cap:sync`
