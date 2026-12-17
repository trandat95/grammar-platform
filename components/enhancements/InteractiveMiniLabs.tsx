import React, { useState } from 'react';

/**
 * ============================================================================
 * GRAMMARPRO.IO.VN — INTERACTIVE MINI-LABS (LINK BAIT & DWELL TIME BOOSTER)
 * ============================================================================
 * 1. InteractiveTenseLab   — 12-Tense Timeline Explorer with live sentence morphing
 * 2. ToeicScoreRoadmapLab  — Interactive TOEIC Score Gap & Daily FSRS Planner
 */

interface TenseSpec {
  id: string;
  nameVi: string;
  nameEn: string;
  group: 'Past' | 'Present' | 'Future';
  formula: string;
  example: string;
  meaningVi: string;
  markers: string;
  xPos: number; // 0..100 along timeline
}

const TENSES_12: TenseSpec[] = [
  { id: 'past-perfect', nameVi: 'Quá khứ hoàn thành', nameEn: 'Past Perfect', group: 'Past', formula: 'S + had + V3/ed', example: 'They had signed the contract before the deadline.', meaningVi: 'Họ đã ký hợp đồng trước hạn chót (xảy ra trước 1 mốc quá khứ).', markers: 'before, after, by the time', xPos: 8 },
  { id: 'past-perfect-cont', nameVi: 'Quá khứ hoàn thành tiếp diễn', nameEn: 'Past Perfect Continuous', group: 'Past', formula: 'S + had been + V-ing', example: 'They had been negotiating for 3 hours before signing.', meaningVi: 'Họ đã đàm phán liên tục 3 tiếng trước khi ký.', markers: 'for, since + mốc quá khứ', xPos: 16 },
  { id: 'past-simple', nameVi: 'Quá khứ đơn', nameEn: 'Past Simple', group: 'Past', formula: 'S + V2/ed', example: 'They signed the contract yesterday.', meaningVi: 'Họ đã ký hợp đồng ngày hôm qua (đã chấm dứt).', markers: 'yesterday, last week, ago, in 2024', xPos: 25 },
  { id: 'past-cont', nameVi: 'Quá khứ tiếp diễn', nameEn: 'Past Continuous', group: 'Past', formula: 'S + was/were + V-ing', example: 'They were signing the contract at 3 PM yesterday.', meaningVi: 'Họ đang ký hợp đồng vào lúc 3 giờ chiều hôm qua.', markers: 'at [giờ] yesterday, while, when', xPos: 34 },
  { id: 'present-perfect', nameVi: 'Hiện tại hoàn thành', nameEn: 'Present Perfect', group: 'Present', formula: 'S + have/has + V3/ed', example: 'They have signed the contract already.', meaningVi: 'Họ đã ký hợp đồng rồi (kết quả còn ảnh hưởng hiện tại).', markers: 'since, for, already, yet, recently', xPos: 45 },
  { id: 'present-perfect-cont', nameVi: 'Hiện tại hoàn thành tiếp diễn', nameEn: 'Present Perfect Continuous', group: 'Present', formula: 'S + have/has been + V-ing', example: 'They have been working on this contract since Monday.', meaningVi: 'Họ đã và đang làm hợp đồng này liên tục từ thứ Hai.', markers: 'since, for, all day', xPos: 52 },
  { id: 'present-simple', nameVi: 'Hiện tại đơn', nameEn: 'Present Simple', group: 'Present', formula: 'S + V(s/es)', example: 'They sign contracts with new partners every month.', meaningVi: 'Họ ký hợp đồng với đối tác mới mỗi tháng (thói quen/lịch trình).', markers: 'every day, usually, always, often', xPos: 59 },
  { id: 'present-cont', nameVi: 'Hiện tại tiếp diễn', nameEn: 'Present Continuous', group: 'Present', formula: 'S + am/is/are + V-ing', example: 'They are signing the contract right now.', meaningVi: 'Họ đang ký hợp đồng ngay lúc này.', markers: 'now, right now, at the moment', xPos: 66 },
  { id: 'future-simple', nameVi: 'Tương lai đơn', nameEn: 'Future Simple', group: 'Future', formula: 'S + will + V0', example: 'They will sign the contract tomorrow.', meaningVi: 'Họ sẽ ký hợp đồng vào ngày mai.', markers: 'tomorrow, next week, soon', xPos: 76 },
  { id: 'future-cont', nameVi: 'Tương lai tiếp diễn', nameEn: 'Future Continuous', group: 'Future', formula: 'S + will be + V-ing', example: 'They will be signing the contract at 10 AM tomorrow.', meaningVi: 'Họ sẽ đang ký hợp đồng vào lúc 10 giờ sáng mai.', markers: 'at [giờ] tomorrow, this time next week', xPos: 84 },
  { id: 'future-perfect', nameVi: 'Tương lai hoàn thành', nameEn: 'Future Perfect', group: 'Future', formula: 'S + will have + V3/ed', example: 'They will have signed the contract by Friday.', meaningVi: 'Họ sẽ đã ký xong hợp đồng trước thứ Sáu.', markers: 'by + [mốc tương lai], by the time', xPos: 92 },
  { id: 'future-perfect-cont', nameVi: 'Tương lai hoàn thành tiếp diễn', nameEn: 'Future Perfect Continuous', group: 'Future', formula: 'S + will have been + V-ing', example: 'By June, they will have been collaborating for 5 years.', meaningVi: 'Tính đến tháng 6, họ sẽ đã hợp tác liên tục được 5 năm.', markers: 'by + [tương lai] + for [khoảng]', xPos: 98 },
];

