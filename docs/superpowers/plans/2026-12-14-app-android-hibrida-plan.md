# Plan de Construcción Paso a Paso: App Híbrida Personal para Android

**Fecha:** 2026-12-14  
**Diseño aprobado:** [2026-12-14-app-android-hibrida-design.md](file:///c:/Users/Windows%2011/Documents/pro-n/Engles/docs/superpowers/specs/2026-12-14-app-android-hibrida-design.md)  
**Enfoque aprobado:** Enfoque 1 — **Capacitor Android** sobre `visor/` + compilación automática del `.apk` en **GitHub Actions** (PC para actualizar Markdown, Android 100% offline para estudiar en tiempos muertos y sesiones completas).  
**Principios aplicados:** `/mobile-android-design` (Material Design 3: NavigationBar inferior con pulgar, objetivos táctiles ≥ 48dp, tema claro/oscuro cálido, manejo nativo del botón Atrás) · `/interface-design` (papel cálido `#F7F4EE`, tinta `#1F2421`, acento terracota `#B84A24`) · `/test-driven-development` · `/vercel-react-best-practices`.

---

## Arquitectura PC → GitHub → Android (100% offline al estudiar)

```mermaid
flowchart LR
    PC["Tu Windows PC<br/>Editas Markdown en contenido/<br/>(sesiones, exámenes, 8 categorías SRS)"] -->|"git push"| GH["GitHub Actions (Gratis)<br/>sync-content + tests + build + Gradle"]
    GH -->|"Descargas .apk firmado"| PHONE["Tu Teléfono Android<br/>100% Offline · Sin HTTP/HTTPS"]
    PHONE --> NAT1["Notificaciones locales<br/>(Recordatorios diarios SRS)"]
    PHONE --> NAT2["TTS nativo Android + Mic<br/>(Audífonos, Shadowing, Oral)"]
    PHONE --> NAT3["Preferences nativo<br/>(Progreso permanente + JSON/Anki)"]
```

---

## Fase A: Contrato Markdown de Categorías SRS y compilador (TDD)

**Objetivo:** extender la fuente única de verdad en Markdown para soportar categorías SRS pre-creadas con metadatos de avance sugerido.

### Pasos
1. Extender `visor/src/types/curriculum.ts` con `SrsCategory` (`id`, `orden`, `mes`, `titulo`, `descripcion`, `sugeridaTras`, `tarjetas`) y `SrsCatalogCard` (`id`, `categoriaId`, `en`, `es`, `pron`, `linking`, `nota`), añadiendo `categoriasSrs: SrsCategory[]` a `CurriculumData`.
2. Escribir pruebas primero en `visor/tests/srs-categories-parser.test.ts` (RED):
   - Parseo correcto de un archivo de categoría SRS `.md`.
   - Validación estricta: falla si falta `EN`/`ES`/`PRON`, si `orden` no es numérico, si `sugerida_tras` apunta a una sesión inexistente (cuando no es `inicio`) o si hay IDs/oraciones duplicadas.
3. Implementar `parseSrsCategoryMarkdown` en `visor/scripts/markdown-parser-core.mjs` y extender `visor/scripts/sync-content.mjs` para recorrer `contenido/mes-*/srs-categorias/*.md`, validar referencias cruzadas y generar `categoriasSrs` en `curriculum.json` (GREEN).
4. Crear `contenido/plantillas/plantilla-srs-categoria.md` y actualizar `contenido/plantillas/guia-formato.md` con instrucciones para añadir categorías SRS de Mes 2 y Mes 3.

**Verificación de Fase A:** `npm --prefix visor test` pasa todas las pruebas nuevas y existentes.

---

## Fase B: Redacción de las 8 categorías SRS pre-creadas del Mes 1 (~104 tarjetas)

**Objetivo:** crear el banco completo de oraciones contextuales del Mes 1 organizadas en 8 categorías listas para usar en tiempos muertos desde el Día 1.

### Pasos
1. Escribir primero `visor/tests/month1-srs-integrity.test.ts` (RED) verificando:
   - Existen las 8 categorías ordenadas (`cat-01` a `cat-08`), cada una con 12 a 15 tarjetas (~104 total).
   - Toda tarjeta tiene `en`, `es` y `pron` no vacíos, al menos 5 notas `linking` por categoría, cero oraciones inglesas duplicadas en todo el Mes 1 y `sugeridaTras` válido.
2. Redactar los 8 archivos en `contenido/mes-01/srs-categorias/`:
   - `cat-01-saludos.md` · Saludos y primer contacto (`sugerida_tras: inicio`)
   - `cat-02-rescate.md` · Frases de rescate y fluidez (`sugerida_tras: m1-s1-d2`)
   - `cat-03-datos-precios.md` · Datos personales, números, horas y precios (`sugerida_tras: m1-s1-d4`)
   - `cat-04-rutina-horarios.md` · Rutina diaria, días y frecuencias (`sugerida_tras: m1-s2-d2`)
   - `cat-05-gustos-familia.md` · Gustos, tiempo libre, familia y ocupación (`sugerida_tras: m1-s2-d4`)
   - `cat-06-cafe-restaurante.md` · Cafetería y restaurante (`sugerida_tras: m1-s3-d2`)
   - `cat-07-compras-super.md` · Supermercado y tienda de ropa (`sugerida_tras: m1-s3-d4`)
   - `cat-08-ciudad-planes.md` · Direcciones, transporte, imprevistos y hacer planes (`sugerida_tras: m1-s4-d4`)

**Verificación de Fase B:** `npm --prefix visor run sync-content` y `month1-srs-integrity.test.ts` en verde (100% de las ~104 tarjetas validadas).

---

## Fase C: Motor lógico v2 — SRS por categorías, Migración v1→v2, Tiempos Muertos y Recordatorios (TDD)

**Objetivo:** implementar y probar la lógica central de la app Android antes de tocar la interfaz o los plugins nativos.

### Pasos
1. Actualizar `visor/src/types/progress.ts` a `UserProgress` `version: 2`:
   - `estadoTarjetasSrs: Record<string, SrsReviewState>` (desacoplado del catálogo estático de las 8 categorías).
   - `tarjetasPersonales: SrsCard[]` (*Sentence Mining* y frases extra marcadas con estrella).
   - `categoriasSrsActivas: string[]` (arranca con `['cat-01-saludos']`).
   - `limiteNuevasDiarias: number` (`10` por defecto).
   - `modoProgresivoCandados: boolean` (`false` por defecto — todo disponible).
   - `recordatorios: ReminderSettings` (activo, hasta 2 horarios `HH:MM`, ej. `07:30` y `19:30`).
   - `mantenerPantallaEncendida: boolean` y `tema: 'sistema' | 'claro' | 'oscuro'`.
2. **TDD en `storage.test.ts` + `storage.ts`:**
   - Migración automática y sin pérdida de datos de respaldos `version: 1` → `version: 2`.
   - Hidratación/guardado asíncrono sobre almacenamiento nativo (`@capacitor/preferences`) con fallback instantáneo a `localStorage` en PC.
3. **TDD en `srs.test.ts` + `srs.ts`:**
   - Combinar catálogo estático de categorías + estado SM-2 + tarjetas personales.
   - Cola diaria global (`getGlobalDueQueue`) filtrada a categorías activas + *Mis frases*, aplicando el tope diario de tarjetas nuevas (`limiteNuevasDiarias`).
   - Práctica libre de cualquier categoría inactiva (`getCategoryPracticeQueue`) guardando progreso SM-2 sin ensuciar la cola global.
   - Modo **Ráfaga SRS** (toma hasta 10 tarjetas priorizadas para sesiones de 5 minutos).
   - Activación automática de categoría al completar su sesión `sugeridaTras` (sin duplicar chunks).
   - Exportación Anki `.tsv` deduplicada con etiquetas de categoría.
4. **TDD en `commute-quiz.test.ts` + `commuteQuiz.ts`:**
   - Generador de **Mini-Quiz táctil silencioso** (5 preguntas rápidas de escucha→significado y armado de *chunks* desde cualquier categoría/semana, 100% utilizable en transporte público con audífonos y sin hablar).
5. **TDD en `reminders.test.ts` + `reminders.ts`:**
   - Construcción de programación diaria para 1 o 2 horarios (`id` deterministas, título/cuerpo con contexto SRS) y degradación limpia si se rechaza permiso o estamos en navegador web.

**Verificación de Fase C:** toda la suite lógica Vitest en verde.

---

## Fase D: Puentes nativos de Android con Capacitor

**Objetivo:** instalar Capacitor y conectar los módulos nativos de Android detrás de adaptadores limpios que mantienen el 100% de compatibilidad con el visor de PC.

### Pasos
1. Instalar paquetes Capacitor en `visor/`:
   - `@capacitor/core`, `@capacitor/cli`, `@capacitor/android`, `@capacitor/app`
   - `@capacitor/local-notifications`, `@capacitor/preferences`, `@capacitor/filesystem`, `@capacitor/share`
   - `@capacitor-community/text-to-speech`, `@capacitor-community/keep-awake`, `capacitor-voice-recorder`
2. Crear `visor/capacitor.config.ts` (`appId: 'dev.juangom.engles'`, `appName: 'Estudio de Inglés'`, `webDir: 'dist'`, `androidScheme: 'https'` local interno).
3. Implementar los adaptadores en `visor/src/lib/`:
   - `platform.ts`: detección `isNativeAndroid()` y listener del botón físico/gesto **Atrás** de Android (`App.addListener('backButton', ...)` para retroceder entre vistas sin cerrar la app de golpe).
   - `speech.ts`: usa `@capacitor-community/text-to-speech` en Android (voces del teléfono 100% offline, velocidad normal/lenta y bucles de *shadowing*) y `Web Speech API` en PC.
   - `recorder.ts`: usa `capacitor-voice-recorder` con permiso nativo `RECORD_AUDIO` en Android (reproduciendo base64/data URL local en memoria) y `MediaRecorder` en PC.
   - `fileExport.ts`: guarda y comparte `.json` / `.tsv` con `@capacitor/filesystem` + `@capacitor/share` en Android, y descarga clásica en PC.
   - `reminders.ts` y `keepAwake.ts`: conectados a `@capacitor/local-notifications` (Android 13+ `POST_NOTIFICATIONS`) y `@capacitor-community/keep-awake`.

**Verificación de Fase D:** pruebas unitarias de los adaptadores (sin depender de hardware real) + `npm --prefix visor run typecheck` limpios.

---

## Fase E: Interfaz móvil adaptativa Material Design 3 + Modo Tiempos Muertos + Categorías SRS + Ajustes (TDD)

**Objetivo:** unificar PC y Android bajo una interfaz responsiva ergonómica para el pulgar en tiempos muertos, fiel a `.interface-design/system.md` y Material Design 3 (`/mobile-android-design`).

### Pasos
1. **Estilos móviles MD3 + Modo oscuro cálido (`visor/src/styles.css`):**
   - Barra de navegación inferior **Material 3 NavigationBar** (`MobileBottomNav.tsx`) visible en móvil (`<= 768px`) con 5 destinos (**Hoy · Rápido · SRS · Ruta · Ajustes**), indicador tipo píldora, altura táctil ≥ 48px y `padding-bottom: env(safe-area-inset-bottom)`.
   - Objetivos táctiles mínimos de **48×48px** en móvil para controles SRS, audio, grabadora y quiz.
   - Paleta de **modo oscuro cálido** (`#171614` fondo / `#22201D` tarjetas / `#E07853` acento terracota legible) seleccionable en Ajustes (`sistema` / `claro` / `oscuro`) para estudiar de noche en el transporte sin fatiga visual.
2. **Vistas nuevas y actualizadas (`visor/src/components/`):**
   - `DashboardView.tsx` (**Hoy**): tarjeta superior destacada **"🚌 Modo tiempos muertos (5–10 min)"** + tarjeta focal **"📖 Continuar hoy"** + resumen de avance y tarjetas SRS vencidas hoy.
   - `QuickCommuteView.tsx` (**Rápido / Tiempos Muertos**):
     - *Ráfaga SRS (10 tarjetas):* botones grandes al alcance del pulgar + opción de audio automático con audífonos.
     - *Modo Audífonos / Silencioso:* reproducción en bucle de cualquier categoría SRS o guion + **Mini-Quiz táctil silencioso (5 preguntas)** sin requerir voz ni micrófono.
   - `SrsDeckView.tsx` (**SRS**):
     - Vista de las **8 categorías pre-creadas** (+ *Mis frases*), todas abiertas por defecto, con tarjetas totales, pendientes, etiqueta de sesión sugerida, botón **Practicar categoría ahora** e interruptor **Activa en mi repaso diario** (muestra candado solo si el usuario activa *Modo progresivo con candados* en Ajustes).
     - Cola diaria global SRS + formulario *Sentence Mining* + **Exportar a Anki (.tsv)**.
   - `RoadmapView.tsx` (**Ruta**): mapa de las 12 semanas (Semanas 1–4 interactivas + Examen Etapa 1; Semanas 5–12 planificadas).
   - `SettingsView.tsx` (**Ajustes**): recordatorios locales (hasta 2 horarios + botón "Probar notificación"), selector/prueba de voz Android + guía de descarga offline de voz en Android, tema (sistema/claro/oscuro), interruptor "Mantener pantalla encendida", límite diario de tarjetas nuevas, interruptor opcional "Bloquear categorías futuras" (apagado por defecto), exportar/importar JSON, exportar Anki `.tsv` y Guía de método.
   - Actualizar `SessionView.tsx` para que completar una sesión active su categoría SRS correspondiente y el botón de estrella priorice/añada sin duplicados.
3. **Pruebas UI (`visor/tests/app-ui.test.tsx`):**
   - Cubrir las 5 pestañas unificadas, ráfaga SRS, modo silencioso/mini-quiz táctil, práctica de categoría inactiva vs. activa, interruptor de candados, ajustes de recordatorios y migración `v1 → v2`.

**Verificación de Fase E:** `npm --prefix visor test` y `npm --prefix visor run build` 100% en verde.

---

## Fase F: Proyecto Android nativo (`visor/android/`), ícono/splash y GitHub Actions `.apk`

**Objetivo:** generar el proyecto Capacitor Android configurado con permisos, identidad visual propia y flujo automático en GitHub que produce tu `.apk` instalable.

### Pasos
1. Ejecutar `npx cap add android` dentro de `visor/` y sincronizar con `npx cap sync android`.
2. Configurar `visor/android/app/src/main/AndroidManifest.xml` y recursos nativos:
   - Permisos: `RECORD_AUDIO`, `MODIFY_AUDIO_SETTINGS`, `POST_NOTIFICATIONS`, `WAKE_LOCK`, `RECEIVE_BOOT_COMPLETED`.
   - Colores nativos de barra de estado/navegación y splash screen en papel cálido `#F7F4EE` / acento terracota `#B84A24` + ícono adaptativo propio.
   - Configuración `signingConfigs.release` en `visor/android/app/build.gradle` leyendo variables de entorno (`ANDROID_KEYSTORE_PATH`, `ANDROID_KEYSTORE_PASSWORD`, `ANDROID_KEY_ALIAS`, `ANDROID_KEY_PASSWORD`) cuando estén presentes.
3. Actualizar `.gitignore` en la raíz para ignorar artefactos pesados de Android/Gradle (`visor/android/app/build/`, `visor/android/.gradle/`, `visor/android/local.properties`, `*.keystore`, `*.jks`) manteniendo el proyecto nativo limpio en Git.
4. Crear `.github/workflows/build-android-apk.yml`:
   - Se ejecuta al subir cambios (`push` a `master`/`main`) o manualmente (`workflow_dispatch`).
   - En runner `ubuntu-latest` con Node 22 y JDK 21: instala dependencias (`npm ci`), ejecuta `npm run build` (`sync-content` + `typecheck` + `vite build`), ejecuta `npm test`, corre `npx cap sync android` y compila el `.apk` (`assembleRelease` firmado si los secrets del keystore están configurados, o `assembleDebug` si aún no se configuraron).
   - Sube el `.apk` como artefacto descargable (`estudios-ingles-android-apk`) y, si el push es un tag `v*`, crea automáticamente un GitHub Release con el `.apk` adjunto.

**Verificación de Fase F:** `npx cap sync android` sin errores, validación sintáctica de `build-android-apk.yml` y `build.gradle`.

---

## Fase G: Documentación PC → GitHub → Android y verificación integral

**Objetivo:** dejar documentado el flujo real de actualización y confirmar que todo compila y pasa pruebas sin errores.

### Pasos
1. Actualizar `README.md` con secciones claras en español:
   - Cómo descargar e instalar el `.apk` desde **GitHub → Actions** en tu Android.
   - Guía paso a paso (1 sola vez) para crear tu keystore y guardarlo en **GitHub Secrets** para conservar siempre tu progreso entre actualizaciones.
   - Flujo PC → Android cuando agregues el Mes 2 o nuevas categorías SRS (`git push` → descargar nuevo `.apk`).
   - Cómo descargar el paquete offline *Inglés (Estados Unidos)* en Android para mejorar las voces.
2. Verificación final completa:
   - `npm --prefix visor run sync-content` (12 semanas, 20 sesiones, 5 exámenes, **8 categorías SRS / ~104 tarjetas**).
   - `npm --prefix visor run typecheck` (cero errores).
   - `npm --prefix visor test` (suite completa en verde, cero advertencias).
   - `npm --prefix visor run build` + `npx --prefix visor cap sync android` limpios.
   - Prueba HTTP local en PC (`serve-local.mjs`) confirmando que el visor de escritorio sigue funcionando intacto.
