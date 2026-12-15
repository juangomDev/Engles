# Guía de Formato para Añadir Mes 2 y Mes 3

El visor web lee automáticamente todo lo que exista dentro de `contenido/mes-XX/`. Puedes agregar semanas y meses nuevos sin tocar el código del visor siguiendo estos pasos:

## 1. Crear la carpeta de la nueva semana
Por ejemplo, para la Semana 5 (Mes 2):
- Crea `contenido/mes-02/semana-05/`
- Copia `contenido/plantillas/plantilla-sesion.md` como `dia-01.md` hasta `dia-05.md`.
- Copia `contenido/plantillas/plantilla-examen.md` como `examen-semanal.md`.
- Crea la carpeta `contenido/mes-02/srs-categorias/` y copia `contenido/plantillas/plantilla-srs-categoria.md` para añadir tus categorías SRS del Mes 2 (ej. `cat-09-pasado.md`).
- Al cerrar el Mes 2, agrega `contenido/mes-02/examen-etapa-2.md` con `tipo: etapa`.

## 2. Activar la semana en la hoja de ruta
Abre `contenido/hoja-de-ruta.md`, busca `### Semana 5` y cambia:
- `- **DISPONIBLE:** no` → `- **DISPONIBLE:** si`

## 3. Reglas importantes que valida el compilador
- Todo archivo necesita cabecera YAML válida entre líneas `---`.
- **Sesiones (`dia-XX.md`):**
  - `id` único con formato `m<mes>-s<semana>-d<dia>` (ej. `m2-s5-d1`).
  - Cada frase en Calentamiento, Chunks y Guion debe llevar **ES** y **PRON**.
  - Al menos un chunk o línea del guion debe incluir **LINKING**.
  - Marca entre 3 y 5 líneas seguidas del guion con `` `[SHADOWING]` `` para habilitar el botón de bucle de 15–30 s.
  - Incluye al menos 1 variación rápida, 1 plantilla de producción y 2 retos en **Piensa en inglés hoy**.
- **Exámenes (`examen-semanal.md` / `examen-etapa-X.md`):**
  - `peso_auditiva + peso_practica + peso_oral` debe sumar exactamente `100`.
  - En preguntas de opción múltiple marca exactamente una opción con `` `[*]` ``.
  - En `ordenar_bloques`, `ORDEN` y `DESORDEN` deben contener exactamente los mismos bloques separados por `|`.
  - Cada `REPASAR_DIA` debe coincidir con el `id` de una sesión existente.

## 4. Sincronizar y recompilar el visor
Ejecuta desde la raíz del proyecto:

```powershell
npm --prefix visor run build
```

Si falta algún campo o hay un error tipográfico, el validador te dirá exactamente qué archivo y qué campo corregir. Si todo está correcto, abre `iniciar-estudio.bat` y tu nuevo mes aparecerá automáticamente.
