import React, { useId } from 'react';

/**
 * ============================================================================
 * GRAMMARPRO.IO.VN — 12 ANIMATED SVG DIAGRAMS FOR 12 GRAMMAR TOPICS
 * ============================================================================
 * Ready-to-use React + TypeScript library for /ngu-phap and /ngu-phap/[slug].
 * - 12 animated visual grammar diagrams (viewBox="0 0 300 180")
 * - Collision-free gradients via React useId()
 * - Light & Dark theme support + formula caption badge
 * - Smart resolver by Vietnamese slug or topic title
 */

export type GrammarVisualId =
  | 'sentence-patterns'
  | 'tenses-timeline'
  | 'parts-of-speech'
  | 'subject-verb-agreement'
  | 'passive-voice'
  | 'relative-clauses'
  | 'conditionals'
  | 'comparisons'
  | 'gerunds-infinitives'
  | 'conjunctions-prepositions'
  | 'reported-speech'
  | 'idioms-phrasal-verbs';

export interface GrammarVisualProps {
  topic: GrammarVisualId;
  theme?: 'light' | 'dark';
  animated?: boolean;
  showFormula?: boolean;
  className?: string;
  size?: number | string;
}

export interface GrammarTopicMeta {
  id: GrammarVisualId;
  topicNumber: number;
  defaultSlug: string;
  titleVi: string;
  titleEn: string;
  formula: string;
  description: string;
  keywords: string[];
}

