import React, { useId } from 'react';

/**
 * ============================================================================
 * GRAMMARPRO.IO.VN — 20 ANIMATED SVG DIAGRAMS FOR TOEIC PART 5/6 CONFUSING TRAPS
 * ============================================================================
 * Side-by-side animated visual flashcards for the top 20 confusing word pairs
 * & grammar traps in TOEIC Part 5/6 and /bai-viet blog posts.
 */

export type ToeicTrapVisualId =
  | 'trap-affect-effect'
  | 'trap-economic-economical'
  | 'trap-raise-rise'
  | 'trap-say-tell'
  | 'trap-borrow-lend'
  | 'trap-another-other'
  | 'trap-few-a-few'
  | 'trap-since-for'
  | 'trap-during-while'
  | 'trap-despite-although'
  | 'trap-make-do'
  | 'trap-hard-hardly'
  | 'trap-most-almost'
  | 'trap-beside-besides'
  | 'trap-late-lately'
  | 'trap-used-to'
  | 'trap-percent-percentage'
  | 'trap-cost-price'
  | 'trap-accept-except'
  | 'trap-advice-advise';

export interface ToeicTrapMeta {
  id: ToeicTrapVisualId;
  pair: string;
  tip: string;
  keywords: string[];
}

export const TOEIC_TRAPS_META: Record<ToeicTrapVisualId, ToeicTrapMeta> = {
  'trap-affect-effect': { id: 'trap-affect-effect', pair: "affect (v) vs effect (n)", tip: "Affect = tác động (Động từ) | Effect = hiệu ứng/kết quả (Danh từ)", keywords: ["affect", "effect"] },
  'trap-economic-economical': { id: 'trap-economic-economical', pair: "economic vs economical", tip: "Economic = thuộc kinh tế | Economical = tiết kiệm", keywords: ["economic", "economical"] },
  'trap-raise-rise': { id: 'trap-raise-rise', pair: "raise (+ O) vs rise (no O)", tip: "Raise + Tân ngữ (nâng cái gì lên) | Rise tự tăng (không có O)", keywords: ["raise", "rise"] },
  'trap-say-tell': { id: 'trap-say-tell', pair: "say (to O) vs tell + O", tip: "Say + (that) / say to sb | Tell + sb + (that / to V)", keywords: ["say", "tell", "speak", "talk"] },
  'trap-borrow-lend': { id: 'trap-borrow-lend', pair: "borrow (mượn) vs lend (cho mượn)", tip: "Borrow FROM (lấy về) ← | → Lend TO (đưa đi)", keywords: ["borrow", "lend"] },
  'trap-another-other': { id: 'trap-another-other', pair: "another vs other vs the other", tip: "Another + N(ít) | Other + N(nhiều) | Others = Other + N(s)", keywords: ["another", "other", "others", "the other"] },
  'trap-few-a-few': { id: 'trap-few-a-few', pair: "few / little vs a few / a little", tip: "Có 'a' = một vài (tích cực) | Không 'a' = hầu như không (tiêu cực)", keywords: ["few", "a few", "little", "a little"] },
  'trap-since-for': { id: 'trap-since-for', pair: "since (+ mốc) vs for (+ khoảng)", tip: "Since + 2020 / Monday (mốc) | For + 3 years (khoảng thời gian)", keywords: ["since", "for"] },
  'trap-during-while': { id: 'trap-during-while', pair: "during (+ N) vs while (+ S V)", tip: "During + Danh từ (during the meeting) | While + S V / V-ing", keywords: ["during", "while"] },
  'trap-despite-although': { id: 'trap-despite-although', pair: "despite (+ N) vs although (+ S V)", tip: "Despite = In spite of (+ N/V-ing, KHÔNG có 'of' sau Despite)", keywords: ["despite", "although", "in spite of", "even though"] },
  'trap-make-do': { id: 'trap-make-do', pair: "make (tạo ra) vs do (thực hiện)", tip: "Make a decision/mistake/profit | Do business/research/favor", keywords: ["make", "do"] },
  'trap-hard-hardly': { id: 'trap-hard-hardly', pair: "hard (chăm chỉ) vs hardly (hầu như không)", tip: "Work hard (làm việc chăm) ≠ Hardly work (hầu như không làm)", keywords: ["hard", "hardly"] },
  'trap-most-almost': { id: 'trap-most-almost', pair: "most (+ N) vs almost (+ all/every)", tip: "Most people / Most of the... | Almost all / Almost 90%", keywords: ["most", "almost", "mostly"] },
  'trap-beside-besides': { id: 'trap-beside-besides', pair: "beside (bên cạnh) vs besides (ngoài ra)", tip: "Beside = next to (vị trí) | Besides = in addition to (bổ sung)", keywords: ["beside", "besides"] },
  'trap-late-lately': { id: 'trap-late-lately', pair: "late (trễ) vs lately (gần đây)", tip: "Arrive late (đến muộn) ≠ Lately = Recently (dùng với Hiện tại HT)", keywords: ["late", "lately"] },
  'trap-used-to': { id: 'trap-used-to', pair: "used to V0 vs be used to V-ing", tip: "Used to + V0 (đã từng) | Be/Get used to + V-ing (quen với)", keywords: ["used to", "be used to", "get used to"] },
  'trap-percent-percentage': { id: 'trap-percent-percentage', pair: "percent (số + %) vs percentage (tỷ lệ)", tip: "20 percent (luôn có số đứng trước) | A high percentage of...", keywords: ["percent", "percentage"] },
  'trap-cost-price': { id: 'trap-cost-price', pair: "cost (chi phí) vs price (giá bán)", tip: "Production cost (chi phí làm ra) | Retail price (giá bán ra)", keywords: ["cost", "price", "charge", "fee"] },
  'trap-accept-except': { id: 'trap-accept-except', pair: "accept (chấp nhận) vs except (ngoại trừ)", tip: "Accept an offer (Động từ) | Everyone except John (Giới từ)", keywords: ["accept", "except"] },
  'trap-advice-advise': { id: 'trap-advice-advise', pair: "advice (n) vs advise (v)", tip: "Advice (c = danh từ không đếm được) | Advise (s = động từ khuyên)", keywords: ["advice", "advise"] },
};

