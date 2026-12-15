import { VoiceRecorder } from 'capacitor-voice-recorder';
import { isNativePlatform } from './platform';

export function isRecordingSupported(): boolean {
  if (isNativePlatform()) return true;
  return (
    typeof window !== 'undefined' &&
    typeof navigator !== 'undefined' &&
    Boolean(navigator.mediaDevices?.getUserMedia) &&
    typeof MediaRecorder !== 'undefined'
  );
}

export interface ActiveRecordingHandle {
  stop: () => Promise<string>;
}

export async function startVoiceRecording(): Promise<ActiveRecordingHandle> {
  if (!isRecordingSupported()) {
    throw new Error(
      'Tu dispositivo no permite grabar audio aquí. Puedes practicar en voz alta igualmente.'
    );
  }

  if (isNativePlatform()) {
    const perm = await VoiceRecorder.hasAudioRecordingPermission();
    if (!perm.value) {
      const req = await VoiceRecorder.requestAudioRecordingPermission();
      if (!req.value) {
        throw new Error('Permiso de micrófono denegado.');
      }
    }
    await VoiceRecorder.startRecording();
    return {
      stop: async () => {
        const result = await VoiceRecorder.stopRecording();
        const mime = result.value.mimeType || 'audio/aac';
        const base64 = result.value.recordDataBase64 ?? '';
        return `data:${mime};base64,${base64}`;
      },
    };
  }

  const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
  const chunks: Blob[] = [];
  const recorder = new MediaRecorder(stream);

  recorder.ondataavailable = (event) => {
    if (event.data.size > 0) {
      chunks.push(event.data);
    }
  };

  recorder.start();

  return {
    stop: () =>
      new Promise<string>((resolve) => {
        recorder.onstop = () => {
          for (const track of stream.getTracks()) {
            track.stop();
          }
          const blob = new Blob(chunks, { type: recorder.mimeType || 'audio/webm' });
          resolve(URL.createObjectURL(blob));
        };
        if (recorder.state !== 'inactive') {
          recorder.stop();
        } else {
          for (const track of stream.getTracks()) {
            track.stop();
          }
          const blob = new Blob(chunks, { type: 'audio/webm' });
          resolve(URL.createObjectURL(blob));
        }
      }),
  };
}
