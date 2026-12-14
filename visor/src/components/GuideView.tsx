export function GuideView() {
  return (
    <div className="stack-lg">
      <div className="card stack-md">
        <span className="eyebrow">Método de 1 hora al día practicando solo</span>
        <h1>Cómo aprovechar cada sesión y soltar la lengua</h1>
        <p className="hero-desc">
          Tu plan combina repetición espaciada (SRS), input comprensible graduado al 80–90%,
          bloques léxicos (chunks), shadowing con linking sounds y producción activa sin traductor.
        </p>

        <div className="chunk-grid">
          <div className="card-subtle stack-sm">
            <h3>1. Repaso SRS (10 min)</h3>
            <p className="spanish-line">
              Escucha cada oración completa antes de ver el significado. Califica con honestidad
              (Otra vez / Difícil / Bien / Fácil): el visor calcula cuándo volver a mostrártela
              justo antes de olvidarla.
            </p>
          </div>
          <div className="card-subtle stack-sm">
            <h3>2. Input comprensible + Chunks (15 min)</h3>
            <p className="spanish-line">
              Escucha primero el guion completo sin leer el español para captar el 80–90% por
              contexto. Luego estudia los chunks con sus linking sounds (cómo se pegan palabras).
            </p>
          </div>
          <div className="card-subtle stack-sm">
            <h3>3. Guion y Shadowing (20 min)</h3>
            <p className="spanish-line">
              Sigue el ciclo en orden: 1) Repite línea a línea con pausa → 2) Activa Shadowing en
              bucle (15–30 s) imitando ritmo y pausas → 3) Oculta el inglés y practica Rol A/B →
              4) Grábate y compárate con el modelo.
            </p>
          </div>
          <div className="card-subtle stack-sm">
            <h3>4. Output activo sin traductor (15 min)</h3>
            <p className="spanish-line">
              Escribe y graba frases sobre tu vida real sin abrir traductor en tiempo real. Cada
              palabra que te falte guárdala al instante en Mis frases (Sentence Mining) para
              repasarla mañana en SRS.
            </p>
          </div>
        </div>
      </div>

      <div className="card stack-md">
        <h2>Voces en inglés más naturales en Windows 11</h2>
        <p className="spanish-line">
          Para que el shadowing tenga entonación y linking sounds muy cercanos a un hablante nativo:
        </p>
        <ol className="stack-sm spanish-line">
          <li>
            <strong>Usa Microsoft Edge (recomendado):</strong> incluye gratis las voces{' '}
            <em>Microsoft Aria / Guy / Jenny Online (Natural) - English (United States)</em>. El
            lanzador <code>iniciar-estudio.bat</code> abre Edge automáticamente si está instalado.
          </li>
          <li>
            <strong>Si no ves ninguna voz en inglés:</strong> abre{' '}
            <strong>Configuración de Windows → Hora e idioma → Voz → Administrar voces → Agregar voces</strong>{' '}
            y añade <strong>Inglés (Estados Unidos)</strong>. Luego reinicia el navegador.
          </li>
          <li>
            <strong>Regla de exámenes:</strong> cada semana cierra con un examen real (35% audio,
            35% respuestas prácticas, 30% reto oral). Apruebas con <strong>≥ 80% total</strong> y{' '}
            <strong>≥ 70% oral</strong>; si falta puntaje, el visor te marca exactamente qué días
            repetir.
          </li>
        </ol>
      </div>
    </div>
  );
}
