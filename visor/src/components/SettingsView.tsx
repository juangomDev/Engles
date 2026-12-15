import { useRef, useState, type ChangeEvent } from 'react';
import { isNativeAndroid } from '../lib/platform';
import { sendTestNotificationNow, syncNativeReminders } from '../lib/reminders';
import { openAndroidTtsSettings, speechController } from '../lib/speech';
import type { ReminderSettings, ThemeMode, UserProgress } from '../types/progress';

interface SettingsViewProps {
  progress: UserProgress;
  dueCount: number;
  englishVoices: SpeechSynthesisVoice[];
  selectedVoice: SpeechSynthesisVoice | null;
  onUpdateProgress: (updater: (prev: UserProgress) => UserProgress) => void;
  onExportJson: () => void;
  onImportJson: (jsonText: string) => void;
  onExportAnki: () => void;
  onOpenGuide: () => void;
}

export function SettingsView({
  progress,
  dueCount,
  englishVoices,
  selectedVoice,
  onUpdateProgress,
  onExportJson,
  onImportJson,
  onExportAnki,
  onOpenGuide,
}: SettingsViewProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [reminderStatus, setReminderStatus] = useState<string | null>(null);
  const [backupNotice, setBackupNotice] = useState<{ tone: 'sage' | 'crimson'; text: string } | null>(
    null
  );

  const isAndroid = isNativeAndroid();

  async function saveReminderChanges(next: ReminderSettings) {
    onUpdateProgress((prev) => ({ ...prev, recordatorios: next }));
    const outcome = await syncNativeReminders(next, dueCount);
    setReminderStatus(outcome.message);
  }

  async function handleTestReminder() {
    const outcome = await sendTestNotificationNow();
    setReminderStatus(outcome.message);
  }

  function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        onImportJson(String(reader.result ?? ''));
        setBackupNotice({ tone: 'sage', text: 'Respaldo importado y aplicado correctamente.' });
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'No se pudo importar el archivo.';
        setBackupNotice({ tone: 'crimson', text: msg });
      } finally {
        if (fileInputRef.current) fileInputRef.current.value = '';
      }
    };
    reader.readAsText(file);
  }

  return (
    <div className="stack-lg">
      <header className="stack-sm">
        <span className="eyebrow">Personalización local · 100% offline</span>
        <h1>Ajustes y recordatorios</h1>
        <p className="spanish-line">
          Configura tus recordatorios de tiempos muertos, voz en inglés, modo nocturno y respaldos.
        </p>
      </header>

      {/* Reminders Section */}
      <section className="card stack-md">
        <div>
          <h2>Recordatorios locales (Repaso SRS)</h2>
          <p className="section-sub">
            Notificaciones 100% locales en tu Android sin depender de internet ni servidores.
          </p>
        </div>

        <label className="toggle-row">
          <span>
            <strong>Activar recordatorios diarios SRS</strong>
            <br />
            <span className="note-line">Te avisa en tus tiempos de traslado o descanso.</span>
          </span>
          <input
            type="checkbox"
            checked={progress.recordatorios.activo}
            onChange={(e) =>
              void saveReminderChanges({
                ...progress.recordatorios,
                activo: e.target.checked,
              })
            }
          />
        </label>

        <div className="chunk-grid">
          <label className="field-label">
            Primer horario diario (ej. mañana / traslado)
            <input
              type="time"
              className="field-input"
              value={progress.recordatorios.hora1}
              onChange={(e) =>
                void saveReminderChanges({
                  ...progress.recordatorios,
                  hora1: e.target.value,
                })
              }
            />
          </label>
          <label className="field-label">
            Segundo horario diario (opcional)
            <input
              type="time"
              className="field-input"
              value={progress.recordatorios.hora2 ?? ''}
              onChange={(e) =>
                void saveReminderChanges({
                  ...progress.recordatorios,
                  hora2: e.target.value || null,
                })
              }
            />
          </label>
        </div>

        <div className="toolbar-group">
          <button
            type="button"
            className="btn btn-primary btn-sm"
            onClick={() => void saveReminderChanges(progress.recordatorios)}
          >
            Guardar recordatorios
          </button>
          <button type="button" className="btn btn-secondary btn-sm" onClick={handleTestReminder}>
            Probar notificación ahora
          </button>
        </div>

        {reminderStatus ? (
          <div className="notice-banner notice-ochre" role="status">
            <span>{reminderStatus}</span>
          </div>
        ) : null}
      </section>

      {/* Voice & Screen Section */}
      <section className="card stack-md">
        <div>
          <h2>Audio en inglés y pantalla</h2>
          <p className="section-sub">
            En Android usa el motor de voz offline del teléfono (Servicios de voz de Google).
          </p>
        </div>

        {englishVoices.length > 0 ? (
          <div className="stack-sm">
            <label className="field-label">
              Voz en inglés
              <select
                className="field-input"
                value={selectedVoice?.name ?? ''}
                onChange={(e) =>
                  onUpdateProgress((prev) => ({
                    ...prev,
                    preferenciasAudio: {
                      ...prev.preferenciasAudio,
                      voiceName: e.target.value || null,
                    },
                  }))
                }
              >
                {englishVoices.map((v) => (
                  <option key={`${v.name}-${v.lang}`} value={v.name}>
                    {v.name} ({v.lang})
                  </option>
                ))}
              </select>
            </label>
            <div className="toolbar-group">
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() =>
                  speechController.speakText(
                    'Hi! Ready for five minutes of English practice?',
                    1.0,
                    selectedVoice
                  )
                }
              >
                ▶ Probar voz
              </button>
              {isAndroid ? (
                <button
                  type="button"
                  className="btn btn-soft btn-sm"
                  onClick={() => void openAndroidTtsSettings()}
                >
                  Abrir voces de Android
                </button>
              ) : null}
            </div>
          </div>
        ) : (
          <div className="notice-banner notice-ochre">
            <span>
              Si no escuchas inglés offline en Android: abre{' '}
              <strong>Ajustes → Administración general / Sistema → Idioma → Salida de texto a voz</strong>{' '}
              y descarga <strong>Inglés (Estados Unidos)</strong>.
            </span>
          </div>
        )}

        <label className="toggle-row">
          <span>
            <strong>Mantener pantalla encendida al estudiar</strong>
            <br />
            <span className="note-line">
              Evita que la pantalla se apague mientras escuchas guiones o haces shadowing.
            </span>
          </span>
          <input
            type="checkbox"
            checked={progress.mantenerPantallaEncendida}
            onChange={(e) =>
              onUpdateProgress((prev) => ({
                ...prev,
                mantenerPantallaEncendida: e.target.checked,
              }))
            }
          />
        </label>
      </section>

      {/* Theme, SRS Pacing, and Optional Locks */}
      <section className="card stack-md">
        <h2>Apariencia y ritmo SRS</h2>

        <div className="chunk-grid">
          <label className="field-label">
            Tema visual
            <select
              className="field-input"
              value={progress.tema}
              onChange={(e) =>
                onUpdateProgress((prev) => ({
                  ...prev,
                  tema: e.target.value as ThemeMode,
                }))
              }
            >
              <option value="sistema">Automático según el teléfono</option>
              <option value="claro">Claro (papel cálido)</option>
              <option value="oscuro">Oscuro cálido (traslados de noche)</option>
            </select>
          </label>

          <label className="field-label">
            Tope de tarjetas SRS nuevas por día
            <select
              className="field-input"
              value={String(progress.limiteNuevasDiarias)}
              onChange={(e) =>
                onUpdateProgress((prev) => ({
                  ...prev,
                  limiteNuevasDiarias: Number(e.target.value),
                }))
              }
            >
              <option value="5">5 nuevas/día (muy ligero)</option>
              <option value="10">10 nuevas/día (recomendado)</option>
              <option value="15">15 nuevas/día (intenso)</option>
              <option value="20">20 nuevas/día (máximo)</option>
            </select>
          </label>
        </div>

        <label className="toggle-row">
          <span>
            <strong>Activar candados progresivos en categorías SRS</strong>
            <br />
            <span className="note-line">
              Desactivado por defecto para que tengas todo disponible desde hoy. Si lo activas, cada
              categoría espera a que completes su día sugerido.
            </span>
          </span>
          <input
            type="checkbox"
            checked={progress.modoProgresivoCandados}
            onChange={(e) =>
              onUpdateProgress((prev) => ({
                ...prev,
                modoProgresivoCandados: e.target.checked,
              }))
            }
          />
        </label>
      </section>

      {/* Data, Anki & Method Guide */}
      <section className="card stack-md">
        <h2>Respaldo de progreso y guía</h2>
        <p className="note-line">
          Tu progreso se guarda de forma permanente en tu dispositivo. Puedes exportar una copia
          JSON o llevar tus tarjetas a Anki cuando quieras.
        </p>

        <div className="toolbar-group">
          <button type="button" className="btn btn-secondary btn-sm" onClick={onExportJson}>
            Exportar progreso (.json)
          </button>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => fileInputRef.current?.click()}
          >
            Importar respaldo (.json)
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="application/json,.json"
            style={{ display: 'none' }}
            onChange={handleFileChange}
          />
          <button type="button" className="btn btn-soft btn-sm" onClick={onExportAnki}>
            Exportar todo a Anki (.tsv)
          </button>
          <button type="button" className="btn btn-soft btn-sm" onClick={onOpenGuide}>
            📖 Ver guía de método
          </button>
        </div>

        {backupNotice ? (
          <div
            className={
              backupNotice.tone === 'sage'
                ? 'notice-banner notice-sage'
                : 'notice-banner notice-crimson'
            }
            role="status"
          >
            <span>{backupNotice.text}</span>
          </div>
        ) : null}
      </section>
    </div>
  );
}
