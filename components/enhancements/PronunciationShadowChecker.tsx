import React, { useState } from 'react';

/**
 * ============================================================================
 * GRAMMARPRO.IO.VN — REAL-TIME PRONUNCIATION & SPEAKING CHECKER (0 KB AI)
 * ============================================================================
 * Uses native browser SpeechRecognition API to evaluate spoken English words
 * or TOEIC example sentences and highlight matched vs missed words live.
 */

interface SpeechRecEvent {
  results: { [idx: number]: { [idx: number]: { transcript: string; confidence: number } } };
}

export const PronunciationShadowChecker: React.FC<{
  targetText: string;
  ipa?: string;
  className?: string;
}> = ({ targetText, ipa, className = '' }) => {
  const [listening, setListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const normalize = (s: string) =>
    s.toLowerCase().replace(/[^a-z0-9'\s]/g, '').trim().split(/\s+/).filter(Boolean);

  const startListening = () => {
    setErrorMsg('');
    if (typeof window === 'undefined') return;
    const SR =
      (window as unknown as { SpeechRecognition?: new () => any; webkitSpeechRecognition?: new () => any })
        .SpeechRecognition ||
      (window as unknown as { webkitSpeechRecognition?: new () => any }).webkitSpeechRecognition;

    if (!SR) {
      setErrorMsg('Trình duyệt hiện tại chưa hỗ trợ nhận diện giọng nói (hãy dùng Chrome/Edge).');
      return;
    }

    try {
      const rec = new SR();
      rec.lang = 'en-US';
      rec.interimResults = false;
      rec.maxAlternatives = 1;
      rec.onstart = () => setListening(true);
      rec.onend = () => setListening(false);
      rec.onerror = () => {
        setListening(false);
        setErrorMsg('Không nghe rõ giọng nói. Vui lòng kiểm tra quyền micro và thử lại.');
      };
      rec.onresult = (ev: SpeechRecEvent) => {
        const spoken = ev.results?.[0]?.[0]?.transcript ?? '';
        setTranscript(spoken);
      };
      rec.start();
    } catch {
      setListening(false);
      setErrorMsg('Không thể khởi động micro.');
    }
  };

  const targetWords = normalize(targetText);
  const spokenSet = new Set(normalize(transcript));
  const matchedCount = targetWords.filter((w) => spokenSet.has(w)).length;
  const accuracy = transcript ? Math.round((matchedCount / Math.max(1, targetWords.length)) * 100) : null;

  return (
    <div className={`rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900 ${className}`}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <span className="text-[11px] font-extrabold uppercase tracking-wider text-blue-600 dark:text-sky-400">
            Luyện Phát Âm Trực Tiếp
          </span>
          <div className="mt-0.5 text-base font-bold text-slate-900 dark:text-white">{targetText}</div>
          {ipa && <div className="font-mono text-xs text-slate-500">{ipa}</div>}
        </div>

        <button
          type="button"
          onClick={startListening}
          disabled={listening}
          className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-bold text-white transition ${
            listening ? 'animate-pulse bg-red-600' : 'bg-blue-600 hover:bg-blue-700'
          }`}
        >
          <span>{listening ? '● Đang nghe...' : '🎤 Đọc thử câu này'}</span>
        </button>
      </div>

      {errorMsg && <p className="mt-2.5 text-xs text-red-600">{errorMsg}</p>}

      {transcript && (
        <div className="mt-3 rounded-xl bg-slate-50 p-3 dark:bg-slate-800/70">
          <div className="flex items-center justify-between text-xs">
            <span className="text-slate-500">Bạn vừa đọc: <strong className="text-slate-800 dark:text-slate-200">“{transcript}”</strong></span>
            <span className={`rounded-full px-2.5 py-0.5 font-extrabold ${
              (accuracy ?? 0) >= 80 ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
            }`}>
              Khớp {accuracy}%
            </span>
          </div>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {targetText.split(/\s+/).map((rawWord, i) => {
              const clean = rawWord.toLowerCase().replace(/[^a-z0-9']/g, '');
              const ok = spokenSet.has(clean);
              return (
                <span
                  key={`${rawWord}-${i}`}
                  className={`rounded-md px-2 py-0.5 text-xs font-semibold ${
                    ok ? 'bg-emerald-100 text-emerald-800' : 'bg-red-100 text-red-700'
                  }`}
                >
                  {rawWord}
                </span>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