export const GRAMMAR_TOPICS_META: Record<GrammarVisualId, GrammarTopicMeta> = {
  'sentence-patterns': {
    id: 'sentence-patterns',
    topicNumber: 1,
    defaultSlug: 'cac-mau-cau-co-ban',
    titleVi: "Các Mẫu Câu Cơ Bản (S-V-O)",
    titleEn: "Basic Sentence Patterns",
    formula: "S + V + (O) + (C/Adv)",
    description: "Các khối Chủ ngữ (S), Động từ (V) và Tân ngữ (O) khớp nối thành câu hoàn chỉnh",
    keywords: ["mau cau", "sentence", "pattern", "co ban", "svo", "cau truc cau"],
  },
  'tenses-timeline': {
    id: 'tenses-timeline',
    topicNumber: 2,
    defaultSlug: '12-thi-trong-tieng-anh',
    titleVi: "12 Thì Tiếng Anh (Tenses)",
    titleEn: "English Tenses Timeline",
    formula: "Past ← Present → Future",
    description: "Trục thời gian Quá khứ – Hiện tại – Tương lai với điểm mốc chuyển động",
    keywords: ["thi", "tense", "qua khu", "hien tai", "tuong lai", "past", "present", "future"],
  },
  'parts-of-speech': {
    id: 'parts-of-speech',
    topicNumber: 3,
    defaultSlug: 'tu-loai-trong-tieng-anh',
    titleVi: "Từ Loại (Danh – Động – Tính – Trạng)",
    titleEn: "Parts of Speech (N, V, Adj, Adv)",
    formula: "Adv → Adj → Noun | Verb ← Adv",
    description: "4 khối màu cố định biểu thị vị trí bổ nghĩa giữa Danh, Động, Tính, Trạng từ",
    keywords: ["tu loai", "danh tu", "dong tu", "tinh tu", "trang tu", "noun", "verb", "adj", "adv", "word form"],
  },
  'subject-verb-agreement': {
    id: 'subject-verb-agreement',
    topicNumber: 4,
    defaultSlug: 'su-hoa-hop-chu-ngu-va-dong-tu',
    titleVi: "Hòa Hợp Chủ Ngữ & Động Từ",
    titleEn: "Subject–Verb Agreement",
    formula: "S (ít) ↔ V(s/es) | S (nhiều) ↔ V(nguyên)",
    description: "Cán cân đồng bộ giữ thăng bằng giữa Chủ ngữ số ít/nhiều và Động từ",
    keywords: ["hoa hop", "chu ngu", "dong tu", "agreement", "singular", "plural"],
  },
  'passive-voice': {
    id: 'passive-voice',
    topicNumber: 5,
    defaultSlug: 'cau-bi-dong',
    titleVi: "Câu Bị Động (Passive Voice)",
    titleEn: "Passive Voice Transformation",
    formula: "O → S_new + be + V3/ed + (by S)",
    description: "Tân ngữ đảo lên đầu câu kết hợp khung be + V3/ed nổi bật",
    keywords: ["bi dong", "passive", "active", "chu dong", "be v3"],
  },
  'relative-clauses': {
    id: 'relative-clauses',
    topicNumber: 6,
    defaultSlug: 'menh-de-quan-he',
    titleVi: "Mệnh Đề Quan Hệ (Relative Clauses)",
    titleEn: "Relative Clauses",
    formula: "Noun + [who / which / that] + Clause",
    description: "Cây cầu đại từ quan hệ nối chặt Danh từ chính với Mệnh đề bổ nghĩa",
    keywords: ["menh de quan he", "relative", "who", "whom", "which", "that", "whose", "rut gon"],
  },
  'conditionals': {
    id: 'conditionals',
    topicNumber: 7,
    defaultSlug: 'cau-dieu-kien',
    titleVi: "Câu Điều Kiện (Conditionals)",
    titleEn: "Conditional Sentences (If Clauses)",
    formula: "IF [Điều kiện] ──► [Kết quả]",
    description: "Sơ đồ luồng nhân quả IF kích hoạt mệnh đề kết quả tương ứng",
    keywords: ["dieu kien", "conditional", "if", "unless", "dao ngu dieu kien"],
  },
  'comparisons': {
    id: 'comparisons',
    topicNumber: 8,
    defaultSlug: 'cau-so-sanh',
    titleVi: "Câu So Sánh (Comparisons)",
    titleEn: "Comparatives & Superlatives",
    formula: "as...as → -er / more → the -est / most",
    description: "3 bậc thang tăng tiến từ So sánh bằng, So sánh hơn đến So sánh nhất",
    keywords: ["so sanh", "comparison", "comparative", "superlative", "hon", "nhat"],
  },
  'gerunds-infinitives': {
    id: 'gerunds-infinitives',
    topicNumber: 9,
    defaultSlug: 'danh-dong-tu-va-dong-tu-nguyen-mau',
    titleVi: "V-ing & To V (Gerunds & Infinitives)",
    titleEn: "Gerunds & Infinitives",
    formula: "Verb → [V-ing] / [To + V0]",
    description: "Ngã rẽ 2 nhánh phân biệt động từ theo sau bởi V-ing và To V",
    keywords: ["gerund", "infinitive", "v-ing", "to v", "danh dong tu", "nguyen mau"],
  },
  'conjunctions-prepositions': {
    id: 'conjunctions-prepositions',
    topicNumber: 10,
    defaultSlug: 'lien-tu-va-gioi-tu',
    titleVi: "Liên Từ & Giới Từ",
    titleEn: "Conjunctions & Prepositions",
    formula: "Although + S V | Despite + N/V-ing",
    description: "Khớp nối 2 vế câu bằng Liên từ (mệnh đề) hoặc Giới từ (cụm danh từ)",
    keywords: ["lien tu", "gioi tu", "conjunction", "preposition", "although", "despite", "because"],
  },
  'reported-speech': {
    id: 'reported-speech',
    topicNumber: 11,
    defaultSlug: 'cau-tuong-thuat-va-gia-dinh',
    titleVi: "Tường Thuật & Thức Giả Định",
    titleEn: "Reported Speech & Subjunctive",
    formula: "Direct \"...\" ──► Backshift Tense",
    description: "Bong bóng lời nói trực tiếp chuyển đổi và lùi thì sang câu tường thuật",
    keywords: ["tuong thuat", "gia dinh", "reported", "subjunctive", "indirect", "lui thi"],
  },
  'idioms-phrasal-verbs': {
    id: 'idioms-phrasal-verbs',
    topicNumber: 12,
    defaultSlug: 'thanh-ngu',
    titleVi: "Thành Ngữ & Cụm Động Từ",
    titleEn: "Idioms & Phrasal Verbs",
    formula: "Verb + Particle ──► Nghĩa mới",
    description: "Động từ kết hợp Giới từ tạo tia sáng bùng nổ thành nghĩa bóng mới",
    keywords: ["thanh ngu", "cum dong tu", "idiom", "phrasal", "collocation"],
  },
};

