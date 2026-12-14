import { describe, expect, it } from 'vitest';
import { pickBestEnglishVoice } from '../src/lib/speech';
import { isRecordingSupported } from '../src/lib/recorder';

function fakeVoice(name: string, lang: string): SpeechSynthesisVoice {
  return {
    name,
    lang,
    default: false,
    localService: true,
    voiceURI: name,
  };
}

describe('speech voice selector and recorder capability check', () => {
  it('prefers Microsoft Edge Natural en-US voices over generic en-US or en-GB voices', () => {
    const voices = [
      fakeVoice('Microsoft Sabina - Spanish (Mexico)', 'es-MX'),
      fakeVoice('Microsoft David - English (United States)', 'en-US'),
      fakeVoice('Microsoft Aria Online (Natural) - English (United States)', 'en-US'),
      fakeVoice('Google UK English Female', 'en-GB'),
    ];

    const best = pickBestEnglishVoice(voices, null);
    expect(best?.name).toContain('Aria');
  });

  it('respects an explicitly selected voice if still available and returns null when no English voice exists', () => {
    const voices = [
      fakeVoice('Microsoft David - English (United States)', 'en-US'),
      fakeVoice('Google UK English Female', 'en-GB'),
    ];
    expect(pickBestEnglishVoice(voices, 'Google UK English Female')?.lang).toBe('en-GB');

    const spanishOnly = [fakeVoice('Microsoft Helena - Spanish (Spain)', 'es-ES')];
    expect(pickBestEnglishVoice(spanishOnly, null)).toBeNull();
  });

  it('safely detects when MediaRecorder or getUserMedia is unavailable in jsdom', () => {
    expect(isRecordingSupported()).toBe(false);
  });
});