export const ALL_TOEIC_TRAP_IDS = Object.keys(TOEIC_TRAPS_META) as ToeicTrapVisualId[];

export function resolveToeicTrapVisual(wordOrSlug: string): ToeicTrapVisualId | null {
  const q = (wordOrSlug ?? '').toLowerCase();
  for (const meta of Object.values(TOEIC_TRAPS_META)) {
    if (meta.keywords.some((kw) => q.includes(kw))) return meta.id;
  }
  return null;
}

const TRAP_RENDERERS: Record<ToeicTrapVisualId, (uid: string) => React.ReactNode> = {
  'trap-affect-effect': (uid) => (<><rect x="18" y="42" width="118" height="92" rx="12" fill={`url(#${uid}-gBlueSoft)`} stroke="#2563EB" strokeWidth="2.5"/>
      <text x="77" y="76" textAnchor="middle" fontSize="18" fontWeight="900" fill="#1D4ED8">AFFECT</text>
      <text x="77" y="98" textAnchor="middle" fontSize="12" fontWeight="700" fill="#2563EB">(Verb · Action)</text>
      <text x="77" y="118" textAnchor="middle" fontSize="11" fill="#475569">tác động lên</text>
      <circle cx="150" cy="88" r="14" fill="#1E293B"/><text x="150" y="92" textAnchor="middle" fontSize="11" fontWeight="900" fill="#FDE047">VS</text>
      <rect x="164" y="42" width="118" height="92" rx="12" fill={`url(#${uid}-gGreenSoft)`} stroke="#10B981" strokeWidth="2.5"><animate attributeName="opacity" values="0.8;1;0.8" dur="2s" repeatCount="indefinite"/></rect>
      <text x="223" y="76" textAnchor="middle" fontSize="18" fontWeight="900" fill="#047857">EFFECT</text>
      <text x="223" y="98" textAnchor="middle" fontSize="12" fontWeight="700" fill="#059669">(Noun · End)</text>
      <text x="223" y="118" textAnchor="middle" fontSize="11" fill="#475569">kết quả / tác dụng</text></>),
  'trap-economic-economical': (uid) => (<><rect x="18" y="42" width="118" height="92" rx="12" fill="#EFF6FF" stroke="#2563EB" strokeWidth="2.5"/>
      <text x="77" y="76" textAnchor="middle" fontSize="15" fontWeight="900" fill="#1D4ED8">ECONOMIC</text>
      <text x="77" y="100" textAnchor="middle" fontSize="11" fill="#2563EB">Nền kinh tế</text>
      <text x="77" y="118" textAnchor="middle" fontSize="11" fill="#64748B">economic growth</text>
      <circle cx="150" cy="88" r="14" fill="#1E293B"/><text x="150" y="92" textAnchor="middle" fontSize="11" fontWeight="900" fill="#FDE047">VS</text>
      <rect x="164" y="42" width="118" height="92" rx="12" fill="#ECFDF5" stroke="#10B981" strokeWidth="2.5"><animate attributeName="opacity" values="0.8;1;0.8" dur="2s" repeatCount="indefinite"/></rect>
      <text x="223" y="76" textAnchor="middle" fontSize="14" fontWeight="900" fill="#047857">ECONOMICAL</text>
      <text x="223" y="100" textAnchor="middle" fontSize="11" fill="#059669">Tiết kiệm chi phí</text>
      <text x="223" y="118" textAnchor="middle" fontSize="11" fill="#64748B">economical car</text></>),
  'trap-raise-rise': (uid) => (<><rect x="18" y="42" width="118" height="92" rx="12" fill="#EFF6FF" stroke="#2563EB" strokeWidth="2.5"/>
      <text x="77" y="76" textAnchor="middle" fontSize="17" fontWeight="900" fill="#1D4ED8">RAISE + O</text>
      <text x="77" y="100" textAnchor="middle" fontSize="11" fill="#2563EB">raise prices/funds</text>
      <text x="77" y="118" textAnchor="middle" fontSize="11" fill="#64748B">Ngoại động từ</text>
      <circle cx="150" cy="88" r="14" fill="#1E293B"/><text x="150" y="92" textAnchor="middle" fontSize="11" fontWeight="900" fill="#FDE047">VS</text>
      <rect x="164" y="42" width="118" height="92" rx="12" fill="#FFF7ED" stroke="#F97316" strokeWidth="2.5"/>
      <text x="223" y="76" textAnchor="middle" fontSize="17" fontWeight="900" fill="#C2410C">RISE (Ø)</text>
      <text x="223" y="100" textAnchor="middle" fontSize="11" fill="#EA580C">prices rise ↗</text>
      <text x="223" y="118" textAnchor="middle" fontSize="11" fill="#64748B">Nội động từ</text></>),
  'trap-say-tell': (uid) => (<><rect x="18" y="42" width="118" height="92" rx="12" fill="#EFF6FF" stroke="#2563EB" strokeWidth="2.5"/>
      <text x="77" y="78" textAnchor="middle" fontSize="18" fontWeight="900" fill="#1D4ED8">SAY</text>
      <text x="77" y="102" textAnchor="middle" fontSize="11" fill="#2563EB">say + that...</text>
      <text x="77" y="118" textAnchor="middle" fontSize="11" fill="#64748B">say TO someone</text>
      <circle cx="150" cy="88" r="14" fill="#1E293B"/><text x="150" y="92" textAnchor="middle" fontSize="11" fontWeight="900" fill="#FDE047">VS</text>
      <rect x="164" y="42" width="118" height="92" rx="12" fill="#ECFDF5" stroke="#10B981" strokeWidth="2.5"/>
      <text x="223" y="78" textAnchor="middle" fontSize="18" fontWeight="900" fill="#047857">TELL + O</text>
      <text x="223" y="102" textAnchor="middle" fontSize="11" fill="#059669">tell me / him</text>
      <text x="223" y="118" textAnchor="middle" fontSize="11" fill="#64748B">(không có TO)</text></>),
  'trap-borrow-lend': (uid) => (<><rect x="18" y="48" width="112" height="80" rx="12" fill="#EFF6FF" stroke="#2563EB" strokeWidth="2.5"/>
      <text x="74" y="82" textAnchor="middle" fontSize="16" fontWeight="900" fill="#1D4ED8">BORROW</text>
      <text x="74" y="106" textAnchor="middle" fontSize="11" fill="#2563EB">← lấy về (from)</text>
      <rect x="170" y="48" width="112" height="80" rx="12" fill="#ECFDF5" stroke="#10B981" strokeWidth="2.5"/>
      <text x="226" y="82" textAnchor="middle" fontSize="16" fontWeight="900" fill="#047857">LEND</text>
      <text x="226" y="106" textAnchor="middle" fontSize="11" fill="#059669">đưa đi (to) →</text>
      <circle cx="150" cy="88" r="9" fill="#F59E0B"><animate attributeName="cx" values="138;162;138" dur="2s" repeatCount="indefinite"/></circle></>),
  'trap-another-other': (uid) => (<><rect x="18" y="34" width="264" height="34" rx="8" fill="#EFF6FF" stroke="#2563EB" strokeWidth="2"/>
      <text x="150" y="56" textAnchor="middle" fontSize="13" fontWeight="800" fill="#1D4ED8">ANOTHER + N (số ít · 1 cái khác)</text>
      <rect x="18" y="76" width="264" height="34" rx="8" fill="#ECFDF5" stroke="#10B981" strokeWidth="2"/>
      <text x="150" y="98" textAnchor="middle" fontSize="13" fontWeight="800" fill="#047857">OTHER + N (số nhiều / không đếm được)</text>
      <rect x="18" y="118" width="264" height="34" rx="8" fill="#FEF3C7" stroke="#F59E0B" strokeWidth="2"/>
      <text x="150" y="140" textAnchor="middle" fontSize="13" fontWeight="800" fill="#B45309">OTHERS (đứng một mình · không + N)</text></>),
  'trap-few-a-few': (uid) => (<><rect x="18" y="42" width="118" height="92" rx="12" fill="#FEF2F2" stroke="#EF4444" strokeWidth="2.5"/>
      <text x="77" y="76" textAnchor="middle" fontSize="15" fontWeight="900" fill="#DC2626">FEW / LITTLE</text>
      <text x="77" y="100" textAnchor="middle" fontSize="12" fill="#EF4444">Hầu như KHÔNG</text>
      <text x="77" y="118" textAnchor="middle" fontSize="11" fill="#64748B">(nghĩa tiêu cực)</text>
      <rect x="164" y="42" width="118" height="92" rx="12" fill="#ECFDF5" stroke="#10B981" strokeWidth="2.5"><animate attributeName="opacity" values="0.8;1;0.8" dur="2s" repeatCount="indefinite"/></rect>
      <text x="223" y="76" textAnchor="middle" fontSize="14" fontWeight="900" fill="#047857">A FEW / A LITTLE</text>
      <text x="223" y="100" textAnchor="middle" fontSize="12" fill="#059669">Có một ít (đủ)</text>
      <text x="223" y="118" textAnchor="middle" fontSize="11" fill="#64748B">(nghĩa tích cực)</text></>),
  'trap-since-for': (uid) => (<><line x1="26" y1="90" x2="274" y2="90" stroke="#CBD5E1" strokeWidth="3.5"/>
      <circle cx="76" cy="90" r="12" fill="#2563EB"><animate attributeName="r" values="10;14;10" dur="1.8s" repeatCount="indefinite"/></circle>
      <text x="76" y="60" textAnchor="middle" fontSize="13" fontWeight="800" fill="#1D4ED8">SINCE 2020</text>
      <text x="76" y="122" textAnchor="middle" fontSize="11" fill="#2563EB">(Điểm mốc)</text>
      <rect x="136" y="78" width="120" height="24" rx="12" fill={`url(#${uid}-gGreen)`}/>
      <text x="196" y="60" textAnchor="middle" fontSize="13" fontWeight="800" fill="#047857">FOR 5 years</text>
      <text x="196" y="122" textAnchor="middle" fontSize="11" fill="#059669">(Khoảng thời gian)</text></>),
  'trap-during-while': (uid) => (<><rect x="18" y="44" width="122" height="88" rx="12" fill="#EFF6FF" stroke="#2563EB" strokeWidth="2.5"/>
      <text x="79" y="80" textAnchor="middle" fontSize="17" fontWeight="900" fill="#1D4ED8">DURING</text>
      <text x="79" y="106" textAnchor="middle" fontSize="13" fontWeight="700" fill="#2563EB">+ NOUN</text>
      <rect x="160" y="44" width="122" height="88" rx="12" fill="#ECFDF5" stroke="#10B981" strokeWidth="2.5"/>
      <text x="221" y="80" textAnchor="middle" fontSize="17" fontWeight="900" fill="#047857">WHILE</text>
      <text x="221" y="106" textAnchor="middle" fontSize="13" fontWeight="700" fill="#059669">+ S V / V-ing</text></>),
  'trap-despite-although': (uid) => (<><rect x="18" y="42" width="122" height="92" rx="12" fill="#FEF2F2" stroke="#EF4444" strokeWidth="2.5"/>
      <text x="79" y="76" textAnchor="middle" fontSize="16" fontWeight="900" fill="#DC2626">DESPITE</text>
      <text x="79" y="98" textAnchor="middle" fontSize="12" fontWeight="700" fill="#EF4444">+ N / V-ing</text>
      <text x="79" y="118" textAnchor="middle" fontSize="10" fill="#64748B">(Cấm: despite of)</text>
      <rect x="160" y="42" width="122" height="92" rx="12" fill="#EFF6FF" stroke="#2563EB" strokeWidth="2.5"/>
      <text x="221" y="76" textAnchor="middle" fontSize="15" fontWeight="900" fill="#1D4ED8">ALTHOUGH</text>
      <text x="221" y="98" textAnchor="middle" fontSize="12" fontWeight="700" fill="#2563EB">+ S + V</text>
      <text x="221" y="118" textAnchor="middle" fontSize="10" fill="#64748B">(= Even though)</text></>),
  'trap-make-do': (uid) => (<><rect x="18" y="42" width="120" height="92" rx="12" fill="#FFF7ED" stroke="#F97316" strokeWidth="2.5"/>
      <text x="78" y="74" textAnchor="middle" fontSize="18" fontWeight="900" fill="#C2410C">MAKE</text>
      <text x="78" y="96" textAnchor="middle" fontSize="11" fill="#EA580C">a decision / profit</text>
      <text x="78" y="114" textAnchor="middle" fontSize="11" fill="#EA580C">an appointment</text>
      <rect x="162" y="42" width="120" height="92" rx="12" fill="#EFF6FF" stroke="#2563EB" strokeWidth="2.5"/>
      <text x="222" y="74" textAnchor="middle" fontSize="18" fontWeight="900" fill="#1D4ED8">DO</text>
      <text x="222" y="96" textAnchor="middle" fontSize="11" fill="#2563EB">business / research</text>
      <text x="222" y="114" textAnchor="middle" fontSize="11" fill="#2563EB">a favor / duty</text></>),
  'trap-hard-hardly': (uid) => (<><rect x="18" y="44" width="122" height="88" rx="12" fill="#ECFDF5" stroke="#10B981" strokeWidth="2.5"/>
      <text x="79" y="80" textAnchor="middle" fontSize="17" fontWeight="900" fill="#047857">HARD</text>
      <text x="79" y="106" textAnchor="middle" fontSize="12" fill="#059669">Chăm chỉ / Khó</text>
      <rect x="160" y="44" width="122" height="88" rx="12" fill="#FEF2F2" stroke="#EF4444" strokeWidth="2.5"/>
      <text x="221" y="80" textAnchor="middle" fontSize="17" fontWeight="900" fill="#DC2626">HARDLY</text>
      <text x="221" y="106" textAnchor="middle" fontSize="12" fill="#EF4444">Hầu như KHÔNG</text></>),
  'trap-most-almost': (uid) => (<><rect x="18" y="42" width="122" height="92" rx="12" fill="#EFF6FF" stroke="#2563EB" strokeWidth="2.5"/>
      <text x="79" y="76" textAnchor="middle" fontSize="17" fontWeight="900" fill="#1D4ED8">MOST</text>
      <text x="79" y="98" textAnchor="middle" fontSize="11" fill="#2563EB">most + N(s)</text>
      <text x="79" y="116" textAnchor="middle" fontSize="11" fill="#64748B">most of the...</text>
      <rect x="160" y="42" width="122" height="92" rx="12" fill="#F5F3FF" stroke="#8B5CF6" strokeWidth="2.5"/>
      <text x="221" y="76" textAnchor="middle" fontSize="17" fontWeight="900" fill="#6D28D9">ALMOST</text>
      <text x="221" y="98" textAnchor="middle" fontSize="11" fill="#7C3AED">almost all / every</text>
      <text x="221" y="116" textAnchor="middle" fontSize="11" fill="#64748B">(Cấm: almost + N)</text></>),
  'trap-beside-besides': (uid) => (<><rect x="18" y="44" width="122" height="88" rx="12" fill="#EFF6FF" stroke="#2563EB" strokeWidth="2.5"/>
      <text x="79" y="80" textAnchor="middle" fontSize="17" fontWeight="900" fill="#1D4ED8">BESIDE</text>
      <text x="79" y="106" textAnchor="middle" fontSize="12" fill="#2563EB">Bên cạnh (vị trí)</text>
      <rect x="160" y="44" width="122" height="88" rx="12" fill="#ECFDF5" stroke="#10B981" strokeWidth="2.5"/>
      <text x="221" y="80" textAnchor="middle" fontSize="17" fontWeight="900" fill="#047857">BESIDES</text>
      <text x="221" y="106" textAnchor="middle" fontSize="12" fill="#059669">Ngoài ra (+ thêm)</text></>),
  'trap-late-lately': (uid) => (<><rect x="18" y="44" width="122" height="88" rx="12" fill="#FEF3C7" stroke="#F59E0B" strokeWidth="2.5"/>
      <text x="79" y="80" textAnchor="middle" fontSize="17" fontWeight="900" fill="#B45309">LATE</text>
      <text x="79" y="106" textAnchor="middle" fontSize="12" fill="#D97706">Muộn / Trễ giờ</text>
      <rect x="160" y="44" width="122" height="88" rx="12" fill="#EFF6FF" stroke="#2563EB" strokeWidth="2.5"/>
      <text x="221" y="80" textAnchor="middle" fontSize="17" fontWeight="900" fill="#1D4ED8">LATELY</text>
      <text x="221" y="106" textAnchor="middle" fontSize="12" fill="#2563EB">Gần đây (have V3)</text></>),
  'trap-used-to': (uid) => (<><rect x="18" y="42" width="122" height="92" rx="12" fill="#EFF6FF" stroke="#2563EB" strokeWidth="2.5"/>
      <text x="79" y="76" textAnchor="middle" fontSize="14" fontWeight="900" fill="#1D4ED8">USED TO + V0</text>
      <text x="79" y="104" textAnchor="middle" fontSize="12" fill="#2563EB">Đã từng (quá khứ)</text>
      <rect x="160" y="42" width="122" height="92" rx="12" fill="#ECFDF5" stroke="#10B981" strokeWidth="2.5"/>
      <text x="221" y="76" textAnchor="middle" fontSize="13" fontWeight="900" fill="#047857">BE USED TO V-ing</text>
      <text x="221" y="104" textAnchor="middle" fontSize="12" fill="#059669">Quen với việc gì</text></>),
  'trap-percent-percentage': (uid) => (<><rect x="18" y="44" width="122" height="88" rx="12" fill="#EFF6FF" stroke="#2563EB" strokeWidth="2.5"/>
      <text x="79" y="78" textAnchor="middle" fontSize="16" fontWeight="900" fill="#1D4ED8">50 PERCENT</text>
      <text x="79" y="104" textAnchor="middle" fontSize="11" fill="#2563EB">Đi sau CON SỐ</text>
      <rect x="160" y="44" width="122" height="88" rx="12" fill="#ECFDF5" stroke="#10B981" strokeWidth="2.5"/>
      <text x="221" y="78" textAnchor="middle" fontSize="14" fontWeight="900" fill="#047857">PERCENTAGE</text>
      <text x="221" y="104" textAnchor="middle" fontSize="11" fill="#059669">a high percentage</text></>),
  'trap-cost-price': (uid) => (<><rect x="18" y="44" width="122" height="88" rx="12" fill="#FFF7ED" stroke="#F97316" strokeWidth="2.5"/>
      <text x="79" y="80" textAnchor="middle" fontSize="17" fontWeight="900" fill="#C2410C">COST</text>
      <text x="79" y="106" textAnchor="middle" fontSize="11" fill="#EA580C">Chi phí sản xuất</text>
      <rect x="160" y="44" width="122" height="88" rx="12" fill="#ECFDF5" stroke="#10B981" strokeWidth="2.5"/>
      <text x="221" y="80" textAnchor="middle" fontSize="17" fontWeight="900" fill="#047857">PRICE</text>
      <text x="221" y="106" textAnchor="middle" fontSize="11" fill="#059669">Giá niêm yết bán ra</text></>),
  'trap-accept-except': (uid) => (<><rect x="18" y="44" width="122" height="88" rx="12" fill="#ECFDF5" stroke="#10B981" strokeWidth="2.5"/>
      <text x="79" y="80" textAnchor="middle" fontSize="17" fontWeight="900" fill="#047857">ACCEPT (v)</text>
      <text x="79" y="106" textAnchor="middle" fontSize="12" fill="#059669">Chấp nhận ✓</text>
      <rect x="160" y="44" width="122" height="88" rx="12" fill="#FEF2F2" stroke="#EF4444" strokeWidth="2.5"/>
      <text x="221" y="80" textAnchor="middle" fontSize="16" fontWeight="900" fill="#DC2626">EXCEPT (p)</text>
      <text x="221" y="106" textAnchor="middle" fontSize="12" fill="#EF4444">Ngoại trừ ✕</text></>),
  'trap-advice-advise': (uid) => (<><rect x="18" y="44" width="122" height="88" rx="12" fill="#EFF6FF" stroke="#2563EB" strokeWidth="2.5"/>
      <text x="79" y="80" textAnchor="middle" fontSize="17" fontWeight="900" fill="#1D4ED8">ADVICE (n)</text>
      <text x="79" y="106" textAnchor="middle" fontSize="11" fill="#2563EB">Lời khuyên (không s)</text>
      <rect x="160" y="44" width="122" height="88" rx="12" fill="#ECFDF5" stroke="#10B981" strokeWidth="2.5"/>
      <text x="221" y="80" textAnchor="middle" fontSize="17" fontWeight="900" fill="#047857">ADVISE (v)</text>
      <text x="221" y="106" textAnchor="middle" fontSize="11" fill="#059669">Khuyên bảo (+ O to V)</text></>),
};

