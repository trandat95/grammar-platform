import React, { useId } from 'react';

/**
 * ============================================================================
 * GRAMMARPRO.IO.VN — 12 ANIMATED SVGs FOR AI ENGINE, FSRS-4.5 & TOEIC PART 1-7
 * ============================================================================
 * Use on Homepage (/), Diagnostic AI (/toeic/diagnostic), Pricing (/bang-gia),
 * and TOEIC Practice Hub.
 */

export type EngineVisualId =
  | 'fsrs-curve'
  | 'ai-irt-3pl'
  | 'toeic-part-1'
  | 'toeic-part-2'
  | 'toeic-part-3'
  | 'toeic-part-4'
  | 'toeic-part-5'
  | 'toeic-part-6'
  | 'toeic-part-7'
  | 'score-gauge-990'
  | 'streak-flame'
  | 'vip-pro-badge';

export const ENGINE_VISUALS_META: Record<EngineVisualId, { id: EngineVisualId; label: string; subtitle: string }> = {
  'fsrs-curve': { id: 'fsrs-curve', label: "Thuật toán FSRS-4.5", subtitle: "Đường cong quên lãng & Ôn tập ngắt quãng" },
  'ai-irt-3pl': { id: 'ai-irt-3pl', label: "AI Thích ứng IRT 3PL", subtitle: "Đường cong đặc trưng câu hỏi (ICC) & Ước lượng năng lực θ" },
  'toeic-part-1': { id: 'toeic-part-1', label: "TOEIC Part 1", subtitle: "Mô tả hình ảnh (Photographs)" },
  'toeic-part-2': { id: 'toeic-part-2', label: "TOEIC Part 2", subtitle: "Hỏi – Đáp ngắn (Question & Response)" },
  'toeic-part-3': { id: 'toeic-part-3', label: "TOEIC Part 3", subtitle: "Hội thoại ngắn (Conversations)" },
  'toeic-part-4': { id: 'toeic-part-4', label: "TOEIC Part 4", subtitle: "Bài nói ngắn (Short Talks)" },
  'toeic-part-5': { id: 'toeic-part-5', label: "TOEIC Part 5", subtitle: "Hoàn thành câu (Incomplete Sentences)" },
  'toeic-part-6': { id: 'toeic-part-6', label: "TOEIC Part 6", subtitle: "Hoàn thành đoạn văn (Text Completion)" },
  'toeic-part-7': { id: 'toeic-part-7', label: "TOEIC Part 7", subtitle: "Đọc hiểu đoạn đơn/đôi/ba (Reading)" },
  'score-gauge-990': { id: 'score-gauge-990', label: "Thang điểm TOEIC 990", subtitle: "Đồng hồ đo mục tiêu điểm số 450 – 750 – 990" },
  'streak-flame': { id: 'streak-flame', label: "Chuỗi ngày học (Streak)", subtitle: "Ngọn lửa duy trì thói quen luyện tập mỗi ngày" },
  'vip-pro-badge': { id: 'vip-pro-badge', label: "Gói VIP GrammarPro", subtitle: "Huy hiệu kim cương mở khóa toàn bộ lộ trình AI" },
};

