import React, { useState } from 'react';

/**
 * ============================================================================
 * GRAMMARPRO.IO.VN — 5 DATA-DRIVEN INTERACTIVE SVG LEARNING WIDGETS
 * ============================================================================
 * Dynamic SVG components that render directly from any word/lesson JSON data.
 * Built to maximize SEO Dwell Time & prevent Thin Content on 1,000+ pages:
 *  1. MorphemeBreakdownSvg  — Prefix + Root + Suffix interactive blocks
 *  2. CollocationMindmapSvg — Clickable radial collocation map + speech
 *  3. WordFamilyTreeSvg     — Color-coded Noun / Verb / Adj / Adv tree
 *  4. SynonymSpectrumSvg    — Horizontal nuance/intensity scale
 *  5. SentenceSlotSvg       — Interactive S / V / O / C clause highlighter
 */

function speakEnglish(text: string) {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
  try {
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = 'en-US';
    u.rate = 0.92;
    window.speechSynthesis.speak(u);
  } catch {
    // ignore speech errors
  }
}

/* 1. MORPHEME BREAKDOWN SVG (Prefix + Root + Suffix) */
export interface MorphemePart {
  text: string;
  role: 'prefix' | 'root' | 'suffix';
  meaning: string;
}

export const MorphemeBreakdownSvg: React.FC<{
  parts: MorphemePart[];
  resultWord: string;
  resultMeaning: string;
  className?: string;
}> = ({ parts, resultWord, resultMeaning, className = '' }) => {
  const palette: Record<MorphemePart['role'], { bg: string; stroke: string; text: string }> = {
    prefix: { bg: '#F5F3FF', stroke: '#8B5CF6', text: '#6D28D9' },
    root: { bg: '#EFF6FF', stroke: '#2563EB', text: '#1D4ED8' },
    suffix: { bg: '#FFF7ED', stroke: '#F97316', text: '#C2410C' },
  };
  const boxW = 148;
  const gap = 36;
  const totalPartsW = parts.length * boxW + Math.max(0, parts.length - 1) * gap;
  const viewW = Math.max(680, totalPartsW + 280);

  return (
    <div className={`w-full overflow-x-auto ${className}`}>
      <svg viewBox={`0 0 ${viewW} 124`} className="w-full min-w-[540px]" role="img" aria-label={`Cấu tạo từ ${resultWord}`}>
        {parts.map((p, i) => {
          const x = 14 + i * (boxW + gap);
          const c = palette[p.role];
          return (
            <g key={`${p.text}-${i}`}>
              <rect x={x} y={20} width={boxW} height={84} rx={12} fill={c.bg} stroke={c.stroke} strokeWidth={2.5} />
              <text x={x + boxW / 2} y={54} textAnchor="middle" fontSize={20} fontWeight={800} fill={c.text}>{p.text}</text>
              <text x={x + boxW / 2} y={80} textAnchor="middle" fontSize={12} fill="#475569">{p.meaning}</text>
              {i < parts.length - 1 && (
                <text x={x + boxW + gap / 2} y={68} textAnchor="middle" fontSize={22} fontWeight={800} fill="#94A3B8">+</text>
              )}
            </g>
          );
        })}
        <text x={14 + totalPartsW + 24} y={68} textAnchor="middle" fontSize={24} fontWeight={800} fill="#2563EB">→</text>
        <g onClick={() => speakEnglish(resultWord)} style={{ cursor: 'pointer' }}>
          <rect x={14 + totalPartsW + 48} y={18} width={210} height={88} rx={14} fill="#0F172A" />
          <text x={14 + totalPartsW + 153} y={54} textAnchor="middle" fontSize={21} fontWeight={800} fill="#38BDF8">{resultWord}</text>
          <text x={14 + totalPartsW + 153} y={82} textAnchor="middle" fontSize={12.5} fill="#E2E8F0">{resultMeaning}</text>
        </g>
      </svg>
    </div>
  );
};

/* 2. COLLOCATION MINDMAP SVG (Interactive Hub & Spoke) */
export interface CollocationItem {
  phrase: string;
  meaningVi: string;
  example?: string;
}

