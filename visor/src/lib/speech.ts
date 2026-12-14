export function isSpeechSupported(): boolean {
  return typeof window !== 'undefined' && 'speechSynthesis' in window;
}

export function getEnglishVoices(allVoices?: SpeechSynthesisVoice[]): SpeechSynthesisVoice[] {
  const list = allVoices ?? (isSpeechSupported() ? window.speechSynthesis.getVoices() : []);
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
    (v) => v.lang.toLowerCase().startsWith('en-us') && /natural|neural/i.test(v.name)
  );
  if (naturalUs) return naturalUs;

  const anyNatural = english.find((v) => /natural|neural/i.test(v.name));
  if (anyNatural) return anyNatural;

  const anyUs = english.find((v) => v.lang.toLowerCase().startsWith('en-us'));
  if (anyUs) return anyUs;

  return english[0];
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
    if (isSpeechSupported()) {
      window.speechSynthesis.cancel();
    }
  }

  speakText(text: string, rate: number, voice: SpeechSynthesisVoice | null, onEnd?: () => void): void {
    if (!isSpeechSupported() || !text.trim()) {
      onEnd?.();
      return;
    }
    this.stop();
    const activeRun = this.runId;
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
      const utterance = new SpeechSynthesisUtterance(options.lines[idx]);
      utterance.lang = options.voice?.lang || 'en-US';
      if (options.voice) utterance.voice = options.voice;
      utterance.rate = options.rate;

      const scheduleNext = () => {
        if (this.runId !== activeRun) return;
        this.timerId = window.setTimeout(() => speakIndex(idx + 1), options.pauseMs);
      };

      utterance.onend = scheduleNext;
      utterance.onerror = scheduleNext;
      window.speechSynthesis.speak(utterance);
    };

    speakIndex(0);
  }
}

export const speechController = new SpeechController();
