import React from 'react';

/**
 * ============================================================================
 * GRAMMARPRO.IO.VN — VIRAL 9:16 SHARE CARD & 1-CLICK PDF / ANKI CSV EXPORTER
 * ============================================================================
 * 1. ViralShareCardButton — Client-side Canvas generator (0 server cost!) that
 *    exports a crisp 1080x1920 Story PNG for Facebook/TikTok/Zalo sharing.
 * 2. ExportAnkiCsvButton  — 1-click download of TOEIC vocabulary as Anki CSV.
 * 3. PrintCheatSheetButton — Clean A4 Print / Save as PDF trigger.
 */

export interface DiagnosticShareData {
  userName?: string;
  estimatedScore: number;
  cefrLevel: string; // e.g. "B2 · Upper-Intermediate"
  strongestSkill: string;
  weakestSkill: string;
}

export const ViralShareCardButton: React.FC<{
  data: DiagnosticShareData;
  className?: string;
}> = ({ data, className = '' }) => {
  const handleDownloadStory = () => {
    const canvas = document.createElement('canvas');
    canvas.width = 1080;
    canvas.height = 1920;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Background gradient
    const grad = ctx.createLinearGradient(0, 0, 1080, 1920);
    grad.addColorStop(0, '#0f172a');
    grad.addColorStop(0.5, '#1e3a8a');
    grad.addColorStop(1, '#0f172a');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 1080, 1920);

    // Card frame
    ctx.fillStyle = 'rgba(255,255,255,0.08)';
    ctx.strokeStyle = 'rgba(56,189,248,0.4)';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.roundRect(80, 220, 920, 1460, 48);
    ctx.fill();
    ctx.stroke();

    // Header Brand
    ctx.fillStyle = '#38bdf8';
    ctx.font = 'bold 44px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('GRAMMARPRO.IO.VN', 540, 340);

    ctx.fillStyle = '#cbd5e1';
    ctx.font = '600 32px system-ui, sans-serif';
    ctx.fillText('KẾT QUẢ CHẨN ĐOÁN TOEIC AI (IRT 3PL)', 540, 410);

    // Big Score Circle
    ctx.beginPath();
    ctx.arc(540, 760, 230, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(37, 99, 235, 0.25)';
    ctx.fill();
    ctx.lineWidth = 14;
    ctx.strokeStyle = '#34d399';
    ctx.stroke();

    ctx.fillStyle = '#ffffff';
    ctx.font = '900 148px system-ui, sans-serif';
    ctx.fillText(String(data.estimatedScore), 540, 800);

    ctx.fillStyle = '#34d399';
    ctx.font = 'bold 36px system-ui, sans-serif';
    ctx.fillText('/ 990 ĐIỂM DỰ ĐOÁN', 540, 880);

    // CEFR & Details
    ctx.fillStyle = '#fde047';
    ctx.font = 'bold 46px system-ui, sans-serif';
    ctx.fillText(data.cefrLevel, 540, 1120);

    ctx.fillStyle = '#e2e8f0';
    ctx.font = '600 34px system-ui, sans-serif';
    ctx.fillText(`Điểm mạnh: ${data.strongestSkill}`, 540, 1240);
    ctx.fillText(`Cần cải thiện: ${data.weakestSkill}`, 540, 1310);

    if (data.userName) {
      ctx.fillStyle = '#94a3b8';
      ctx.font = '600 30px system-ui, sans-serif';
      ctx.fillText(`Học viên: ${data.userName}`, 540, 1440);
    }

    // Footer CTA
    ctx.fillStyle = '#38bdf8';
    ctx.font = 'bold 34px system-ui, sans-serif';
    ctx.fillText('Test trình độ miễn phí tại grammarpro.io.vn/toeic/diagnostic', 540, 1590);

    const link = document.createElement('a');
    link.download = `grammarpro-toeic-${data.estimatedScore}.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
  };

  return (
    <button
      type="button"
      onClick={handleDownloadStory}
      className={`inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 px-4 py-2.5 text-sm font-bold text-white shadow-md transition hover:opacity-95 ${className}`}
    >
      <span>Tải Ảnh Khoe Kết Quả (Story 9:16)</span>
    </button>
  );
};

export interface VocabCsvRow {
  word: string;
  pos?: string;
  ipa?: string;
  meaning: string;
  example?: string;
}

export const ExportAnkiCsvButton: React.FC<{
  words: VocabCsvRow[];
  filename?: string;
  className?: string;
}> = ({ words, filename = 'grammarpro-toeic-anki.csv', className = '' }) => {
  const handleExport = () => {
    const esc = (s = '') => `"${s.replace(/"/g, '""')}"`;
    const rows = [
      ['Front (Word)', 'Back (Meaning & Example)', 'Tags'].join(','),
      ...words.map((w) =>
        [
          esc(`${w.word} ${w.pos ? `(${w.pos})` : ''} ${w.ipa || ''}`.trim()),
          esc(`${w.meaning}${w.example ? ` — VD: ${w.example}` : ''} | Nguồn: grammarpro.io.vn`),
          esc('grammarpro toeic'),
        ].join(',')
      ),
    ];
    const blob = new Blob(['\uFEFF' + rows.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <button
      type="button"
      onClick={handleExport}
      className={`inline-flex items-center gap-2 rounded-xl border border-emerald-300 bg-emerald-50 px-4 py-2 text-xs font-bold text-emerald-800 transition hover:bg-emerald-100 ${className}`}
    >
      <span>Tải Bộ Thẻ Anki (.CSV · {words.length} từ)</span>
    </button>
  );
};

export const PrintCheatSheetButton: React.FC<{ className?: string }> = ({ className = '' }) => (
  <button
    type="button"
    onClick={() => typeof window !== 'undefined' && window.print()}
    className={`inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-bold text-slate-700 transition hover:bg-slate-50 print:hidden ${className}`}
  >
    <span>In / Lưu PDF Bảng Công Thức (A4)</span>
  </button>
);