const ENGINE_RENDERERS: Record<EngineVisualId, (uid: string) => React.ReactNode> = {
  'fsrs-curve': (uid) => (<><line x1="28" y1="146" x2="272" y2="146" stroke="#CBD5E1" strokeWidth="3"/>
      <path d="M36 42 Q80 120 120 132" fill="none" stroke="#EF4444" strokeWidth="3" strokeDasharray="5 4"/>
      <path d="M36 42 Q74 86 106 94 L106 42 Q156 68 194 74 L194 42 Q236 52 266 56" fill="none" stroke="#10B981" strokeWidth="4.5" strokeLinecap="round" strokeDasharray="360">
        <animate attributeName="strokeDashoffset" values="360;0;0" keyTimes="0;0.7;1" dur="3.4s" repeatCount="indefinite"/>
      </path>
      <circle cx="106" cy="42" r="6" fill="#2563EB"/><circle cx="194" cy="42" r="6" fill="#2563EB"/>
      <text x="150" y="28" textAnchor="middle" fontSize="12" fontWeight="800" fill="#059669">FSRS-4.5 Memory Retention</text></>),
  'ai-irt-3pl': (uid) => (<><line x1="28" y1="146" x2="272" y2="146" stroke="#CBD5E1" strokeWidth="2.5"/>
      <line x1="150" y1="30" x2="150" y2="146" stroke="#94A3B8" strokeWidth="2" strokeDasharray="5 5"/>
      <path d="M34 134 C110 134, 130 42, 266 42" fill="none" stroke={`url(#${uid}-gIndigo)`} strokeWidth="5" strokeLinecap="round"/>
      <circle cx="150" cy="88" r="9" fill="#2563EB"><animate attributeName="r" values="7;11;7" dur="1.8s" repeatCount="indefinite"/></circle>
      <text x="150" y="24" textAnchor="middle" fontSize="12" fontWeight="800" fill="#4F46E5">AI IRT 3PL (θ Ability)</text></>),
  'toeic-part-1': (uid) => (<><rect x="64" y="34" width="172" height="112" rx="14" fill="#EFF6FF" stroke="#2563EB" strokeWidth="3"/>
      <polygon points="82,130 124,78 160,114 184,92 218,130" fill="#3B82F6"/>
      <circle cx="192" cy="64" r="12" fill="#FBBF24"><animate attributeName="r" values="10;13;10" dur="2s" repeatCount="indefinite"/></circle>
      <text x="150" y="164" textAnchor="middle" fontSize="12" fontWeight="800" fill="#1D4ED8">PART 1 · PHOTOGRAPHS</text></>),
  'toeic-part-2': (uid) => (<><rect x="34" y="34" width="120" height="48" rx="12" fill="#2563EB"/>
      <text x="94" y="64" textAnchor="middle" fontSize="16" fontWeight="800" fill="#FFFFFF">Q: Wh-?</text>
      <rect x="146" y="96" width="120" height="48" rx="12" fill={`url(#${uid}-gGreen)`}><animate attributeName="opacity" values="0.75;1;0.75" dur="1.8s" repeatCount="indefinite"/></rect>
      <text x="206" y="126" textAnchor="middle" fontSize="16" fontWeight="800" fill="#FFFFFF">A: Reply</text></>),
  'toeic-part-3': (uid) => (<><circle cx="88" cy="74" r="22" fill="#3B82F6"/><circle cx="212" cy="74" r="22" fill="#10B981"/>
      <path d="M116 68 Q150 44 184 68" fill="none" stroke="#2563EB" strokeWidth="4" strokeDasharray="6 4"><animate attributeName="strokeDashoffset" values="20;0" dur="1.4s" repeatCount="indefinite"/></path>
      <path d="M184 88 Q150 112 116 88" fill="none" stroke="#10B981" strokeWidth="4" strokeDasharray="6 4"><animate attributeName="strokeDashoffset" values="0;20" dur="1.4s" repeatCount="indefinite"/></path>
      <text x="150" y="142" textAnchor="middle" fontSize="12" fontWeight="800" fill="#334155">PART 3 · CONVERSATIONS</text></>),
  'toeic-part-4': (uid) => (<><circle cx="150" cy="64" r="22" fill="#1E293B"/>
      <path d="M112 126 C112 96 188 96 188 126" fill="#2563EB"/>
      <path d="M184 50 Q204 66 184 82" fill="none" stroke="#F59E0B" strokeWidth="4" strokeLinecap="round"><animate attributeName="opacity" values="0.2;1;0.2" dur="1.4s" repeatCount="indefinite"/></path>
      <path d="M200 40 Q226 66 200 92" fill="none" stroke="#F97316" strokeWidth="4" strokeLinecap="round"><animate attributeName="opacity" values="0.2;1;0.2" dur="1.4s" begin="0.3s" repeatCount="indefinite"/></path>
      <text x="150" y="152" textAnchor="middle" fontSize="12" fontWeight="800" fill="#334155">PART 4 · SHORT TALKS</text></>),
  'toeic-part-5': (uid) => (<><rect x="28" y="46" width="244" height="84" rx="14" fill="#FFFFFF" stroke="#2563EB" strokeWidth="3"/>
      <line x1="48" y1="88" x2="108" y2="88" stroke="#64748B" strokeWidth="5" strokeLinecap="round"/>
      <rect x="118" y="72" width="64" height="30" rx="6" fill="#DBEAFE" stroke="#2563EB" strokeWidth="2.5" strokeDasharray="5 3"><animate attributeName="fill" values="#DBEAFE;#93C5FD;#DBEAFE" dur="1.8s" repeatCount="indefinite"/></rect>
      <line x1="192" y1="88" x2="252" y2="88" stroke="#64748B" strokeWidth="5" strokeLinecap="round"/>
      <text x="150" y="154" textAnchor="middle" fontSize="12" fontWeight="800" fill="#1D4ED8">PART 5 · FILL IN THE BLANK</text></>),
  'toeic-part-6': (uid) => (<><rect x="64" y="26" width="172" height="114" rx="12" fill="#FFFFFF" stroke="#10B981" strokeWidth="3"/>
      <line x1="84" y1="52" x2="216" y2="52" stroke="#94A3B8" strokeWidth="5" strokeLinecap="round"/>
      <rect x="84" y="70" width="54" height="14" rx="4" fill="#10B981"><animate attributeName="opacity" values="0.4;1;0.4" dur="1.8s" repeatCount="indefinite"/></rect>
      <line x1="146" y1="77" x2="216" y2="77" stroke="#94A3B8" strokeWidth="5" strokeLinecap="round"/>
      <line x1="84" y1="104" x2="196" y2="104" stroke="#CBD5E1" strokeWidth="5" strokeLinecap="round"/>
      <text x="150" y="160" textAnchor="middle" fontSize="12" fontWeight="800" fill="#047857">PART 6 · TEXT COMPLETION</text></>),
  'toeic-part-7': (uid) => (<><rect x="34" y="34" width="106" height="104" rx="10" fill="#EFF6FF" stroke="#2563EB" strokeWidth="2.5"/>
      <rect x="160" y="34" width="106" height="104" rx="10" fill="#ECFDF5" stroke="#10B981" strokeWidth="2.5"/>
      <line x1="50" y1="60" x2="122" y2="60" stroke="#93C5FD" strokeWidth="4.5" strokeLinecap="round"/>
      <line x1="50" y1="80" x2="114" y2="80" stroke="#93C5FD" strokeWidth="4.5" strokeLinecap="round"/>
      <line x1="176" y1="60" x2="248" y2="60" stroke="#6EE7B7" strokeWidth="4.5" strokeLinecap="round"/>
      <line x1="176" y1="80" x2="240" y2="80" stroke="#6EE7B7" strokeWidth="4.5" strokeLinecap="round"/>
      <text x="150" y="158" textAnchor="middle" fontSize="12" fontWeight="800" fill="#1E293B">PART 7 · MULTI-PASSAGE</text></>),
  'score-gauge-990': (uid) => (<><path d="M58 128 A92 92 0 0 1 242 128" fill="none" stroke="#E2E8F0" strokeWidth="14" strokeLinecap="round"/>
      <path d="M58 128 A92 92 0 0 1 224 72" fill="none" stroke={`url(#${uid}-gGreen)`} strokeWidth="14" strokeLinecap="round"/>
      <g>
        <line x1="150" y1="128" x2="208" y2="80" stroke="#1E293B" strokeWidth="5" strokeLinecap="round"/>
        <animateTransform attributeName="transform" type="rotate" values="-14 150 128; 8 150 128; -14 150 128" dur="3s" repeatCount="indefinite"/>
      </g>
      <circle cx="150" cy="128" r="9" fill="#1E293B"/>
      <text x="150" y="156" textAnchor="middle" fontSize="14" fontWeight="900" fill="#059669">TARGET 750+ / 990</text></>),
  'streak-flame': (uid) => (<><g>
        <path d="M150 26 C182 62 194 88 188 118 C184 138 168 150 150 150 C132 150 116 138 112 118 C106 88 118 62 150 26 Z" fill="#F97316"/>
        <path d="M150 68 C166 90 172 106 168 122 C166 134 158 142 150 142 C142 142 134 134 132 122 C128 106 134 90 150 68 Z" fill="#FDE047"/>
        <animateTransform attributeName="transform" type="scale" values="1;1.05;1" dur="1.4s" repeatCount="indefinite" additive="sum"/>
      </g></>),
  'vip-pro-badge': (uid) => (<><g>
        <polygon points="150,24 212,68 188,142 112,142 88,68" fill={`url(#${uid}-gAmber)`} stroke="#B45309" strokeWidth="3.5" strokeLinejoin="round"/>
        <text x="150" y="96" textAnchor="middle" fontSize="24" fontWeight="900" fill="#78350F">VIP</text>
        <animateTransform attributeName="transform" type="translate" values="0 0; 0 -4; 0 0" dur="2.2s" repeatCount="indefinite"/>
      </g></>),
};

