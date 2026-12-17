import { useEffect, useRef, useState } from 'react';
import {
  isRecordingSupported,
  startVoiceRecording,
  type ActiveRecordingHandle,
} from '../lib/recorder';
import { MicIcon, PlayIcon, VolumeIcon } from './AppIcons';

interface VoiceRecorderControlProps {
  label?: string;
  onPlayModel?: () => void;
}

export function VoiceRecorderControl({
  label = 'Grabar mi voz',
  onPlayModel,
}: VoiceRecorderControlProps) {
  const supported = isRecordingSupported();
  const [recording, setRecording] = useState(false);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const handleRef = useRef<ActiveRecordingHandle | null>(null);
  const urlRef = useRef<string | null>(null);

  useEffect(() => {
    return () => {
      if (urlRef.current?.startsWith('blob:')) {
        URL.revokeObjectURL(urlRef.current);
      }
    };
  }, []);

  async function handleToggleRecording() {
    setErrorMsg(null);
    if (recording && handleRef.current) {
      const nextUrl = await handleRef.current.stop();
      handleRef.current = null;
      if (urlRef.current?.startsWith('blob:')) URL.revokeObjectURL(urlRef.current);
      urlRef.current = nextUrl;
      setAudioUrl(nextUrl);
      setRecording(false);
      return;
    }

    try {
      const active = await startVoiceRecording();
      handleRef.current = active;
      setRecording(true);
    } catch {
      setErrorMsg(
        'No se pudo acceder al micrófono (puedes seguir practicando en voz alta igualmente).'
      );
      setRecording(false);
    }
  }

  function handlePlayMine() {
    if (!audioUrl) return;
    const audio = new Audio(audioUrl);
    void audio.play();
  }

  return (
    <div className="recorder-inline">
      {supported ? (
        <button
          type="button"
          className={recording ? 'btn btn-danger-soft btn-sm' : 'btn btn-soft btn-sm'}
          onClick={handleToggleRecording}
        >
          {recording ? (
            <>
              <span className="recording-dot" aria-hidden="true" /> Detener grabación
            </>
          ) : (
            <>
              <MicIcon size={14} /> {label}
            </>
          )}
        </button>
      ) : (
        <span className="note-line">
          Micrófono no disponible aquí · practica en voz alta sin bloqueo
        </span>
      )}

      {audioUrl ? (
        <button type="button" className="btn btn-secondary btn-sm" onClick={handlePlayMine}>
          <PlayIcon size={13} /> Escuchar mi voz
        </button>
      ) : null}

      {onPlayModel ? (
        <button type="button" className="btn btn-soft btn-sm" onClick={onPlayModel}>
          <VolumeIcon size={14} /> Escuchar modelo
        </button>
      ) : null}

      {errorMsg ? <span className="note-line">{errorMsg}</span> : null}
    </div>
  );
}