export const ToeicTrapVisual: React.FC<{
  trapId: ToeicTrapVisualId;
  theme?: 'light' | 'dark';
  animated?: boolean;
  showTip?: boolean;
  className?: string;
  size?: number | string;
}> = ({ trapId, theme = 'light', animated = true, showTip = true, className = '', size = 300 }) => {
  const uid = useId().replace(/:/g, '');
  const meta = TOEIC_TRAPS_META[trapId] ?? TOEIC_TRAPS_META['trap-affect-effect'];
  const renderGraphic = TRAP_RENDERERS[trapId] ?? TRAP_RENDERERS['trap-affect-effect'];
  const isDark = theme === 'dark';

  return (
    <figure className={`inline-flex flex-col items-center ${className}`}>
      <svg
        viewBox="0 0 300 180"
        width={size}
        style={{ height: "auto", maxWidth: "100%" }}
        role="img"
        aria-label={`Phân biệt bẫy TOEIC: ${meta.pair} — ${meta.tip}`}
        className={`w-full max-w-[320px] rounded-2xl p-2 ${
          isDark ? 'bg-slate-900 ring-1 ring-slate-700/80' : 'bg-slate-50/90 ring-1 ring-slate-200/80'
        } ${animated ? '' : '[&_animate]:hidden [&_animateTransform]:hidden'}`}
      >
        <title>{meta.pair}</title>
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
      {showTip && (
        <figcaption className={`mt-2 max-w-[320px] text-center text-xs ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
          <div className={`font-semibold ${isDark ? 'text-slate-200' : 'text-slate-800'}`}>{meta.pair}</div>
          <div className="mt-0.5 text-[11px]">{meta.tip}</div>
        </figcaption>
      )}
    </figure>
  );
};

export default ToeicTrapVisual;