export const CollocationMindmapSvg: React.FC<{
  centerWord: string;
  collocations: CollocationItem[];
  className?: string;
}> = ({ centerWord, collocations, className = '' }) => {
  const [selected, setSelected] = useState<CollocationItem | null>(collocations[0] ?? null);
  const items = collocations.slice(0, 6);
  const cx = 240;
  const cy = 140;
  const rx = 165;
  const ry = 96;

  return (
    <div className={`flex flex-col items-center gap-3 ${className}`}>
      <svg viewBox="0 0 480 280" className="w-full max-w-[520px]" role="img" aria-label={`Sơ đồ Collocation của ${centerWord}`}>
        {items.map((item, idx) => {
          const angle = (idx / items.length) * Math.PI * 2 - Math.PI / 2;
          const nx = cx + Math.cos(angle) * rx;
          const ny = cy + Math.sin(angle) * ry;
          const isActive = selected?.phrase === item.phrase;
          return (
            <g
              key={item.phrase}
              onClick={() => {
                setSelected(item);
                speakEnglish(item.phrase);
              }}
              style={{ cursor: 'pointer' }}
            >
              <line
                x1={cx} y1={cy} x2={nx} y2={ny}
                stroke={isActive ? '#2563EB' : '#CBD5E1'}
                strokeWidth={isActive ? 3.5 : 2}
                strokeDasharray={isActive ? undefined : '5 4'}
              />
              <rect
                x={nx - 68} y={ny - 20} width={136} height={40} rx={20}
                fill={isActive ? '#2563EB' : '#FFFFFF'}
                stroke={isActive ? '#1D4ED8' : '#94A3B8'}
                strokeWidth={2}
              />
              <text
                x={nx} y={ny + 5} textAnchor="middle" fontSize={12} fontWeight={700}
                fill={isActive ? '#FFFFFF' : '#1E293B'}
              >
                {item.phrase.length > 20 ? `${item.phrase.slice(0, 18)}…` : item.phrase}
              </text>
            </g>
          );
        })}
        <g onClick={() => speakEnglish(centerWord)} style={{ cursor: 'pointer' }}>
          <circle cx={cx} cy={cy} r={44} fill="#0F172A" stroke="#38BDF8" strokeWidth={3} />
          <text x={cx} y={cy + 6} textAnchor="middle" fontSize={16} fontWeight={800} fill="#FFFFFF">{centerWord}</text>
        </g>
      </svg>

      {selected && (
        <div className="w-full max-w-[520px] rounded-xl border border-blue-200 bg-blue-50/70 px-4 py-2.5 text-sm">
          <div className="font-bold text-blue-800">{selected.phrase} — <span className="font-normal text-slate-700">{selected.meaningVi}</span></div>
          {selected.example && <div className="mt-1 text-xs italic text-slate-600">“{selected.example}”</div>}
        </div>
      )}
    </div>
  );
};

/* 3. WORD FAMILY TREE SVG (Color-coded N / V / Adj / Adv) */
export interface WordFamilyNode {
  pos: 'noun' | 'verb' | 'adj' | 'adv';
  word: string;
  meaningVi: string;
}

