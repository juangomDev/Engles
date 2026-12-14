# Estudio de Inglés · Plan de Estudios, Guiones de Práctica y Exámenes

Sistema personal e híbrido para aprender a **comunicarte en inglés practicando solo 1 hora al día**, desde un nivel básico sin hablar (**A1 práctico**) hacia conversaciones cotidianas reales (**A2 / B1 inicial**).

Combina **archivos Markdown limpios e imprimibles** con un **visor web local 100% offline y gratis** que agrega audio normal/lento, repetición espaciada (SRS tipo Anki), *Sentence Mining* personal, modo *shadowing* en bucle (15–30 s), grabación de tu propia voz y exámenes autocalificables.

---

## Cómo abrir tu sesión cada día (Windows 11)

1. Haz doble clic en **`iniciar-estudio.bat`**.
2. Se abrirá automáticamente en tu navegador local (priorizando **Microsoft Edge** para aprovechar las voces gratuitas *Natural* en inglés).
3. Pulsa **"Continuar hoy →"** para seguir tu rutina diaria de **60 minutos (`10 / 15 / 20 / 15`)**.
4. Cuando termines de estudiar, cierra la ventana negra de la consola.

---

## Estructura del proyecto

```text
Engles/
├── iniciar-estudio.bat               # Lanzador diario en 1 clic para Windows
├── plan-de-estudios/
│   ├── ruta-12-semanas.md            # Plan maestro completo (Meses 1, 2 y 3)
│   └── guia-practica-solo.md         # Método 10/15/20/15: SRS, input 80-90%, shadowing y output
├── contenido/
│   ├── hoja-de-ruta.md               # Mapa de 12 semanas que lee el visor
│   ├── mes-01/
│   │   ├── semana-01/                # 5 sesiones diarias (dia-01..05.md) + examen-semanal.md
│   │   ├── semana-02/                # 5 sesiones diarias + examen-semanal.md
│   │   ├── semana-03/                # 5 sesiones diarias + examen-semanal.md
│   │   ├── semana-04/                # 5 sesiones diarias + examen-semanal.md
│   │   └── examen-etapa-1.md         # Examen integrador del Mes 1 (simulación 5 turnos)
│   └── plantillas/
│       ├── plantilla-sesion.md       # Plantilla lista para redactar Mes 2 y Mes 3
│       ├── plantilla-examen.md       # Plantilla de exámenes para Mes 2 y Mes 3
│       └── guia-formato.md           # Reglas para añadir módulos sin tocar el visor
└── visor/                            # Aplicación local (Vite + React + TS + pruebas Vitest)
```

---

## Voces en inglés más naturales en Windows 11

- **Opción recomendada (gratis):** abre el visor en **Microsoft Edge** y selecciona una voz **Microsoft Aria / Guy / Jenny Online (Natural) - English (United States)** en la barra superior. Suenan mucho más naturales y reflejan mejor los *linking sounds* al hacer *shadowing*.
- **Si trabajas sin internet y no aparece voz en inglés:**
  1. Abre **Configuración de Windows → Hora e idioma → Voz**.
  2. Pulsa **Agregar voces**, busca **Inglés (Estados Unidos)** y agrégala.
  3. Reinicia el navegador y elige la voz en el visor.

---

## Respaldo de progreso, impresión y Anki

- **Respaldo local:** tu avance se guarda automáticamente en el navegador. En el inicio del visor tienes botones para **Exportar progreso (.json)** e **Importar progreso**.
- **Anki:** en **Repaso SRS y Mis frases** (o en el inicio) puedes pulsar **Exportar a Anki (.tsv)** para importar todas tus tarjetas (del curso + *Sentence Mining*) a Anki en PC o celular.
- **Imprimir apuntes/guiones:** puedes imprimir cualquier archivo `.md` directamente o usar el botón **🖨 Imprimir guion** dentro de cualquier sesión diaria.

---

## Cómo añadir Mes 2 y Mes 3 cuando termines el Mes 1

Sigue los pasos de [contenido/plantillas/guia-formato.md](contenido/plantillas/guia-formato.md) y luego ejecuta:

```powershell
npm --prefix visor run build
```

## Comandos de verificación (desarrollo)

```powershell
npm --prefix visor run sync-content   # Valida los Markdown y regenera curriculum.json
npm --prefix visor test               # Ejecuta todas las pruebas unitarias, integridad y UI
npm --prefix visor run build          # Sincroniza contenido + typecheck + build local
npm --prefix visor run serve          # Sirve visor/dist en http://localhost:4173
```
