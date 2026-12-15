# Diseño: App Híbrida Personal para Android (Estudio de Inglés Offline en Tiempos Muertos)

**Fecha:** 2026-12-14  
**Estado:** Aprobado por el usuario (con ergonomía Material Design 3 de `/mobile-android-design`)  
**Tamaño del trabajo:** Proyecto completo  
**Proyecto base:** Sistema web híbrido existente en `Engles/` ([2026-12-13-plan-estudios-ingles-design.md](file:///c:/Users/Windows%2011/Documents/pro-n/Engles/docs/superpowers/specs/2026-12-13-plan-estudios-ingles-design.md))

---

## 1. Intención y el porqué

Este proyecto lleva el sistema personal de estudio de inglés ya construido a una **aplicación híbrida real para Android (`.apk`)**, pensada para uso 100% personal y completamente **independiente de servidores HTTP o HTTPS**.

El flujo de trabajo queda dividido con total claridad:
- **Computadora (Windows 11):** solo para actualizar, editar o añadir nuevos módulos, guiones, exámenes y categorías SRS en Markdown y subirlos a GitHub.
- **Teléfono Android:** dispositivo principal de estudio diario, aprovechando sobre todo **tiempos libres y tiempos muertos** (esperas, traslados de casa al trabajo u otros lugares), además de permitir completar sesiones completas de 1 hora y exámenes cuando el usuario esté en casa.

**Por qué esto importa:**
1. En tiempos muertos (autobús, filas, traslados) el usuario tiene bloques cortos de 5–10 minutos, usa el teléfono con una mano y muchas veces lleva audífonos sin poder hablar en voz alta en público.
2. Sin recordatorios locales del propio teléfono, es fácil olvidar el repaso diario SRS.
3. Sin tarjetas SRS pre-creadas por categorías desde el principio, el mazo tarda días en tener volumen útil para practicar en traslados.
4. En un navegador web, el almacenamiento local puede limpiarse y el micrófono exige HTTPS; en una app Android empaquetada con Capacitor, los datos y permisos son locales, nativos y permanentes.

**Cómo se ve el éxito:**
- El usuario instala un `.apk` generado automáticamente en GitHub (sin instalar Android Studio ni Java en su PC) y estudia 100% sin internet ni servidores en su Android.
- Recibe recordatorios locales a las horas configuradas para hacer su repaso SRS.
- Puede abrir la app 5 minutos en un traslado para hacer una ráfaga SRS o practicar con audífonos en modo silencioso, o hacer su sesión completa de 1 hora y exámenes en casa.
- Todas las categorías SRS pre-creadas del Mes 1 y todo el contenido están disponibles sin bloqueos desde el primer día, con progreso guardado de forma permanente en Android que se conserva al instalar futuras actualizaciones (como Mes 2 y Mes 3).

---

## 2. Objetivos, No-Objetivos y Anti-Objetivos

### Objetivos
1. **App Android real 100% local con Capacitor:** empaquetar `visor/` (React + TypeScript + Vite) dentro de un proyecto Capacitor Android (`visor/android/`), con todo el contenido compilado (`curriculum.json`) dentro del `.apk` (cero servidores externos, cero HTTP/HTTPS remoto).
2. **Integración nativa limpia en Android (manteniendo 100% operativo el visor de PC):**
   - **Recordatorios locales offline:** notificaciones nativas programadas en Android (hasta 2 horarios diarios elegidos por el usuario, mostrando aviso de repaso SRS), gestionando el permiso de notificaciones de Android 13+.
   - **Audio TTS nativo de Android:** reproducción en inglés offline con el motor de voz del teléfono (velocidad normal y lenta, selector de voz en inglés disponible en el dispositivo y secuencia de *shadowing*), con fallback automático a `Web Speech API` cuando se abre en navegador de PC.
   - **Grabación de voz en Android:** permiso nativo de micrófono (`RECORD_AUDIO`) y grabación/reproducción fluida para practicar en casa y rendir la Parte C oral de los exámenes, sin bloquear si el usuario rechaza el permiso o está en público.
   - **Almacenamiento persistente nativo:** guardado duradero en almacenamiento interno de Android (vía plugin nativo de Capacitor) para que el progreso nunca se pierda por limpieza de caché, conservando además **Exportar/Importar respaldo JSON** y **Exportar a Anki (`.tsv`)** adaptados al guardado/compartido nativo de Android.
3. **Tarjetas SRS pre-creadas por categorías en Markdown:**
   - Crear **8 categorías temáticas del Mes 1** (~12–15 oraciones completas cada una, ~100–120 tarjetas en total) en Markdown legible dentro de `contenido/mes-01/srs-categorias/`, más la categoría propia **"Mis frases (Sentence Mining)"**.
   - Cada tarjeta incluye oración completa en inglés, significado en español, pronunciación guía, nota de *linking sounds* y contexto breve.
   - **Sin bloqueos por el momento (decisión explícita del usuario):** todo el contenido (las 8 categorías SRS, las 20 sesiones y los 5 exámenes) viene **totalmente disponible desde el Día 1**. Cada categoría conserva en sus metadatos el hito sugerido de avance (`sugerida_tras`, ej. `m1-s2-d2`) para mostrar orden recomendado y permitir activar un interruptor opcional de *"Modo progresivo con candados"* en Ajustes (**desactivado por defecto**) si el usuario decide usarlo en el futuro.
4. **Modo "Tiempos Muertos" (5–10 min) y navegación móvil a una mano:**
   - Barra de navegación inferior fija en móvil (**Bottom Tab Bar** respetando áreas seguras de Android): **Hoy** · **Rápido** · **SRS** · **Ruta** · **Ajustes**.
   - Pantalla **Rápido (Tiempos Muertos)** con dos modos diseñados para traslados/esperas en público:
     - **Ráfaga SRS (5 min / 10 tarjetas):** tarjetas grandes operables con el pulgar + audio por audífonos + 4 botones de calificación (*Otra vez / Difícil / Bien / Fácil*).
     - **Modo Audífonos / Silencioso (sin hablar en voz alta):** escucha continua con audífonos de *chunks* o guiones de cualquier categoría/sesión + mini-quiz táctil rápido (comprensión auditiva y armado de bloques con el pulgar, sin exigir micrófono).
5. **Compilación automática del `.apk` en GitHub Actions:**
   - Flujo en `.github/workflows/build-android-apk.yml` que, al subir cambios a GitHub (o lanzarse manualmente), sincroniza los Markdown, ejecuta pruebas y `typecheck`, compila Vite + Capacitor Android y entrega el `.apk` listo para descargar en el teléfono.
   - Soporte para **firma consistente del `.apk`** mediante GitHub Secrets (con guía sencilla de 1 sola vez para generar el keystore), de modo que instalar futuras versiones (Mes 2 / Mes 3) actualice la app encima **conservando todo el progreso guardado** en el teléfono.

### No-Objetivos
- No publicación en Google Play Store ni monetización (uso estrictamente personal instalando el `.apk`).
- No versión para iOS/iPhone.
- No sincronización automática en la nube entre PC y teléfono (el usuario definió: PC para actualizar contenido, teléfono para estudiar).
- **No reproductor en segundo plano con pantalla apagada (Foreground Media Service) en v1** *(decisión del diseñador)*: en v1 el audio TTS funciona con la app visible, apoyado por un interruptor opcional **"Mantener pantalla encendida"** para sesiones de escucha/shadowing en el transporte; así se evita la fragilidad de los recortes agresivos de batería por fabricante en Android y se mantiene el proyecto limpio. Si se requiere audio con pantalla totalmente apagada en el bolsillo, se añadirá como fase dedicada posterior.
- No redacción de Mes 2 ni Mes 3 en esta etapa (sí se incluye la plantilla Markdown de categorías SRS para ampliarlos fácilmente después).

### Anti-Objetivos (qué haría fracasar la app aunque compile)
- Exigir que el usuario hable en voz alta o use el micrófono dentro del **Modo Tiempos Muertos** (en un autobús o sala de espera necesita poder estudiar en silencio con audífonos).
- Abrumar al usuario con 110+ tarjetas SRS vencidas el Día 1 por el hecho de que todas las categorías estén disponibles.
- Perder el progreso guardado al instalar un `.apk` actualizado tras agregar Mes 2.
- Romper el funcionamiento del visor en PC (`iniciar-estudio.bat` debe seguir abriendo el visor completo en escritorio sin fricción, manteniendo todas las capacidades de PC bajo la nueva arquitectura responsiva unificada).
- Botones pequeños, controles pegados a los bordes/barra de gestos de Android o navegación incómoda con una sola mano.

---

## 3. Restricciones

- **Dispositivo objetivo:** teléfono Android (Android 10+ / API 29+, `targetSdk` 35 con manejo explícito de permisos en tiempo de ejecución para notificaciones `POST_NOTIFICATIONS` en Android 13+ y micrófono `RECORD_AUDIO`).
- **100% local / offline en el uso diario:** la app no hace peticiones de red para estudiar; Capacitor sirve el paquete local internamente sin depender de servidores HTTP/HTTPS externos.
- **Sin instalaciones pesadas obligatorias en Windows 11:** el equipo actual del usuario no tiene JDK ni Android SDK instalados; por ello la compilación principal corre en **GitHub Actions** (runner Ubuntu gratuito con Java y Android SDK incluidos), manteniendo `visor/android/` estándar para compilar localmente si algún día instala el SDK.
- **Voces offline en Android:** la calidad del inglés depende del paquete de voz instalado en Android (Google Speech Services / Samsung TTS). La pantalla de Ajustes debe mostrar las voces en inglés detectadas, permitir probarlas y explicar en 3 pasos cómo descargar el paquete offline *Inglés (Estados Unidos)* en los ajustes del teléfono si no aparece o suena robótico.
- **Compatibilidad dual PC + Android:** toda llamada nativa de Capacitor se aísla detrás de adaptadores en `visor/src/lib/` para que la misma base funcione en Android nativo y siga funcionando en PC (`iniciar-estudio.bat` y Vitest).

---

## 4. Enfoques evaluados

| Enfoque | Descripción | Ventajas | Desventajas |
|---|---|---|---|
| **1. Capacitor sobre `visor/` + `.apk` automático en GitHub Actions** *(Elegido)* | Envolver `visor/` con Capacitor Android y plugins nativos (notificaciones, TTS, micrófono, almacenamiento), compilando el `.apk` firmado en GitHub Actions al hacer `git push`. | Reutiliza ~95% del código probado, cero instalaciones pesadas en Windows, 100% offline en Android y actualización simple con `git push`. | Requiere 2 min de internet solo al subir cambios para compilar un nuevo `.apk` y configurar el keystore una vez en GitHub Secrets. |
| **2. Capacitor sobre `visor/` + compilación local en Windows** | Misma app Capacitor pero instalando JDK 17 + Android SDK/Studio en Windows para compilar local y pasar por USB. | Cero dependencia de GitHub para compilar; pruebas directas por cable USB. | Exige descargar e instalar 1.5–5 GB de herramientas Android en Windows antes de empezar. |
| **3. App nueva en React Native (Expo)** | Reescribir la interfaz móvil aparte en React Native reutilizando solo `srs.ts`, `examScoring.ts` y `curriculum.json`. | Base más natural para gestos nativos y audio con pantalla apagada. | Reescribir toda la interfaz desde cero y duplicar mantenimiento entre PC y móvil. |

**Enfoque elegido por el usuario:** **Enfoque 1 (Capacitor sobre `visor/` + compilación automática del `.apk` en GitHub Actions)**, por ser una app de uso personal y no comercial que aprovecha al máximo lo ya construido sin cargar el PC con herramientas pesadas.

---

## 5. Decisiones de diseño

### 5.1 Decisiones fijadas por el usuario
- **Plataforma:** Android personal, sin dependencia de HTTP/HTTPS, completa e híbrida.
- **Flujo de trabajo:** PC para actualizar contenido (Markdown + GitHub) y teléfono Android como dispositivo principal de estudio.
- **Contexto clave de uso:** tiempos libres y tiempos muertos (esperas, traslados casa–trabajo), además del estudio completo.
- **Funcionalidades prioritarias:** recordatorios, repaso SRS y guardado permanente de progreso.
- **Tarjetas SRS:** pre-creadas de antemano organizadas en **categorías**.
- **Disponibilidad del contenido:** **sin bloqueos por el momento — todo el contenido disponible desde el inicio**.
- **Enfoque técnico:** Enfoque 1 (Capacitor + compilación automática del `.apk` en GitHub Actions).

### 5.2 Decisiones tomadas por el diseñador *(revisables por el usuario)*
1. **Las 8 categorías pre-creadas son la fuente única de SRS del curso (sin duplicar con `session.chunks`):** completar una sesión diaria ya **no** inserta copias sueltas de `session.chunks` en el mazo; en su lugar, activa en tu repaso diario la categoría temática correspondiente. Si dentro de una sesión marcas con estrella (**☆ Difícil**) una frase concreta, se prioriza si ya existe en alguna categoría (comparando texto normalizado) o se añade a **Mis frases** si no estaba en las categorías. Así nunca repites tarjetas duplicadas.
2. **Todo disponible sin ahogar tu cola diaria SRS (límite diario tipo Anki + práctica libre por categoría):**
   - Las **8 categorías SRS** están **100% abiertas** para explorar y practicar en cualquier momento mediante **"Practicar categoría ahora"** (guardando tu progreso SM-2 por tarjeta sin ensuciar la cola global mientras la categoría esté inactiva).
   - La **cola diaria global** (`Hoy`, `Ráfaga SRS` y `Bloque 1`) toma únicamente tarjetas de las **categorías marcadas como "Activas en mi repaso diario"** + **Mis frases**. Al inicio solo viene activa la **Categoría 1**, y las demás se activan automáticamente al completar su sesión sugerida (o cuando tú actives su interruptor manualmente).
   - Además, la cola diaria global aplica un **tope de 10 tarjetas nuevas por día** (configurable en Ajustes) para que, incluso si activas 3 categorías a la vez, no amanezcas con 40 tarjetas nuevas acumuladas de golpe.
3. **Interfaz única responsiva para PC y Android (sin duplicar pantallas):** PC y Android comparten las mismas 5 secciones (`Hoy`, `Rápido`, `SRS`, `Ruta`, `Ajustes`) —barra superior en escritorio y *Bottom Tab Bar* en móvil— junto con el esquema de progreso `version: 2` (con migración automática y probada desde `version: 1`). Se actualizan las pruebas de v1 que esperaban el antiguo inicio plano o `version: 1`, conservando todas las capacidades de PC (`iniciar-estudio.bat`, impresión, audio web y exportación).
4. **Interruptor opcional de "Modo progresivo con candados" en Ajustes (apagado por defecto):** como cada categoría Markdown conserva el campo `sugerida_tras` (ej. `m1-s2-d2`), si más adelante quieres activar candados estrictos conforme avanzas, basta activar un interruptor en Ajustes sin rehacer nada.
5. **8 categorías SRS pre-creadas para el Mes 1 (~104 tarjetas en total, ~13 por categoría):**
   - `cat-01-saludos`: Saludos y primer contacto (*sugerida desde el inicio*)
   - `cat-02-rescate`: Frases de rescate y conversación fluida (*sugerida tras S1·D2*)
   - `cat-03-datos-precios`: Datos personales, números, horas y precios (*sugerida tras S1·D4*)
   - `cat-04-rutina-horarios`: Rutina diaria, días y frecuencias (*sugerida tras S2·D2*)
   - `cat-05-gustos-familia`: Gustos, tiempo libre, familia y ocupación (*sugerida tras S2·D4*)
   - `cat-06-cafe-restaurante`: Cafetería y restaurante (*sugerida tras S3·D2*)
   - `cat-07-compras-super`: Supermercado y tienda de ropa (*sugerida tras S3·D4*)
   - `cat-08-ciudad-planes`: Direcciones, transporte, imprevistos y hacer planes (*sugerida tras S4·D4*)
   - Más la categoría personal siempre abierta **Mis frases (Sentence Mining)**.
6. **Audio en tiempos muertos sin servicio en segundo plano en v1:** en lugar de un reproductor de fondo con pantalla apagada, la app ofrece un interruptor **"Mantener pantalla encendida"** durante escucha/shadowing + modo silencioso táctil para transporte.
7. **Estrategia de firma del `.apk` en GitHub Actions:** el workflow lee el keystore desde GitHub Secrets (`ANDROID_KEYSTORE_BASE64`, `ANDROID_KEYSTORE_PASSWORD`, `ANDROID_KEY_ALIAS`, `ANDROID_KEY_PASSWORD`) para firmar un `app-release.apk` con identidad estable (conservar progreso al actualizar). Si esos secrets aún no existen en la primera corrida, genera igualmente un `app-debug.apk` descargable (y avisa claramente que conviene configurar el keystore antes de acumular semanas de progreso).
8. **Esquema de progreso migrable (`version: 2` compatible con `version: 1`):** almacena estado SM-2 indexado por `cardId` (desacoplado del catálogo estático de categorías), `categoriasSrsActivas`, `limiteNuevasDiarias` (10 por defecto), `modoProgresivoCandados` (`false` por defecto), `recordatorios` (2 horarios + activo/inactivo) y `mantenerPantallaEncendida`, migrando automáticamente cualquier respaldo `version: 1`.

---

## 6. Arquitectura sobre el proyecto existente

```text
Engles/
├── .github/
│   └── workflows/
│       └── build-android-apk.yml        # Compila y valida todo + genera .apk descargable
├── contenido/
│   ├── mes-01/
│   │   ├── semana-01..04/               # 20 sesiones + 4 exámenes (existentes)
│   │   ├── examen-etapa-1.md            # Examen Etapa 1 (existente)
│   │   └── srs-categorias/              # 8 archivos .md de categorías SRS (~104 tarjetas)
│   └── plantillas/
│       ├── plantilla-srs-categoria.md   # Plantilla para categorías SRS de Mes 2 y 3
│       └── ...
└── visor/
    ├── capacitor.config.ts              # Configuración Capacitor (appId personal, webDir: dist)
    ├── android/                         # Proyecto Android nativo generado por Capacitor
    ├── scripts/
    │   ├── markdown-parser-core.mjs     # Extendido para parsear y validar srs-categorias/*.md
    │   └── sync-content.mjs             # Compila sesiones + exámenes + categorías SRS en curriculum.json
    └── src/
        ├── lib/
        │   ├── platform.ts              # Puente limpio Android nativo ↔ Web PC
        │   ├── reminders.ts             # Programación de recordatorios locales (Android + estado)
        │   ├── nativeAudio.ts           # TTS nativo Android + fallback Web Speech API
        │   ├── nativeRecorder.ts        # Grabación nativa Android + fallback MediaRecorder
        │   ├── storage.ts               # Persistencia Capacitor Preferences + fallback localStorage
        │   └── srs.ts                   # Extendido con categorías SRS, activación y modo ráfaga
        └── components/
            ├── QuickCommuteView.tsx     # Modo Tiempos Muertos (5–10m: Ráfaga SRS + Silencioso/Audífonos)
            ├── SrsDeckView.tsx          # Categorías SRS visibles + repaso + Sentence Mining + Anki .tsv
            ├── SettingsView.tsx         # Recordatorios, voz Android, pantalla encendida, candados, backups
            └── MobileBottomNav.tsx      # Navegación inferior con pulgar (Hoy · Rápido · SRS · Ruta · Ajustes)
```

### Mapa de pantallas en Android (navegación inferior)
1. **Hoy (`DashboardView`):** tarjeta rápida destacada **"🚌 Modo tiempos muertos (5–10 min)"** + tarjeta principal **"📖 Continuar sesión de hoy"** + resumen de progreso (días, exámenes, tarjetas SRS pendientes hoy).
2. **Rápido (`QuickCommuteView`):**
   - *Ráfaga SRS (10 tarjetas):* botones grandes para el pulgar, reproducción automática opcional al pasar tarjeta (ideal con audífonos).
   - *Modo Audífonos / Silencioso:* selector de categoría o día para escuchar frases/diálogos en bucle con pausa + **Mini-quiz táctil de 5 preguntas** (escuchar y tocar significado o armar *chunks* con el pulgar, cero micrófono obligatorio).
3. **SRS (`SrsDeckView`):**
   - Cuadrícula de las **8 categorías pre-creadas** (+ *Mis frases*), mostrando cantidad de tarjetas, cuántas vencen hoy, etiqueta de avance sugerido, botón **Practicar categoría ahora** y toggle **Activa en mi repaso diario**.
   - Repaso global diario SRS + formulario rápido de *Sentence Mining* + **Exportar a Anki (.tsv)**.
4. **Ruta (`RoadmapView` / vista de 12 semanas):** las 4 semanas del Mes 1 con sus 20 sesiones, 4 exámenes semanales, Examen de Etapa 1 y la hoja de ruta planificada de Semanas 5–12.
5. **Ajustes (`SettingsView`):**
   - **Recordatorios locales:** activar/desactivar, elegir hasta 2 horas (ej. `07:30` y `19:30`), botón **"Probar notificación ahora"** y estado del permiso de Android.
   - **Audio y pantalla:** selector de voz en inglés del teléfono + botón de prueba + guía rápida para descargar voz offline de Android + interruptor **"Mantener pantalla encendida"**.
   - **Progresión:** interruptor **"Bloquear categorías futuras hasta completar su día"** *(desactivado por defecto — todo disponible)*.
   - **Datos y método:** Exportar/Importar respaldo JSON (compartible en Android), Exportar Anki `.tsv` y acceso a la **Guía de método**.

---

## 7. Qué se deja al constructor

- Selección exacta de versiones compatibles de los plugins de Capacitor (`@capacitor/core`, `@capacitor/android`, `@capacitor/local-notifications`, `@capacitor/preferences`, `@capacitor/filesystem`, `@capacitor/share`, `@capacitor-community/text-to-speech`, `@capacitor-community/keep-awake` y plugin de grabación nativa para Android) y verificación de compatibilidad con Gradle / Android SDK del runner de GitHub Actions.
- Diseño del ícono adaptativo y splash screen de Android respetando `.interface-design/system.md` (papel cálido `#F7F4EE`, tinta `#1F2421`, acento terracota `#B84A24`).
- Redacción detallada de las 8 categorías SRS del Mes 1 (~104 tarjetas de oraciones completas naturales con `en`, `es`, `pron`, `linking` y `nota`, evitando duplicados vacíos).
- Validación TDD de todo lo nuevo: parser e integridad de las 8 categorías SRS, migración de progreso `v1 → v2`, lógica de cola SRS por categorías activas y modo ráfaga, generación de mini-quizzes táctiles de Tiempos Muertos, programación de recordatorios y pruebas de UI móvil/escritorio.
- Verificación de la configuración del workflow de GitHub Actions (sintaxis YAML, pasos de `sync-content`, pruebas, `vite build`, `cap sync android` y compilación Gradle `./gradlew assembleRelease` / `assembleDebug`).