export const InteractiveTenseLab: React.FC<{ className?: string }> = ({ className = '' }) => {
  const [idx, setIdx] = useState<number>(6); // Default: Present Simple
  const active = TENSES_12[idx];
  const groupColors = { Past: '#8B5CF6', Present: '#2563EB', Future: '#10B981' };
  const color = groupColors[active.group];

  const speak = (text: string) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = 'en-US';
    u.rate = 0.92;
    window.speechSynthesis.speak(u);
  };

  return (
    <section className={`rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 ${className}`}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-lg font-bold text-slate-900 dark:text-white">Phòng Thí Nghiệm 12 Thì Tiếng Anh</h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">Kéo thanh trượt hoặc bấm chọn từng thì để xem câu ví dụ tự động biến đổi</p>
        </div>
        <span className="rounded-full px-3 py-1 text-xs font-bold text-white" style={{ backgroundColor: color }}>
          {active.group.toUpperCase()} · {idx + 1}/12
        </span>
      </div>

      {/* SVG Timeline Visualization */}
      <svg viewBox="0 0 600 100" className="my-4 w-full" role="img" aria-label={`Trục thời gian thì ${active.nameVi}`}>
        <line x1="24" y1="54" x2="576" y2="54" stroke="#CBD5E1" strokeWidth="4" strokeLinecap="round" />
        <text x="24" y="88" fontSize="11" fontWeight="700" fill="#8B5CF6">← QUÁ KHỨ (PAST)</text>
        <text x="300" y="88" textAnchor="middle" fontSize="11" fontWeight="800" fill="#2563EB">HIỆN TẠI (NOW)</text>
        <text x="576" y="88" textAnchor="end" fontSize="11" fontWeight="700" fill="#10B981">TƯƠNG LAI (FUTURE) →</text>

        {TENSES_12.map((t, i) => {
          const cx = 24 + (t.xPos / 100) * 552;
          const isSel = i === idx;
          return (
            <g key={t.id} onClick={() => setIdx(i)} style={{ cursor: 'pointer' }}>
              <circle
                cx={cx} cy={54} r={isSel ? 11 : 6}
                fill={isSel ? groupColors[t.group] : '#FFFFFF'}
                stroke={groupColors[t.group]}
                strokeWidth={isSel ? 3.5 : 2}
              />
              {isSel && (
                <text x={Math.min(510, Math.max(90, cx))} y={26} textAnchor="middle" fontSize="12" fontWeight="800" fill={groupColors[t.group]}>
                  {t.nameEn}
                </text>
              )}
            </g>
          );
        })}
      </svg>

      {/* Range Slider */}
      <input
        type="range"
        min={0}
        max={11}
        value={idx}
        onChange={(e) => setIdx(Number(e.target.value))}
        aria-label="Chọn thì tiếng Anh"
        className="w-full accent-blue-600"
      />

      {/* Result Card */}
      <div className="mt-4 rounded-xl bg-slate-50 p-4 dark:bg-slate-800/70">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="text-base font-bold text-slate-900 dark:text-white">
            {active.nameVi} <span className="font-normal text-slate-500">({active.nameEn})</span>
          </div>
          <code className="rounded-lg bg-blue-100 px-2.5 py-1 text-xs font-bold text-blue-800 dark:bg-blue-900/50 dark:text-blue-300">
            {active.formula}
          </code>
        </div>

        <div
          onClick={() => speak(active.example)}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => e.key === 'Enter' && speak(active.example)}
          className="mt-3 cursor-pointer rounded-lg border border-blue-200 bg-white p-3 transition hover:border-blue-400 dark:border-slate-700 dark:bg-slate-900"
          title="Bấm để nghe phát âm câu ví dụ"
        >
          <div className="text-sm font-semibold text-blue-700 dark:text-sky-400">🔊 {active.example}</div>
          <div className="mt-1 text-xs text-slate-600 dark:text-slate-300">{active.meaningVi}</div>
        </div>

        <div className="mt-2.5 text-xs text-slate-500 dark:text-slate-400">
          <strong>Dấu hiệu nhận biết:</strong> {active.markers}
        </div>
      </div>
    </section>
  );
};