export const WordFamilyTreeSvg: React.FC<{
  rootLabel: string;
  members: WordFamilyNode[];
  className?: string;
}> = ({ rootLabel, members, className = '' }) => {
  const styles: Record<WordFamilyNode['pos'], { label: string; bg: string; stroke: string; text: string }> = {
    noun: { label: 'NOUN (n)', bg: '#EFF6FF', stroke: '#2563EB', text: '#1D4ED8' },
    verb: { label: 'VERB (v)', bg: '#ECFDF5', stroke: '#10B981', text: '#047857' },
    adj: { label: 'ADJ (adj)', bg: '#FFF7ED', stroke: '#F97316', text: '#C2410C' },
    adv: { label: 'ADV (adv)', bg: '#F5F3FF', stroke: '#8B5CF6', text: '#6D28D9' },
  };
  const step = 152;
  const viewW = Math.max(620, members.length * step + 30);

  return (
    <div className={`w-full overflow-x-auto ${className}`}>
      <svg viewBox={`0 0 ${viewW} 190`} className="w-full min-w-[520px]" role="img" aria-label={`Họ từ của ${rootLabel}`}>
        <rect x={viewW / 2 - 76} y={14} width={152} height={40} rx={20} fill="#0F172A" />
        <text x={viewW / 2} y={39} textAnchor="middle" fontSize={15} fontWeight={800} fill="#38BDF8">{rootLabel}</text>

        {members.map((m, idx) => {
          const cx = 86 + idx * step;
          const st = styles[m.pos];
          return (
            <g key={`${m.pos}-${m.word}`} onClick={() => speakEnglish(m.word)} style={{ cursor: 'pointer' }}>
              <path d={`M${viewW / 2} 54 C${viewW / 2} 84, ${cx} 68, ${cx} 96`} fill="none" stroke={st.stroke} strokeWidth={2.5} />
              <rect x={cx - 66} y={96} width={132} height={76} rx={12} fill={st.bg} stroke={st.stroke} strokeWidth={2.5} />
              <text x={cx} y={116} textAnchor="middle" fontSize={10.5} fontWeight={800} fill={st.stroke}>{st.label}</text>
              <text x={cx} y={140} textAnchor="middle" fontSize={16} fontWeight={800} fill={st.text}>{m.word}</text>
              <text x={cx} y={160} textAnchor="middle" fontSize={11} fill="#475569">
                {m.meaningVi.length > 18 ? `${m.meaningVi.slice(0, 16)}…` : m.meaningVi}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
};

/* 4. SYNONYM SPECTRUM SVG (Intensity / Nuance Scale) */
export interface SpectrumPoint {
  word: string;
  noteVi: string;
  active?: boolean;
}

export const SynonymSpectrumSvg: React.FC<{
  leftLabel?: string;
  rightLabel?: string;
  points: SpectrumPoint[];
  className?: string;
}> = ({ leftLabel = 'Nhẹ / Tùy chọn', rightLabel = 'Mạnh / Bắt buộc', points, className = '' }) => {
  const step = 170;
  const viewW = Math.max(680, (points.length - 1) * step + 180);

  return (
    <div className={`w-full overflow-x-auto ${className}`}>
      <svg viewBox={`0 0 ${viewW} 130`} className="w-full min-w-[520px]" role="img" aria-label="Thang sắc thái từ đồng nghĩa">
        <defs>
          <linearGradient id="specLineGrad" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#93C5FD" />
            <stop offset="50%" stopColor="#3B82F6" />
            <stop offset="100%" stopColor="#DC2626" />
          </linearGradient>
        </defs>
        <text x={20} y={118} fontSize={11} fontWeight={700} fill="#64748B">← {leftLabel}</text>
        <text x={viewW - 20} y={118} textAnchor="end" fontSize={11} fontWeight={700} fill="#DC2626">{rightLabel} →</text>
        <line x1={90} y1={58} x2={90 + (points.length - 1) * step} y2={58} stroke="url(#specLineGrad)" strokeWidth={6} strokeLinecap="round" />

        {points.map((pt, i) => {
          const cx = 90 + i * step;
          return (
            <g key={pt.word} onClick={() => speakEnglish(pt.word)} style={{ cursor: 'pointer' }}>
              <circle
                cx={cx} cy={58} r={pt.active ? 13 : 9}
                fill={pt.active ? '#2563EB' : '#FFFFFF'}
                stroke={pt.active ? '#1E3A8A' : '#64748B'}
                strokeWidth={3.5}
              />
              <text x={cx} y={30} textAnchor="middle" fontSize={pt.active ? 17 : 14} fontWeight={pt.active ? 900 : 700} fill={pt.active ? '#1D4ED8' : '#334155'}>
                {pt.word}
              </text>
              <text x={cx} y={90} textAnchor="middle" fontSize={12} fill="#475569">{pt.noteVi}</text>
            </g>
          );
        })}
      </svg>
    </div>
  );
};

/* 5. SENTENCE SLOT BUILDER SVG (Interactive Grammar Clause Highlighter) */
export interface SentenceSlot {
  text: string;
  tag: 'S' | 'V' | 'O' | 'C' | 'Adv' | 'Prep' | 'Conj';
  noteVi: string;
}

export const SentenceSlotSvg: React.FC<{
  slots: SentenceSlot[];
  className?: string;
}> = ({ slots, className = '' }) => {
  const [activeIdx, setActiveIdx] = useState<number>(0);
  const tagColors: Record<SentenceSlot['tag'], string> = {
    S: '#2563EB', V: '#10B981', O: '#F59E0B', C: '#8B5CF6',
    Adv: '#EC4899', Prep: '#0EA5E9', Conj: '#EF4444',
  };
  const slotW = 148;
  const gap = 14;
  const viewW = Math.max(640, slots.length * (slotW + gap) + 24);

  return (
    <div className={`flex flex-col items-center gap-2 ${className}`}>
      <div className="w-full overflow-x-auto">
        <svg viewBox={`0 0 ${viewW} 112`} className="w-full min-w-[520px]" role="img" aria-label="Phân tích thành phần câu">
          {slots.map((s, idx) => {
            const x = 16 + idx * (slotW + gap);
            const color = tagColors[s.tag] ?? '#334155';
            const isSel = activeIdx === idx;
            return (
              <g key={`${s.tag}-${idx}`} onClick={() => setActiveIdx(idx)} style={{ cursor: 'pointer' }}>
                <rect
                  x={x} y={16} width={slotW} height={78} rx={12}
                  fill={isSel ? color : '#FFFFFF'}
                  stroke={color}
                  strokeWidth={isSel ? 3 : 2}
                />
                <text x={x + slotW / 2} y={40} textAnchor="middle" fontSize={11} fontWeight={900} fill={isSel ? '#FFFFFF' : color}>
                  [{s.tag}]
                </text>
                <text x={x + slotW / 2} y={68} textAnchor="middle" fontSize={14} fontWeight={800} fill={isSel ? '#FFFFFF' : '#0F172A'}>
                  {s.text.length > 18 ? `${s.text.slice(0, 16)}…` : s.text}
                </text>
              </g>
            );
          })}
        </svg>
      </div>
      {slots[activeIdx] && (
        <div className="rounded-lg bg-slate-100 px-3.5 py-1.5 text-xs text-slate-700">
          <strong>[{slots[activeIdx].tag}] {slots[activeIdx].text}:</strong> {slots[activeIdx].noteVi}
        </div>
      )}
    </div>
  );
};
