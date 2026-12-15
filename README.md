# Estudio de Inglés · App Híbrida para Android y Plan de Estudios Personal

Sistema personal e híbrido para aprender a **comunicarte en inglés practicando solo**, diseñado con un flujo simple:
- **En tu PC (Windows 11):** actualizas, editas o agregas sesiones, exámenes y categorías SRS en archivos Markdown limpios (`contenido/`).
- **En tu teléfono Android (100% offline, sin HTTP/HTTPS):** estudias en tus **tiempos muertos y traslados** (5–10 min con una mano y audífonos) o haces tu **sesión diaria completa de 1 hora**, con **recordatorios locales**, **8 categorías SRS pre-creadas (~104 tarjetas) todas disponibles sin bloqueos**, voz nativa offline, grabación de micrófono y guardado permanente.

---

## 1. Cómo generar e instalar la app en tu Android (sin instalar Android Studio en PC)

Cada vez que haces `git push` a GitHub (o lanzas el flujo manualmente), **GitHub Actions** valida tus Markdown, corre todas las pruebas y compila tu `.apk` gratis:

1. Sube tus cambios a GitHub (`git push`).
2. Espera ~2 minutos a que termine la compilación en **Actions → Compilar APK Android (Estudio de Inglés)**.
3. En tu teléfono Android abre la sección **Releases** de tu repositorio (o el enlace directo `https://github.com/juangomDev/Engles/releases/latest/download/estudio-ingles-android.apk` si tu repo es público) y toca **`estudio-ingles-android.apk`** directamente — **sin `.zip` ni descomprimir**.
4. Toca el archivo descargado y pulsa **Instalar / Actualizar** *(la primera vez Android pedirá habilitar "Instalar apps de fuentes desconocidas" para tu navegador)*.

> **¡Listo!** Una vez instalado, no necesitas internet, servidores ni navegador para estudiar cada día.

---

## 2. Importante: firma fija del `.apk` (para actualizar con Mes 2 sin perder tu progreso)

Si aún no configuras una firma fija, GitHub Actions genera un `.apk` de prueba (`debug`) que funciona perfecto para probar hoy. **Antes de acumular varias semanas de progreso en tu teléfono**, configura una sola vez tu clave personal en GitHub Secrets para que cada actualización instale *encima* conservando todo tu progreso SRS y exámenes:

1. Genera tu archivo `release.keystore` una sola vez (puedes hacerlo en cualquier PC con Java o desde GitHub Codespaces / Cloud Shell):
   ```bash
   keytool -genkey -v -keystore release.keystore -alias engles -keyalg RSA -keysize 2048 -validity 10000
   ```
2. Convierte el archivo a Base64:
   - En Linux/macOS/Git Bash: `base64 -w 0 release.keystore`
   - En PowerShell (Windows): `[Convert]::ToBase64String([IO.File]::ReadAllBytes("release.keystore")) | Set-Clipboard`
3. En tu repo de GitHub ve a **Settings → Secrets and variables → Actions → New repository secret** y agrega estos 4 secretos:
   - `ANDROID_KEYSTORE_BASE64`: el texto Base64 del paso anterior
   - `ANDROID_KEYSTORE_PASSWORD`: contraseña del keystore
   - `ANDROID_KEY_ALIAS`: `engles`
   - `ANDROID_KEY_PASSWORD`: contraseña de la clave
4. Vuelve a ejecutar **Actions → Compilar APK Android → Run workflow** e instala ese `.apk` firmado en tu teléfono. Desde entonces todas tus actualizaciones futuras conservarán tus datos intactos *(y además tienes respaldo manual `.json` en **Ajustes**)*.

---

## 3. Consejos de uso en tu teléfono Android

- **Recordatorios diarios offline:** entra a la pestaña **Ajustes** → activa **Recordatorios diarios SRS** → elige hasta 2 horarios (por ejemplo, tu traslado de ida y tu traslado de vuelta) y pulsa **Probar notificación ahora**.
- **Voces en inglés offline más naturales en Android:** si la voz suena robótica o falta inglés sin internet, abre **Ajustes de Android → Administración general / Sistema → Idioma → Salida de texto a voz** (o pulsa **Abrir voces de Android** dentro de Ajustes de la app) y descarga el paquete offline **Inglés (Estados Unidos)** en *Servicios de voz de Google*.
- **Modo tiempos muertos (pestaña `Rápido`):**
  - **Ráfaga SRS (5 min):** 10 tarjetas con botones grandes para el pulgar y audio automático opcional por audífonos.
  - **Escucha en bucle / Mini-quiz silencioso:** repasa cualquier categoría con audífonos sin necesidad de hablar en voz alta en público.
- **Todo disponible sin bloqueos:** las 8 categorías SRS del Mes 1, las 20 sesiones y los 5 exámenes están abiertos desde el Día 1. Si más adelante quieres activar candados progresivos, en **Ajustes** tienes el interruptor opcional.

---

## 4. Cómo abrir también en tu PC (Windows 11)

Si quieres revisar el contenido o imprimir guiones desde tu computadora:
1. Haz doble clic en **`iniciar-estudio.bat`** (abre `http://localhost:4173`, priorizando Microsoft Edge por sus voces *Natural* en inglés).

---

## 5. Estructura del proyecto y cómo añadir Mes 2 y Mes 3

```text
Engles/
├── .github/workflows/build-android-apk.yml   # Compilación automática del .apk en GitHub
├── iniciar-estudio.bat                       # Lanzador local en 1 clic para Windows
├── plan-de-estudios/
│   ├── ruta-12-semanas.md                    # Plan maestro completo (Meses 1, 2 y 3)
│   └── guia-practica-solo.md                 # Método 10/15/20/15: SRS, input, shadowing y output
├── contenido/
│   ├── hoja-de-ruta.md                       # Mapa de 12 semanas
│   ├── mes-01/
│   │   ├── semana-01..04/                    # 20 sesiones diarias + 4 exámenes semanales
│   │   ├── examen-etapa-1.md                 # Examen integrador del Mes 1 (5 turnos)
│   │   └── srs-categorias/                   # 8 categorías SRS pre-creadas (104 tarjetas)
│   └── plantillas/                           # Plantillas listas para Mes 2 y Mes 3
└── visor/                                    # App React + TS + Vite + Capacitor Android + Vitest
```

Para añadir nuevos módulos desde tu PC, sigue [contenido/plantillas/guia-formato.md](contenido/plantillas/guia-formato.md), valida localmente con `npm --prefix visor test` y sube los cambios con `git push`: GitHub compilará automáticamente tu nuevo `.apk`.

## Comandos útiles (PC)

```powershell
npm --prefix visor run sync-content   # Valida Markdown (sesiones, exámenes y categorías SRS)
npm --prefix visor test               # Ejecuta las pruebas automáticas (TDD e integridad)
npm --prefix visor run build          # Sincroniza contenido + typecheck + build web
npm --prefix visor run cap:sync       # Compila y sincroniza assets en visor/android/
```