export const ToeicScoreRoadmapLab: React.FC<{ className?: string }> = ({ className = '' }) => {
  const [current, setCurrent] = useState(450);
  const [target, setTarget] = useState(750);
  const [weeks, setWeeks] = useState(12);

  const gap = Math.max(0, target - current);
  const dailyVocab = Math.max(10, Math.min(60, Math.round((gap * 2.2) / Math.max(1, weeks * 7)) + 10));
  const dailyMinutes = Math.max(20, Math.min(120, Math.round(dailyVocab * 1.8)));
  const currentPct = (current / 990) * 100;
  const targetPct = (target / 990) * 100;

  return (
    <section className={`rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 ${className}`}>
      <h3 className="text-lg font-bold text-slate-900 dark:text-white">Bộ Mô Phỏng Lộ Trình Tăng Điểm TOEIC</h3>
      <p className="text-xs text-slate-500 dark:text-slate-400">Điều chỉnh điểm hiện tại & mục tiêu để tính lượng từ vựng FSRS-4.5 cần học mỗi ngày</p>

      <div className="mt-4 grid gap-4 sm:grid-cols-3">
        <label className="flex flex-col text-xs font-semibold text-slate-700 dark:text-slate-300">
          Điểm hiện tại: <strong className="text-blue-600">{current}</strong>
          <input type="range" min={200} max={900} step={25} value={current} onChange={(e) => { const v = Number(e.target.value); setCurrent(v); if (v >= target) setTarget(Math.min(990, v + 50)); }} className="mt-1 accent-blue-600" />
        </label>
        <label className="flex flex-col text-xs font-semibold text-slate-700 dark:text-slate-300">
          Mục tiêu TOEIC: <strong className="text-emerald-600">{target}</strong>
          <input type="range" min={350} max={990} step={25} value={target} onChange={(e) => { const v = Number(e.target.value); setTarget(v); if (v <= current) setCurrent(Math.max(200, v - 50)); }} className="mt-1 accent-emerald-600" />
        </label>
        <label className="flex flex-col text-xs font-semibold text-slate-700 dark:text-slate-300">
          Thời gian ôn: <strong className="text-amber-600">{weeks} tuần</strong>
          <input type="range" min={4} max={24} step={2} value={weeks} onChange={(e) => setWeeks(Number(e.target.value))} className="mt-1 accent-amber-500" />
        </label>
      </div>

      {/* SVG Progress Bar */}
      <svg viewBox="0 0 600 66" className="my-4 w-full" role="img" aria-label="Biểu đồ khoảng cách điểm TOEIC">
        <rect x="16" y="24" width="568" height="18" rx="9" fill="#E2E8F0" />
        <rect x="16" y="24" width={(targetPct / 100) * 568} height="18" rx="9" fill="#10B981" opacity="0.35" />
        <rect x="16" y="24" width={(currentPct / 100) * 568} height="18" rx="9" fill="#2563EB" />
        <text x={16 + (currentPct / 100) * 568} y="16" textAnchor="middle" fontSize="11" fontWeight="800" fill="#1D4ED8">{current}</text>
        <text x={16 + (targetPct / 100) * 568} y="58" textAnchor="middle" fontSize="11" fontWeight="800" fill="#059669">Mục tiêu {target} (+{gap})</text>
      </svg>

      <div className="grid grid-cols-3 gap-3 text-center">
        <div className="rounded-xl bg-blue-50 p-3 dark:bg-slate-800">
          <div className="text-xl font-black text-blue-700 dark:text-sky-400">+{gap}</div>
          <div className="text-[11px] text-slate-600 dark:text-slate-400">Điểm cần tăng</div>
        </div>
        <div className="rounded-xl bg-emerald-50 p-3 dark:bg-slate-800">
          <div className="text-xl font-black text-emerald-700 dark:text-emerald-400">{dailyVocab} từ</div>
          <div className="text-[11px] text-slate-600 dark:text-slate-400">FSRS-4.5 / ngày</div>
        </div>
        <div className="rounded-xl bg-amber-50 p-3 dark:bg-slate-800">
          <div className="text-xl font-black text-amber-700 dark:text-amber-400">{dailyMinutes} phút</div>
          <div className="text-[11px] text-slate-600 dark:text-slate-400">Luyện tập / ngày</div>
        </div>
      </div>
    </section>
  );
};