export const ALL_GRAMMAR_VISUAL_IDS = Object.keys(GRAMMAR_TOPICS_META) as GrammarVisualId[];

/**
 * Automatically maps any /ngu-phap/[slug] or lesson title to 1 of the 12 Grammar SVGs.
 */
export function resolveGrammarVisual(slugOrTitle: string): GrammarVisualId {
  const norm = (slugOrTitle ?? '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/-/g, ' ');

  for (const meta of Object.values(GRAMMAR_TOPICS_META)) {
    if (norm.includes(meta.defaultSlug.replace(/-/g, ' '))) return meta.id;
    if (meta.keywords.some((kw) => norm.includes(kw))) return meta.id;
  }
  return 'sentence-patterns';
}

const GRAMMAR_RENDERERS: Record<GrammarVisualId, (uid: string) => React.ReactNode> = {
  // 1. sentence-patterns (Các Mẫu Câu Cơ Bản (S-V-O))
  'sentence-patterns': (uid) => (
    <>
      <g>
          <rect x="24" y="64" width="66" height="52" rx="10" fill={`url(#${uid}-gBlueSoft)`} stroke="#2563EB" strokeWidth="2.5"/>
          <text x="57" y="96" textAnchor="middle" fontSize="22" fontWeight="800" fill="#1D4ED8">S</text>
          <animateTransform attributeName="transform" type="translate" values="-4 0; 2 0; -4 0" dur="2.6s" repeatCount="indefinite"/>
        </g>
        <text x="103" y="97" textAnchor="middle" fontSize="20" fontWeight="800" fill="#94A3B8">+</text>
        <g>
          <rect x="116" y="58" width="66" height="64" rx="10" fill={`url(#${uid}-gGreen)`} stroke="#047857" strokeWidth="2.5"/>
          <text x="149" y="97" textAnchor="middle" fontSize="24" fontWeight="800" fill="#FFFFFF">V</text>
          <animateTransform attributeName="transform" type="translate" values="0 0; 0 -4; 0 0" dur="2.6s" repeatCount="indefinite"/>
        </g>
        <text x="195" y="97" textAnchor="middle" fontSize="20" fontWeight="800" fill="#94A3B8">+</text>
        <g>
          <rect x="208" y="64" width="66" height="52" rx="10" fill={`url(#${uid}-gAmber)`} stroke="#B45309" strokeWidth="2.5"/>
          <text x="241" y="96" textAnchor="middle" fontSize="22" fontWeight="800" fill="#78350F">O</text>
          <animateTransform attributeName="transform" type="translate" values="4 0; -2 0; 4 0" dur="2.6s" repeatCount="indefinite"/>
        </g>
        <line x1="36" y1="142" x2="264" y2="142" stroke="#CBD5E1" strokeWidth="3" strokeLinecap="round"/>
        <circle cx="149" cy="142" r="5" fill="#10B981">
          <animate attributeName="cx" values="44;256;44" dur="3.6s" repeatCount="indefinite"/>
        </circle>
    </>
  ),
  // 2. tenses-timeline (12 Thì Tiếng Anh (Tenses))
  'tenses-timeline': (uid) => (
    <>
      <line x1="28" y1="92" x2="262" y2="92" stroke="#94A3B8" strokeWidth="4" strokeLinecap="round"/>
        <polygon points="272,92 256,83 256,101" fill="#2563EB"/>
        <circle cx="66" cy="92" r="12" fill="#94A3B8"/>
        <text x="66" y="66" textAnchor="middle" fontSize="13" fontWeight="700" fill="#64748B">PAST</text>
        <text x="66" y="124" textAnchor="middle" fontSize="11" fill="#64748B">V2 / ed</text>
        <circle cx="150" cy="92" r="16" fill="#2563EB">
          <animate attributeName="r" values="14;18;14" dur="2s" repeatCount="indefinite"/>
        </circle>
        <circle cx="150" cy="92" r="22" fill="none" stroke="#3B82F6" strokeWidth="2" opacity="0.5">
          <animate attributeName="r" values="16;26;16" dur="2s" repeatCount="indefinite"/>
          <animate attributeName="opacity" values="0.7;0;0.7" dur="2s" repeatCount="indefinite"/>
        </circle>
        <text x="150" y="58" textAnchor="middle" fontSize="14" fontWeight="800" fill="#1D4ED8">NOW</text>
        <text x="150" y="128" textAnchor="middle" fontSize="11" fontWeight="700" fill="#2563EB">V(s/es)</text>
        <circle cx="230" cy="92" r="12" fill="#10B981"/>
        <text x="230" y="66" textAnchor="middle" fontSize="13" fontWeight="700" fill="#059669">FUTURE</text>
        <text x="230" y="124" textAnchor="middle" fontSize="11" fill="#059669">will + V</text>
    </>
  ),
  // 3. parts-of-speech (Từ Loại (Danh – Động – Tính – Trạng))
  'parts-of-speech': (uid) => (
    <>
      <rect x="26" y="34" width="110" height="46" rx="10" fill="#EFF6FF" stroke="#2563EB" strokeWidth="2.5"/>
        <text x="81" y="62" textAnchor="middle" fontSize="16" fontWeight="800" fill="#1D4ED8">NOUN (n)</text>
        <rect x="164" y="34" width="110" height="46" rx="10" fill="#FFF7ED" stroke="#F97316" strokeWidth="2.5"/>
        <text x="219" y="62" textAnchor="middle" fontSize="16" fontWeight="800" fill="#C2410C">ADJ (adj)</text>
        <rect x="26" y="102" width="110" height="46" rx="10" fill="#ECFDF5" stroke="#10B981" strokeWidth="2.5"/>
        <text x="81" y="130" textAnchor="middle" fontSize="16" fontWeight="800" fill="#047857">VERB (v)</text>
        <rect x="164" y="102" width="110" height="46" rx="10" fill="#F5F3FF" stroke="#8B5CF6" strokeWidth="2.5"/>
        <text x="219" y="130" textAnchor="middle" fontSize="16" fontWeight="800" fill="#6D28D9">ADV (adv)</text>
        <path d="M162 57 H140" stroke="#F97316" strokeWidth="3.5" strokeLinecap="round">
          <animate attributeName="opacity" values="0.3;1;0.3" dur="1.8s" repeatCount="indefinite"/>
        </path>
        <path d="M162 125 H140" stroke="#8B5CF6" strokeWidth="3.5" strokeLinecap="round">
          <animate attributeName="opacity" values="0.3;1;0.3" dur="1.8s" begin="0.4s" repeatCount="indefinite"/>
        </path>
        <path d="M219 100 V84" stroke="#8B5CF6" strokeWidth="3.5" strokeLinecap="round">
          <animate attributeName="opacity" values="0.3;1;0.3" dur="1.8s" begin="0.8s" repeatCount="indefinite"/>
        </path>
    </>
  ),
  // 4. subject-verb-agreement (Hòa Hợp Chủ Ngữ & Động Từ)
  'subject-verb-agreement': (uid) => (
    <>
      <line x1="150" y1="148" x2="150" y2="56" stroke="#334155" strokeWidth="4.5" strokeLinecap="round"/>
        <rect x="114" y="144" width="72" height="10" rx="5" fill="#1E293B"/>
        <g>
          <line x1="60" y1="68" x2="240" y2="68" stroke="#2563EB" strokeWidth="4.5" strokeLinecap="round"/>
          <rect x="34" y="78" width="64" height="40" rx="8" fill={`url(#${uid}-gBlueSoft)`} stroke="#2563EB" strokeWidth="2.5"/>
          <text x="66" y="103" textAnchor="middle" fontSize="14" fontWeight="800" fill="#1D4ED8">S (ít)</text>
          <rect x="202" y="78" width="64" height="40" rx="8" fill={`url(#${uid}-gGreenSoft)`} stroke="#10B981" strokeWidth="2.5"/>
          <text x="234" y="103" textAnchor="middle" fontSize="14" fontWeight="800" fill="#047857">V-s/es</text>
          <animateTransform attributeName="transform" type="rotate" values="-4 150 68; 4 150 68; -4 150 68" dur="3.4s" repeatCount="indefinite"/>
        </g>
        <circle cx="150" cy="68" r="7" fill="#1E293B"/>
    </>
  ),
  // 5. passive-voice (Câu Bị Động (Passive Voice))
  'passive-voice': (uid) => (
    <>
      <rect x="30" y="34" width="66" height="36" rx="8" fill="#E2E8F0" stroke="#64748B" strokeWidth="2"/>
        <text x="63" y="57" textAnchor="middle" fontSize="14" fontWeight="700" fill="#334155">S (cũ)</text>
        <rect x="204" y="34" width="66" height="36" rx="8" fill="#DBEAFE" stroke="#2563EB" strokeWidth="2.5"/>
        <text x="237" y="57" textAnchor="middle" fontSize="14" fontWeight="800" fill="#1D4ED8">Object</text>
        <path d="M237 74 C237 104, 63 82, 63 110" fill="none" stroke="#2563EB" strokeWidth="3.5" strokeDasharray="6 4">
          <animate attributeName="strokeDashoffset" values="20;0" dur="1.5s" repeatCount="indefinite"/>
        </path>
        <rect x="26" y="114" width="76" height="40" rx="8" fill="#2563EB"/>
        <text x="64" y="139" textAnchor="middle" fontSize="14" fontWeight="800" fill="#FFFFFF">S (mới)</text>
        <rect x="112" y="114" width="96" height="40" rx="8" fill={`url(#${uid}-gGreen)`}>
          <animate attributeName="opacity" values="0.8;1;0.8" dur="2s" repeatCount="indefinite"/>
        </rect>
        <text x="160" y="139" textAnchor="middle" fontSize="14" fontWeight="800" fill="#FFFFFF">be + V3/ed</text>
        <rect x="218" y="114" width="56" height="40" rx="8" fill="#F1F5F9" stroke="#94A3B8" strokeWidth="2"/>
        <text x="246" y="139" textAnchor="middle" fontSize="13" fontWeight="700" fill="#475569">by S</text>
    </>
  ),
  // 6. relative-clauses (Mệnh Đề Quan Hệ (Relative Clauses))
  'relative-clauses': (uid) => (
    <>
      <rect x="22" y="64" width="78" height="54" rx="10" fill={`url(#${uid}-gBlueSoft)`} stroke="#2563EB" strokeWidth="2.5"/>
        <text x="61" y="96" textAnchor="middle" fontSize="15" fontWeight="800" fill="#1D4ED8">NOUN</text>
        <rect x="200" y="64" width="78" height="54" rx="10" fill={`url(#${uid}-gGreenSoft)`} stroke="#10B981" strokeWidth="2.5"/>
        <text x="239" y="96" textAnchor="middle" fontSize="14" fontWeight="800" fill="#047857">CLAUSE</text>
        <path d="M102 90 Q150 40 198 90" fill="none" stroke="#F59E0B" strokeWidth="4.5" strokeLinecap="round"/>
        <g>
          <rect x="112" y="42" width="76" height="30" rx="15" fill={`url(#${uid}-gAmber)`} stroke="#B45309" strokeWidth="2"/>
          <text x="150" y="61" textAnchor="middle" fontSize="12" fontWeight="800" fill="#78350F">who / which</text>
          <animateTransform attributeName="transform" type="translate" values="0 0; 0 -4; 0 0" dur="2.2s" repeatCount="indefinite"/>
        </g>
    </>
  ),
  // 7. conditionals (Câu Điều Kiện (Conditionals))
  'conditionals': (uid) => (
    <>
      <polygon points="74,48 124,90 74,132 24,90" fill="#FEF3C7" stroke="#F59E0B" strokeWidth="3" strokeLinejoin="round"/>
        <text x="74" y="96" textAnchor="middle" fontSize="18" fontWeight="800" fill="#B45309">IF</text>
        <line x1="126" y1="90" x2="176" y2="90" stroke="#2563EB" strokeWidth="4.5" strokeDasharray="7 5">
          <animate attributeName="strokeDashoffset" values="24;0" dur="1.4s" repeatCount="indefinite"/>
        </line>
        <polygon points="184,90 168,80 168,100" fill="#2563EB"/>
        <rect x="188" y="56" width="88" height="68" rx="12" fill={`url(#${uid}-gGreen)`} stroke="#047857" strokeWidth="2.5">
          <animate attributeName="opacity" values="0.82;1;0.82" dur="2s" repeatCount="indefinite"/>
        </rect>
        <text x="232" y="86" textAnchor="middle" fontSize="13" fontWeight="800" fill="#FFFFFF">RESULT</text>
        <text x="232" y="106" textAnchor="middle" fontSize="11" fill="#ECFDF5">will / would</text>
    </>
  ),
  // 8. comparisons (Câu So Sánh (Comparisons))
  'comparisons': (uid) => (
    <>
      <line x1="28" y1="146" x2="272" y2="146" stroke="#CBD5E1" strokeWidth="3" strokeLinecap="round"/>
        <rect x="44" y="106" width="58" height="40" rx="6" fill="#93C5FD"/>
        <text x="73" y="131" textAnchor="middle" fontSize="12" fontWeight="800" fill="#1E3A8A">as...as</text>
        <rect x="121" y="76" width="58" height="70" rx="6" fill="#3B82F6"/>
        <text x="150" y="116" textAnchor="middle" fontSize="12" fontWeight="800" fill="#FFFFFF">-er / more</text>
        <rect x="198" y="42" width="58" height="104" rx="6" fill={`url(#${uid}-gAmber)`}>
          <animate attributeName="y" values="52;42;46;42" dur="2.4s" repeatCount="indefinite"/>
          <animate attributeName="height" values="94;104;100;104" dur="2.4s" repeatCount="indefinite"/>
        </rect>
        <text x="227" y="100" textAnchor="middle" fontSize="12" fontWeight="800" fill="#78350F">-est</text>
        <polygon points="227,18 231,26 240,26 233,31 235,40 227,35 219,40 221,31 214,26 223,26" fill="#F59E0B"/>
    </>
  ),
  // 9. gerunds-infinitives (V-ing & To V (Gerunds & Infinitives))
  'gerunds-infinitives': (uid) => (
    <>
      <rect x="22" y="68" width="70" height="44" rx="10" fill="#1E293B"/>
        <text x="57" y="95" textAnchor="middle" fontSize="15" fontWeight="800" fill="#FFFFFF">VERB</text>
        <path d="M94 90 C130 90, 134 50, 178 50" fill="none" stroke="#3B82F6" strokeWidth="4" strokeLinecap="round"/>
        <path d="M94 90 C130 90, 134 130, 178 130" fill="none" stroke="#10B981" strokeWidth="4" strokeLinecap="round"/>
        <rect x="182" y="28" width="94" height="44" rx="10" fill={`url(#${uid}-gBlueSoft)`} stroke="#2563EB" strokeWidth="2.5">
          <animate attributeName="opacity" values="0.7;1;0.7" dur="2.2s" repeatCount="indefinite"/>
        </rect>
        <text x="229" y="55" textAnchor="middle" fontSize="15" fontWeight="800" fill="#1D4ED8">V-ing</text>
        <rect x="182" y="108" width="94" height="44" rx="10" fill={`url(#${uid}-gGreenSoft)`} stroke="#10B981" strokeWidth="2.5">
          <animate attributeName="opacity" values="1;0.7;1" dur="2.2s" repeatCount="indefinite"/>
        </rect>
        <text x="229" y="135" textAnchor="middle" fontSize="15" fontWeight="800" fill="#047857">To + V0</text>
    </>
  ),
  // 10. conjunctions-prepositions (Liên Từ & Giới Từ)
  'conjunctions-prepositions': (uid) => (
    <>
      <rect x="24" y="64" width="84" height="52" rx="10" fill="#EFF6FF" stroke="#3B82F6" strokeWidth="2.5"/>
        <text x="66" y="95" textAnchor="middle" fontSize="14" fontWeight="800" fill="#1D4ED8">Vế 1</text>
        <rect x="192" y="64" width="84" height="52" rx="10" fill="#ECFDF5" stroke="#10B981" strokeWidth="2.5"/>
        <text x="234" y="95" textAnchor="middle" fontSize="14" fontWeight="800" fill="#047857">Vế 2 / N</text>
        <g>
          <rect x="116" y="72" width="68" height="36" rx="18" fill={`url(#${uid}-gIndigo)`}/>
          <text x="150" y="94" textAnchor="middle" fontSize="12" fontWeight="800" fill="#FFFFFF">LINK</text>
          <animateTransform attributeName="transform" type="scale" values="1;1.06;1" dur="2s" repeatCount="indefinite" additive="sum"/>
        </g>
    </>
  ),
  // 11. reported-speech (Tường Thuật & Thức Giả Định)
  'reported-speech': (uid) => (
    <>
      <rect x="24" y="34" width="102" height="62" rx="12" fill="#EFF6FF" stroke="#2563EB" strokeWidth="2.5"/>
        <text x="75" y="71" textAnchor="middle" fontSize="16" fontWeight="800" fill="#1D4ED8">" ... "</text>
        <path d="M134 65 H166" stroke="#F59E0B" strokeWidth="4" strokeLinecap="round"/>
        <polygon points="172,65 158,56 158,74" fill="#F59E0B"/>
        <rect x="176" y="68" width="102" height="62" rx="12" fill="#ECFDF5" stroke="#10B981" strokeWidth="2.5">
          <animate attributeName="opacity" values="0.75;1;0.75" dur="2.2s" repeatCount="indefinite"/>
        </rect>
        <text x="227" y="96" textAnchor="middle" fontSize="12" fontWeight="800" fill="#047857">said that...</text>
        <text x="227" y="114" textAnchor="middle" fontSize="11" fill="#059669">(lùi 1 thì)</text>
    </>
  ),
  // 12. idioms-phrasal-verbs (Thành Ngữ & Cụm Động Từ)
  'idioms-phrasal-verbs': (uid) => (
    <>
      <rect x="22" y="66" width="68" height="46" rx="10" fill="#EFF6FF" stroke="#2563EB" strokeWidth="2.5"/>
        <text x="56" y="94" textAnchor="middle" fontSize="14" fontWeight="800" fill="#1D4ED8">VERB</text>
        <text x="103" y="95" textAnchor="middle" fontSize="18" fontWeight="800" fill="#94A3B8">+</text>
        <rect x="116" y="66" width="66" height="46" rx="10" fill="#FFF7ED" stroke="#F97316" strokeWidth="2.5"/>
        <text x="149" y="94" textAnchor="middle" fontSize="13" fontWeight="800" fill="#C2410C">PREP</text>
        <text x="195" y="95" textAnchor="middle" fontSize="18" fontWeight="800" fill="#94A3B8">=</text>
        <g>
          <circle cx="242" cy="89" r="32" fill={`url(#${uid}-gAmber)`} stroke="#B45309" strokeWidth="2.5"/>
          <text x="242" y="86" textAnchor="middle" fontSize="11" fontWeight="800" fill="#78350F">NEW</text>
          <text x="242" y="100" textAnchor="middle" fontSize="11" fontWeight="800" fill="#78350F">MEANING</text>
          <animateTransform attributeName="transform" type="scale" values="1;1.06;1" dur="2.2s" repeatCount="indefinite" additive="sum"/>
        </g>
    </>
  ),
};

export const GrammarVisual: React.FC<GrammarVisualProps> = ({
  topic,
  theme = 'light',
  animated = true,
  showFormula = true,
  className = '',
  size = 300,
}) => {
  const rawId = useId();
  const uid = rawId.replace(/:/g, '');
  const meta = GRAMMAR_TOPICS_META[topic] ?? GRAMMAR_TOPICS_META['sentence-patterns'];
  const renderGraphic = GRAMMAR_RENDERERS[topic] ?? GRAMMAR_RENDERERS['sentence-patterns'];
  const isDark = theme === 'dark';

  const ariaLabel = `Sơ đồ ngữ pháp: ${meta.titleVi} (${meta.formula})`;

  return (
    <figure className={`inline-flex flex-col items-center ${className}`}>
      <svg
        viewBox="0 0 300 180"
        width={size}
        style={{ height: "auto", maxWidth: "100%" }}
        role="img"
        aria-label={ariaLabel}
        className={`w-full max-w-[320px] rounded-2xl p-2 transition-transform duration-300 hover:scale-[1.02] ${
          isDark
            ? 'bg-slate-900 ring-1 ring-slate-700/80'
            : 'bg-slate-50/90 ring-1 ring-slate-200/80'
        } ${animated ? '' : '[&_animate]:hidden [&_animateTransform]:hidden'}`}
      >
        <title>{ariaLabel}</title>
        <defs>
          <linearGradient id={`${uid}-gBlueSoft`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={isDark ? '#1E3A8A' : '#EFF6FF'} />
            <stop offset="100%" stopColor={isDark ? '#172554' : '#DBEAFE'} />
          </linearGradient>
          <linearGradient id={`${uid}-gGreenSoft`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={isDark ? '#064E3B' : '#ECFDF5'} />
            <stop offset="100%" stopColor={isDark ? '#022C22' : '#D1FAE5'} />
          </linearGradient>
          <linearGradient id={`${uid}-gGreen`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#34D399" />
            <stop offset="100%" stopColor="#059669" />
          </linearGradient>
          <linearGradient id={`${uid}-gAmber`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#FCD34D" />
            <stop offset="100%" stopColor="#D97706" />
          </linearGradient>
          <linearGradient id={`${uid}-gIndigo`} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#6366F1" />
            <stop offset="100%" stopColor="#EC4899" />
          </linearGradient>
        </defs>
        {renderGraphic(uid)}
      </svg>

      {showFormula && (
        <figcaption className={`mt-2 text-center text-xs ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
          <span className={`font-semibold ${isDark ? 'text-slate-200' : 'text-slate-800'}`}>
            Chuyên đề {meta.topicNumber}: {meta.titleVi}
          </span>
          <div className={`mt-0.5 font-mono text-[11px] ${isDark ? 'text-sky-400' : 'text-blue-600'}`}>
            {meta.formula}
          </div>
        </figcaption>
      )}
    </figure>
  );
};

export default GrammarVisual;
