/**
 * Zero-dependency Web Speech API pronunciation utility for THPT Vocabulary & 2-Click Dictionary.
 * Supports US (en-US), UK (en-GB), and slow (0.75x) modes cleanly across iOS, Android & Desktop.
 */

export function isSpeechSupported() {
  return typeof window !== 'undefined' && 'speechSynthesis' in window;
}

export function speakEnglish(text, { accent = 'en-US', rate = 0.98 } = {}) {
  if (!isSpeechSupported() || !text) return false;
  try {
    const synth = window.speechSynthesis;
    synth.cancel();

    const utter = new SpeechSynthesisUtterance(String(text).trim());
    utter.lang = accent;
    utter.rate = rate;

    const voices = synth.getVoices ? synth.getVoices() : [];
    if (voices && voices.length > 0) {
      const targetLang = accent.toLowerCase();
      const preferred =
        voices.find((v) => v.lang?.toLowerCase() === targetLang && /natural|google|samantha|daniel|zira|aria/i.test(v.name)) ||
        voices.find((v) => v.lang?.toLowerCase() === targetLang) ||
        voices.find((v) => v.lang?.toLowerCase().startsWith('en'));
      if (preferred) utter.voice = preferred;
    }

    synth.speak(utter);
    return true;
  } catch {
    return false;
  }
}
