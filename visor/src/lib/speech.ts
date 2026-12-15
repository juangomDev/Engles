import { TextToSpeech } from '@capacitor-community/text-to-speech';
import { isNativeAndroid, isNativePlatform } from './platform';

let cachedFullVoices: SpeechSynthesisVoice[] = [];

export function isSpeechSupported(): boolean {
  if (isNativePlatform()) return true;
  return typeof window !== 'undefined' && 'speechSynthesis' in window;
}

export async function loadAvailableVoices(): Promise<SpeechSynthesisVoice[]> {
  if (isNativePlatform()) {
    try {
      const result = await TextToSpeech.getSupportedVoices();
      cachedFullVoices = (result.voices ?? []) as unknown as SpeechSynthesisVoice[];
      return cachedFullVoices;
    } catch {
      return [];
    }
  }
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    cachedFullVoices = window.speechSynthesis.getVoices();
    return cachedFullVoices;
  }
  return [];
}

export async function openAndroidTtsSettings(): Promise<boolean> {
  if (!isNativeAndroid()) return false;
  try {
    await TextToSpeech.openInstall();
    return true;
  } catch {
    return false;
  }
}

export function getEnglishVoices(allVoices?: SpeechSynthesisVoice[]): SpeechSynthesisVoice[] {
  const list =
    allVoices ??
    (isNativePlatform()
      ? cachedFullVoices
      : typeof window !== 'undefined' && 'speechSynthesis' in window
        ? window.speechSynthesis.getVoices()
        : []);
  return list.filter((voice) => voice.lang.toLowerCase().startsWith('en'));
}

export function pickBestEnglishVoice(
  allVoices: SpeechSynthesisVoice[],
  preferredVoiceName: string | null
): SpeechSynthesisVoice | null {
  const english = getEnglishVoices(allVoices);
  if (english.length === 0) return null;

  if (preferredVoiceName) {
    const exact = english.find((v) => v.name === preferredVoiceName);
    if (exact) return exact;
  }

  const naturalUs = english.find(
    (v) => v.lang.toLowerCase().startsWith('en-us') && /natural|neural|network/i.test(v.name)
  );
  if (naturalUs) return naturalUs;

  const anyNatural = english.find((v) => /natural|neural|network/i.test(v.name));
  if (anyNatural) return anyNatural;

  const anyUs = english.find((v) => v.lang.toLowerCase().startsWith('en-us'));
  if (anyUs) return anyUs;

  return english[0];
}

function resolveNativeVoiceIndex(voice: SpeechSynthesisVoice | null): number | undefined {
  if (!voice) return undefined;
  const idx = cachedFullVoices.findIndex(
    (v) => v.name === voice.name && v.lang === voice.lang
  );
  return idx >= 0 ? idx : undefined;
}

export interface SpeechSequenceOptions {
  lines: string[];
  rate: number;
  voice: SpeechSynthesisVoice | null;
  pauseMs: number;
  loop: boolean;
  onLineStart?: (index: number) => void;
  onStop?: () => void;
}

class SpeechController {
  private runId = 0;
  private timerId: number | null = null;

  stop(): void {
    this.runId += 1;
    if (this.timerId !== null) {
      window.clearTimeout(this.timerId);
      this.timerId = null;
    }
    if (isNativePlatform()) {
      void TextToSpeech.stop().catch(() => {});
      return;
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
  }

  speakText(
    text: string,
    rate: number,
    voice: SpeechSynthesisVoice | null,
    onEnd?: () => void
  ): void {
    if (!isSpeechSupported() || !text.trim()) {
      onEnd?.();
      return;
    }
    this.stop();
    const activeRun = this.runId;

    if (isNativePlatform()) {
      const voiceIndex = resolveNativeVoiceIndex(voice);
      void TextToSpeech.speak({
        text,
        lang: voice?.lang || 'en-US',
        rate,
        pitch: 1.0,
        volume: 1.0,
        ...(voiceIndex !== undefined ? { voice: voiceIndex } : {}),
      })
        .catch(() => {})
        .finally(() => {
          if (this.runId === activeRun) onEnd?.();
        });
      return;
    }

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = voice?.lang || 'en-US';
    if (voice) utterance.voice = voice;
    utterance.rate = rate;
    utterance.onend = () => {
      if (this.runId === activeRun) onEnd?.();
    };
    utterance.onerror = () => {
      if (this.runId === activeRun) onEnd?.();
    };
    window.speechSynthesis.speak(utterance);
  }

  playSequence(options: SpeechSequenceOptions): void {
    if (!isSpeechSupported() || options.lines.length === 0) {
      options.onStop?.();
      return;
    }
    this.stop();
    const activeRun = this.runId;

    const speakIndex = (idx: number) => {
      if (this.runId !== activeRun) return;
      if (idx >= options.lines.length) {
        if (options.loop) {
          this.timerId = window.setTimeout(() => speakIndex(0), Math.max(700, options.pauseMs));
          return;
        }
        options.onStop?.();
        return;
      }

      options.onLineStart?.(idx);
      const scheduleNext = () => {
        if (this.runId !== activeRun) return;
        this.timerId = window.setTimeout(() => speakIndex(idx + 1), options.pauseMs);
      };

      if (isNativePlatform()) {
        const voiceIndex = resolveNativeVoiceIndex(options.voice);
        void TextToSpeech.speak({
          text: options.lines[idx],
          lang: options.voice?.lang || 'en-US',
          rate: options.rate,
          pitch: 1.0,
          volume: 1.0,
          ...(voiceIndex !== undefined ? { voice: voiceIndex } : {}),
        })
          .catch(() => {})
          .finally(scheduleNext);
        return;
      }

      const utterance = new SpeechSynthesisUtterance(options.lines[idx]);
      utterance.lang = options.voice?.lang || 'en-US';
      if (options.voice) utterance.voice = options.voice;
      utterance.rate = options.rate;
      utterance.onend = scheduleNext;
      utterance.onerror = scheduleNext;
      window.speechSynthesis.speak(utterance);
    };

    speakIndex(0);
  }
}

export const speechController = new SpeechController();