export const ToeicEngineVisual: React.FC<{
  id: EngineVisualId;
  theme?: 'light' | 'dark';
  animated?: boolean;
  showCaption?: boolean;
  className?: string;
  size?: number | string;
}> = ({ id, theme = 'light', animated = true, showCaption = true, className = '', size = 300 }) => {
  const uid = useId().replace(/:/g, '');
  const meta = ENGINE_VISUALS_META[id] ?? ENGINE_VISUALS_META['ai-irt-3pl'];
  const renderGraphic = ENGINE_RENDERERS[id] ?? ENGINE_RENDERERS['ai-irt-3pl'];
  const isDark = theme === 'dark';

  return (
    <figure className={`inline-flex flex-col items-center ${className}`}>
      <svg
        viewBox="0 0 300 180"
        width={size}
        style={{ height: "auto", maxWidth: "100%" }}
        role="img"
        aria-label={`${meta.label} — ${meta.subtitle}`}
        className={`w-full max-w-[320px] rounded-2xl p-2 ${
          isDark ? 'bg-slate-900 ring-1 ring-slate-700/80' : 'bg-slate-50/90 ring-1 ring-slate-200/80'
        } ${animated ? '' : '[&_animate]:hidden [&_animateTransform]:hidden'}`}
      >
        <title>{meta.label}</title>
        <defs>
          <linearGradient id={`${uid}-gGreen`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#34D399" /><stop offset="100%" stopColor="#059669" />
          </linearGradient>
          <linearGradient id={`${uid}-gAmber`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#FCD34D" /><stop offset="100%" stopColor="#D97706" />
          </linearGradient>
          <linearGradient id={`${uid}-gIndigo`} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#6366F1" /><stop offset="100%" stopColor="#EC4899" />
          </linearGradient>
        </defs>
        {renderGraphic(uid)}
      </svg>
      {showCaption && (
        <figcaption className={`mt-2 text-center text-xs ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
          <div className={`font-semibold ${isDark ? 'text-slate-200' : 'text-slate-800'}`}>{meta.label}</div>
          <div className="text-[11px]">{meta.subtitle}</div>
        </figcaption>
      )}
    </figure>
  );
};

export default ToeicEngineVisual;
