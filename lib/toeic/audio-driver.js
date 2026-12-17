/**
 * Phase 15 (M15.1): Hybrid Audio Driver
 * - Supports future pre-recorded MP3/Opus CDN audio URLs (HTMLAudioElement) seamlessly
 * - Falls back automatically to Enhanced Web Speech Neural TTS (0-cost, multi-accent, multi-speaker)
 */

import { pickPreferredVoice, normalizeTextForNaturalSpeech } from './dictation-engine';

let _activeHtmlAudio = null;

export function stopHybridAudio() {
  if (_activeHtmlAudio) {
    try {
      _activeHtmlAudio.pause();
      _activeHtmlAudio.currentTime = 0;
    } catch {
      // ignore
    }
    _activeHtmlAudio = null;
  }
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    window.speechSynthesis.cancel();
  }
}

export function playHybridSegment({
  audioUrl = null,
  speakText = '',
  speed = 1.0,
  accent = 'en-US',
  speaker = 0,
  voices = [],
  preferredVoiceURI = '',
  onEnd,
  onError,
}) {
  stopHybridAudio();

  // Mode A: Real MP3 / Opus Audio File (when CDN URL is available)
  if (audioUrl && typeof Audio !== 'undefined') {
    try {
      const audio = new Audio(audioUrl);
      audio.playbackRate = Math.max(0.5, Math.min(2.0, speed));
      _activeHtmlAudio = audio;
      audio.onended = () => {
        if (_activeHtmlAudio === audio) _activeHtmlAudio = null;
        if (onEnd) onEnd();
      };
      audio.onerror = () => {
        if (_activeHtmlAudio === audio) _activeHtmlAudio = null;
        // Fallback to TTS if audio file fails to load
        playHybridSegment({
          audioUrl: null,
          speakText,
          speed,
          accent,
          speaker,
          voices,
          preferredVoiceURI,
          onEnd,
          onError,
        });
      };
      audio.play().catch(() => {
        if (onError) onError();
      });
      return;
    } catch {
      // fall through to TTS
    }
  }

  // Mode B: Enhanced Web Speech Neural TTS
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    if (onError) onError();
    return;
  }

  const utt = new SpeechSynthesisUtterance(normalizeTextForNaturalSpeech(speakText));
  utt.rate = speed;

  const chosenVoice = pickPreferredVoice(voices, accent, speaker, preferredVoiceURI);
  if (chosenVoice) {
    utt.voice = chosenVoice;
    utt.lang = chosenVoice.lang || accent;
  } else {
    utt.lang = accent;
  }

  const peerIdx = speaker === 2 ? 0 : speaker === 3 ? 1 : speaker === 1 ? 0 : 1;
  const peerVoice = pickPreferredVoice(voices, accent, peerIdx, preferredVoiceURI);
  const sharesVoice = Boolean(chosenVoice && peerVoice && chosenVoice.voiceURI === peerVoice.voiceURI);

  if (!sharesVoice) {
    utt.pitch = 1.0;
  } else if (speaker === 2) {
    utt.pitch = 1.08;
  } else if (speaker === 3) {
    utt.pitch = 0.93;
  } else {
    utt.pitch = speaker === 1 ? 1.06 : 0.94;
  }

  utt.onend = () => {
    if (onEnd) onEnd();
  };
  utt.onerror = () => {
    if (onError) onError();
  };

  window.speechSynthesis.speak(utt);
}
