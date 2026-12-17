import React, { useId } from 'react';

/**
 * ============================================================================
 * GRAMMARPRO.IO.VN — 30 ANIMATED SVGs: 15 GAMIFICATION BADGES + 15 PART 6/7 DOCS
 * ============================================================================
 * - 15 Achievement & Streak Badges for User Profile, Diagnostic & FSRS Milestones
 * - 15 TOEIC Part 6 & Part 7 Passage Type Visuals (Memo, Invoice, Job Ad, Chat...)
 */

export type BadgeOrSceneId =
  | 'badge-first-diagnostic'
  | 'badge-streak-7'
  | 'badge-streak-30'
  | 'badge-streak-100'
  | 'badge-vocab-100'
  | 'badge-vocab-500'
  | 'badge-vocab-1000'
  | 'badge-grammar-53'
  | 'badge-part5-sniper'
  | 'badge-toeic-500'
  | 'badge-toeic-750'
  | 'badge-toeic-900'
  | 'badge-speed-runner'
  | 'badge-zero-mistake'
  | 'badge-vip-founder'
  | 'doc-email-memo'
  | 'doc-job-posting'
  | 'doc-invoice-order'
  | 'doc-press-release'
  | 'doc-chat-thread'
  | 'doc-schedule-table'
  | 'doc-customer-review'
  | 'doc-notice-poster'
  | 'doc-web-form'
  | 'doc-chart-report'
  | 'doc-manual-guide'
  | 'doc-policy-rules'
  | 'doc-shipment-track'
  | 'doc-floor-plan'
  | 'doc-event-invite';

export const BADGES_AND_SCENES_META: Record<
  BadgeOrSceneId,
  { id: BadgeOrSceneId; group: string; label: string; subtitle: string }
> = {
  'badge-first-diagnostic': { id: 'badge-first-diagnostic', group: "Huy hiệu Thành tựu (Gamification)", label: "Khởi Đầu AI Diagnostic", subtitle: "Hoàn thành bài kiểm tra trình độ IRT 3PL đầu tiên" },
  'badge-streak-7': { id: 'badge-streak-7', group: "Huy hiệu Thành tựu (Gamification)", label: "Chuỗi 7 Ngày Liên Tiếp", subtitle: "Duy trì thói quen học tập 1 tuần không gián đoạn" },
  'badge-streak-30': { id: 'badge-streak-30', group: "Huy hiệu Thành tựu (Gamification)", label: "Chuỗi 30 Ngày Bền Bỉ", subtitle: "30 ngày liên tiếp luyện ngữ pháp & từ vựng FSRS" },
  'badge-streak-100': { id: 'badge-streak-100', group: "Huy hiệu Thành tựu (Gamification)", label: "Huyền Thoại 100 Ngày", subtitle: "Kỷ luật thép 100 ngày tự học tiếng Anh liên tục" },
  'badge-vocab-100': { id: 'badge-vocab-100', group: "Huy hiệu Thành tựu (Gamification)", label: "Chinh Phục 100 Từ TOEIC", subtitle: "Ghi nhớ bền vững 100 từ vựng đầu tiên qua FSRS-4.5" },
  'badge-vocab-500': { id: 'badge-vocab-500', group: "Huy hiệu Thành tựu (Gamification)", label: "Bậc Thầy 500 Từ TOEIC", subtitle: "Nắm vững 50% kho từ vựng thương mại cốt lõi" },
  'badge-vocab-1000': { id: 'badge-vocab-1000', group: "Huy hiệu Thành tựu (Gamification)", label: "Đại Sư 1.000 Từ TOEIC", subtitle: "Phủ trọn bộ 1.000 từ vựng TOEIC công sở" },
  'badge-grammar-53': { id: 'badge-grammar-53', group: "Huy hiệu Thành tựu (Gamification)", label: "Hoàn Thành 53 Bài Ngữ Pháp", subtitle: "Nắm trọn 12 chuyên đề ngữ pháp tiếng Anh cốt lõi" },
  'badge-part5-sniper': { id: 'badge-part5-sniper', group: "Huy hiệu Thành tựu (Gamification)", label: "Xạ Thủ Part 5 (100% Chính Xác)", subtitle: "Giải đúng tuyệt đối 30/30 câu TOEIC Part 5" },
  'badge-toeic-500': { id: 'badge-toeic-500', group: "Huy hiệu Thành tựu (Gamification)", label: "Cột Mốc TOEIC 500+", subtitle: "Vượt ngưỡng nền tảng giao tiếp & đọc hiểu cơ bản" },
  'badge-toeic-750': { id: 'badge-toeic-750', group: "Huy hiệu Thành tựu (Gamification)", label: "Cột Mốc TOEIC 750+", subtitle: "Đạt trình độ làm việc chuyên nghiệp môi trường quốc tế" },
  'badge-toeic-900': { id: 'badge-toeic-900', group: "Huy hiệu Thành tựu (Gamification)", label: "Đỉnh Cao TOEIC 900+", subtitle: "Thành thạo xuất sắc tiếng Anh thương mại cao cấp" },
  'badge-speed-runner': { id: 'badge-speed-runner', group: "Huy hiệu Thành tựu (Gamification)", label: "Tốc Độ Phản Xạ (<15s/câu)", subtitle: "Xử lý câu hỏi ngữ pháp nhanh gấp đôi thời gian chuẩn" },
  'badge-zero-mistake': { id: 'badge-zero-mistake', group: "Huy hiệu Thành tựu (Gamification)", label: "Chuỗi Không Lỗi Sai", subtitle: "Trả lời đúng 20 câu liên tiếp không mắc bẫy nào" },
  'badge-vip-founder': { id: 'badge-vip-founder', group: "Huy hiệu Thành tựu (Gamification)", label: "Thành Viên VIP GrammarPro", subtitle: "Huy hiệu đặc quyền cho hội viên đồng hành" },
  'doc-email-memo': { id: 'doc-email-memo', group: "Dạng Văn Bản TOEIC Part 6–7", label: "Email & Thông Báo Nội Bộ (Memo)", subtitle: "To / From / Subject / Date — Dạng bài xuất hiện nhiều nhất Part 7" },
  'doc-job-posting': { id: 'doc-job-posting', group: "Dạng Văn Bản TOEIC Part 6–7", label: "Tin Tuyển Dụng (Job Advertisement)", subtitle: "Requirements, Qualifications & How to Apply" },
  'doc-invoice-order': { id: 'doc-invoice-order', group: "Dạng Văn Bản TOEIC Part 6–7", label: "Đơn Hàng & Hóa Đơn (Order Form)", subtitle: "Item, Quantity, Subtotal, Tax & Shipping Fee" },
  'doc-press-release': { id: 'doc-press-release', group: "Dạng Văn Bản TOEIC Part 6–7", label: "Thông Cáo Báo Chí (Press Release)", subtitle: "FOR IMMEDIATE RELEASE — Công bố sản phẩm / sáp nhập" },
  'doc-chat-thread': { id: 'doc-chat-thread', group: "Dạng Văn Bản TOEIC Part 6–7", label: "Chuỗi Tin Nhắn Nhóm (Text Message Chain)", subtitle: "Hội thoại ngắn 2–4 người, hay hỏi ngụ ý câu nói (Implied Meaning)" },
  'doc-schedule-table': { id: 'doc-schedule-table', group: "Dạng Văn Bản TOEIC Part 6–7", label: "Lịch Trình & Thời Khóa Biểu (Schedule)", subtitle: "Đối chiếu thời gian, diễn giả và phòng họp trong bài đọc đôi/ba" },
  'doc-customer-review': { id: 'doc-customer-review', group: "Dạng Văn Bản TOEIC Part 6–7", label: "Đánh Giá Khách Hàng (Product Review)", subtitle: "Phân tích thái độ, điểm khen/chê và phản hồi từ quản lý" },
  'doc-notice-poster': { id: 'doc-notice-poster', group: "Dạng Văn Bản TOEIC Part 6–7", label: "Thông Báo Công Cộng (Public Notice)", subtitle: "Bảo trì thang máy, đóng đường, thay đổi giờ mở cửa" },
  'doc-web-form': { id: 'doc-web-form', group: "Dạng Văn Bản TOEIC Part 6–7", label: "Biểu Mẫu Trực Tuyến (Online Form)", subtitle: "Đăng ký hội thảo, phản hồi dịch vụ, đặt hàng online" },
  'doc-chart-report': { id: 'doc-chart-report', group: "Dạng Văn Bản TOEIC Part 6–7", label: "Báo Cáo Số Liệu (Chart & Table)", subtitle: "Kết hợp đọc biểu đồ doanh thu với email phân tích" },
  'doc-manual-guide': { id: 'doc-manual-guide', group: "Dạng Văn Bản TOEIC Part 6–7", label: "Hướng Dẫn Sử Dụng (User Manual)", subtitle: "Quy trình từng bước, cảnh báo an toàn & xử lý sự cố" },
  'doc-policy-rules': { id: 'doc-policy-rules', group: "Dạng Văn Bản TOEIC Part 6–7", label: "Chính Sách & Nội Quy (Company Policy)", subtitle: "Chính sách hoàn tiền, nghỉ phép, bảo hành & bảo mật" },
  'doc-shipment-track': { id: 'doc-shipment-track', group: "Dạng Văn Bản TOEIC Part 6–7", label: "Theo Dõi Vận Đơn (Tracking Status)", subtitle: "Ordered → Packed → In Transit → Delivered" },
  'doc-floor-plan': { id: 'doc-floor-plan', group: "Dạng Văn Bản TOEIC Part 6–7", label: "Sơ Đồ Mặt Bằng (Floor Plan / Map)", subtitle: "Hay gặp trong Listening Part 3–4 & Reading Part 7" },
  'doc-event-invite': { id: 'doc-event-invite', group: "Dạng Văn Bản TOEIC Part 6–7", label: "Thiệp Mời Sự Kiện (Event Invitation)", subtitle: "RSVP, Venue, Dress Code & Keynote Speaker" },
};

const RENDERERS_30: Record<BadgeOrSceneId, (uid: string) => React.ReactNode> = {
  'badge-first-diagnostic': (uid) => (<><polygon points="150,22 214,58 214,122 150,158 86,122 86,58" fill={`url(#${uid}-gBlueSoft)`} stroke="#2563EB" strokeWidth="4" strokeLinejoin="round"/>
      <circle cx="150" cy="90" r="30" fill="#2563EB"><animate attributeName="r" values="28;32;28" dur="2.2s" repeatCount="indefinite"/></circle>
      <text x="150" y="96" textAnchor="middle" fontSize="18" fontWeight="900" fill="#FFFFFF">AI</text>
      <circle cx="150" cy="36" r="5" fill="#FBBF24"/></>),
  'badge-streak-7': (uid) => (<><circle cx="150" cy="90" r="58" fill="#FFF7ED" stroke="#F97316" strokeWidth="5"/>
      <path d="M150 40 C174 68 182 88 176 110 C172 126 162 134 150 134 C138 134 128 126 124 110 C118 88 126 68 150 40 Z" fill="#F97316"/>
      <text x="150" y="108" textAnchor="middle" fontSize="26" fontWeight="900" fill="#FFFBEB">7</text></>),
  'badge-streak-30': (uid) => (<><circle cx="150" cy="90" r="58" fill="#FEF2F2" stroke="#EF4444" strokeWidth="5"/>
      <circle cx="150" cy="90" r="48" fill="none" stroke="#F97316" strokeWidth="2.5" strokeDasharray="8 6">
        <animateTransform attributeName="transform" type="rotate" from="0 150 90" to="360 150 90" dur="12s" repeatCount="indefinite"/>
      </circle>
      <text x="150" y="96" textAnchor="middle" fontSize="30" fontWeight="900" fill="#DC2626">30</text>
      <text x="150" y="118" textAnchor="middle" fontSize="11" fontWeight="800" fill="#EA580C">DAYS</text></>),
  'badge-streak-100': (uid) => (<><polygon points="150,20 218,54 206,130 150,160 94,130 82,54" fill="#0F172A" stroke="#F59E0B" strokeWidth="4" strokeLinejoin="round"/>
      <text x="150" y="94" textAnchor="middle" fontSize="28" fontWeight="900" fill="#FDE047">100</text>
      <text x="150" y="116" textAnchor="middle" fontSize="11" fontWeight="800" fill="#38BDF8">LEGEND</text>
      <circle cx="150" cy="40" r="6" fill="#F59E0B"><animate attributeName="opacity" values="0.4;1;0.4" dur="1.6s" repeatCount="indefinite"/></circle></>),
  'badge-vocab-100': (uid) => (<><rect x="86" y="34" width="128" height="112" rx="18" fill={`url(#${uid}-gGreenSoft)`} stroke="#10B981" strokeWidth="4"/>
      <text x="150" y="92" textAnchor="middle" fontSize="30" fontWeight="900" fill="#047857">100</text>
      <text x="150" y="118" textAnchor="middle" fontSize="12" fontWeight="800" fill="#059669">WORDS</text></>),
  'badge-vocab-500': (uid) => (<><rect x="86" y="34" width="128" height="112" rx="18" fill={`url(#${uid}-gBlueSoft)`} stroke="#2563EB" strokeWidth="4"/>
      <text x="150" y="92" textAnchor="middle" fontSize="30" fontWeight="900" fill="#1D4ED8">500</text>
      <text x="150" y="118" textAnchor="middle" fontSize="12" fontWeight="800" fill="#2563EB">WORDS</text></>),
  'badge-vocab-1000': (uid) => (<><polygon points="150,22 220,62 220,118 150,158 80,118 80,62" fill={`url(#${uid}-gAmber)`} stroke="#92400E" strokeWidth="4" strokeLinejoin="round"/>
      <text x="150" y="94" textAnchor="middle" fontSize="28" fontWeight="900" fill="#78350F">1000</text>
      <text x="150" y="116" textAnchor="middle" fontSize="11" fontWeight="900" fill="#92400E">VOCAB MASTER</text></>),
  'badge-grammar-53': (uid) => (<><circle cx="150" cy="90" r="58" fill="#1E3A8A" stroke="#38BDF8" strokeWidth="4"/>
      <text x="150" y="94" textAnchor="middle" fontSize="30" fontWeight="900" fill="#FFFFFF">53/53</text>
      <text x="150" y="118" textAnchor="middle" fontSize="11" fontWeight="800" fill="#38BDF8">GRAMMAR PRO</text></>),
  'badge-part5-sniper': (uid) => (<><circle cx="150" cy="90" r="54" fill="#FEF2F2" stroke="#EF4444" strokeWidth="4"/>
      <circle cx="150" cy="90" r="34" fill="#FFFFFF" stroke="#EF4444" strokeWidth="3"/>
      <circle cx="150" cy="90" r="14" fill="#EF4444"><animate attributeName="r" values="12;16;12" dur="1.6s" repeatCount="indefinite"/></circle>
      <text x="150" y="162" textAnchor="middle" fontSize="11" fontWeight="900" fill="#DC2626">PART 5 SNIPER</text></>),
  'badge-toeic-500': (uid) => (<><path d="M96 34 H204 V96 C204 128 178 148 150 158 C122 148 96 128 96 96 Z" fill="#ECFDF5" stroke="#10B981" strokeWidth="4"/>
      <text x="150" y="96" textAnchor="middle" fontSize="26" fontWeight="900" fill="#047857">500+</text>
      <text x="150" y="120" textAnchor="middle" fontSize="11" fontWeight="800" fill="#059669">TOEIC READY</text></>),
  'badge-toeic-750': (uid) => (<><path d="M96 34 H204 V96 C204 128 178 148 150 158 C122 148 96 128 96 96 Z" fill="#EFF6FF" stroke="#2563EB" strokeWidth="4"/>
      <text x="150" y="96" textAnchor="middle" fontSize="26" fontWeight="900" fill="#1D4ED8">750+</text>
      <text x="150" y="120" textAnchor="middle" fontSize="11" fontWeight="800" fill="#2563EB">PROFESSIONAL</text></>),
  'badge-toeic-900': (uid) => (<><path d="M94 32 H206 V96 C206 130 180 150 150 160 C120 150 94 130 94 96 Z" fill="#0F172A" stroke="#F59E0B" strokeWidth="4"/>
      <text x="150" y="96" textAnchor="middle" fontSize="28" fontWeight="900" fill="#FDE047">900+</text>
      <text x="150" y="120" textAnchor="middle" fontSize="11" fontWeight="800" fill="#F59E0B">ELITE MASTER</text></>),
  'badge-speed-runner': (uid) => (<><circle cx="150" cy="90" r="56" fill="#EFF6FF" stroke="#3B82F6" strokeWidth="4"/>
      <polygon points="158,42 120,96 148,96 140,138 180,82 152,82" fill="#F59E0B" stroke="#B45309" strokeWidth="2">
        <animate attributeName="opacity" values="0.65;1;0.65" dur="1.4s" repeatCount="indefinite"/>
      </polygon></>),
  'badge-zero-mistake': (uid) => (<><circle cx="150" cy="90" r="56" fill={`url(#${uid}-gGreen)`}/>
      <polyline points="118,92 140,114 184,68" fill="none" stroke="#FFFFFF" strokeWidth="9" strokeLinecap="round" strokeLinejoin="round"/></>),
  'badge-vip-founder': (uid) => (<><polygon points="150,24 212,68 188,144 112,144 88,68" fill={`url(#${uid}-gIndigo)`} stroke="#312E81" strokeWidth="3.5" strokeLinejoin="round"/>
      <text x="150" y="98" textAnchor="middle" fontSize="22" fontWeight="900" fill="#FFFFFF">VIP ★</text></>),
  'doc-email-memo': (uid) => (<><rect x="46" y="24" width="208" height="132" rx="12" fill="#FFFFFF" stroke="#2563EB" strokeWidth="3"/>
      <rect x="46" y="24" width="208" height="32" rx="10" fill="#2563EB"/>
      <text x="64" y="45" fontSize="12" fontWeight="800" fill="#FFFFFF">MEMO / EMAIL</text>
      <line x1="64" y1="74" x2="146" y2="74" stroke="#93C5FD" strokeWidth="4.5" strokeLinecap="round"/>
      <line x1="64" y1="94" x2="230" y2="94" stroke="#CBD5E1" strokeWidth="4.5" strokeLinecap="round"/>
      <line x1="64" y1="114" x2="210" y2="114" stroke="#CBD5E1" strokeWidth="4.5" strokeLinecap="round"/>
      <line x1="64" y1="134" x2="180" y2="134" stroke="#CBD5E1" strokeWidth="4.5" strokeLinecap="round"/></>),
  'doc-job-posting': (uid) => (<><rect x="52" y="22" width="196" height="136" rx="12" fill="#FFFFFF" stroke="#10B981" strokeWidth="3"/>
      <rect x="70" y="38" width="96" height="22" rx="6" fill="#10B981"/>
      <text x="118" y="53" textAnchor="middle" fontSize="11" fontWeight="900" fill="#FFFFFF">WE'RE HIRING</text>
      <line x1="70" y1="78" x2="224" y2="78" stroke="#64748B" strokeWidth="4.5" strokeLinecap="round"/>
      <line x1="70" y1="98" x2="200" y2="98" stroke="#CBD5E1" strokeWidth="4.5" strokeLinecap="round"/>
      <rect x="70" y="118" width="84" height="22" rx="6" fill="#DBEAFE"/>
      <text x="112" y="133" textAnchor="middle" fontSize="11" fontWeight="800" fill="#1D4ED8">APPLY NOW</text></>),
  'doc-invoice-order': (uid) => (<><rect x="56" y="22" width="188" height="136" rx="10" fill="#FFFFFF" stroke="#334155" strokeWidth="2.5"/>
      <text x="74" y="46" fontSize="13" fontWeight="900" fill="#1E293B">INVOICE #402</text>
      <line x1="74" y1="58" x2="226" y2="58" stroke="#CBD5E1" strokeWidth="2"/>
      <line x1="74" y1="78" x2="174" y2="78" stroke="#94A3B8" strokeWidth="4" strokeLinecap="round"/>
      <line x1="196" y1="78" x2="226" y2="78" stroke="#2563EB" strokeWidth="4" strokeLinecap="round"/>
      <line x1="74" y1="98" x2="164" y2="98" stroke="#94A3B8" strokeWidth="4" strokeLinecap="round"/>
      <line x1="196" y1="98" x2="226" y2="98" stroke="#2563EB" strokeWidth="4" strokeLinecap="round"/>
      <rect x="148" y="118" width="78" height="24" rx="6" fill="#ECFDF5" stroke="#10B981" strokeWidth="2"/>
      <text x="187" y="134" textAnchor="middle" fontSize="11" fontWeight="900" fill="#047857">TOTAL $</text></>),
  'doc-press-release': (uid) => (<><rect x="46" y="24" width="208" height="132" rx="10" fill="#FFFBEB" stroke="#D97706" strokeWidth="3"/>
      <rect x="64" y="38" width="172" height="22" rx="4" fill="#1E293B"/>
      <text x="150" y="53" textAnchor="middle" fontSize="11" fontWeight="900" fill="#FDE047">PRESS RELEASE</text>
      <line x1="64" y1="78" x2="232" y2="78" stroke="#92400E" strokeWidth="4.5" strokeLinecap="round"/>
      <line x1="64" y1="98" x2="218" y2="98" stroke="#D97706" strokeWidth="4" strokeLinecap="round" opacity="0.6"/>
      <line x1="64" y1="118" x2="228" y2="118" stroke="#D97706" strokeWidth="4" strokeLinecap="round" opacity="0.6"/></>),
  'doc-chat-thread': (uid) => (<><rect x="34" y="26" width="144" height="36" rx="12" fill="#EFF6FF" stroke="#2563EB" strokeWidth="2"/>
      <line x1="50" y1="44" x2="156" y2="44" stroke="#2563EB" strokeWidth="4" strokeLinecap="round"/>
      <rect x="122" y="72" width="144" height="36" rx="12" fill="#10B981"/>
      <line x1="138" y1="90" x2="242" y2="90" stroke="#FFFFFF" strokeWidth="4" strokeLinecap="round"/>
      <rect x="34" y="118" width="130" height="36" rx="12" fill="#EFF6FF" stroke="#2563EB" strokeWidth="2">
        <animate attributeName="opacity" values="0.6;1;0.6" dur="2s" repeatCount="indefinite"/>
      </rect>
      <line x1="50" y1="136" x2="136" y2="136" stroke="#2563EB" strokeWidth="4" strokeLinecap="round"/></>),
  'doc-schedule-table': (uid) => (<><rect x="44" y="26" width="212" height="128" rx="10" fill="#FFFFFF" stroke="#334155" strokeWidth="2.5"/>
      <rect x="44" y="26" width="212" height="30" rx="8" fill="#1E293B"/>
      <text x="150" y="46" textAnchor="middle" fontSize="12" fontWeight="800" fill="#FFFFFF">AGENDA / SCHEDULE</text>
      <line x1="112" y1="56" x2="112" y2="154" stroke="#CBD5E1" strokeWidth="2"/>
      <line x1="44" y1="90" x2="256" y2="90" stroke="#CBD5E1" strokeWidth="2"/>
      <line x1="44" y1="122" x2="256" y2="122" stroke="#CBD5E1" strokeWidth="2"/>
      <text x="78" y="78" textAnchor="middle" fontSize="11" fontWeight="700" fill="#2563EB">09:00</text>
      <text x="78" y="110" textAnchor="middle" fontSize="11" fontWeight="700" fill="#2563EB">11:30</text>
      <text x="78" y="142" textAnchor="middle" fontSize="11" fontWeight="700" fill="#2563EB">14:00</text></>),
  'doc-customer-review': (uid) => (<><rect x="44" y="28" width="212" height="124" rx="12" fill="#FFFFFF" stroke="#F59E0B" strokeWidth="2.5"/>
      <text x="150" y="60" textAnchor="middle" fontSize="22" fill="#F59E0B">★★★★☆</text>
      <line x1="68" y1="84" x2="232" y2="84" stroke="#64748B" strokeWidth="4.5" strokeLinecap="round"/>
      <line x1="68" y1="104" x2="212" y2="104" stroke="#CBD5E1" strokeWidth="4.5" strokeLinecap="round"/>
      <line x1="68" y1="124" x2="176" y2="124" stroke="#CBD5E1" strokeWidth="4.5" strokeLinecap="round"/></>),
  'doc-notice-poster': (uid) => (<><rect x="64" y="22" width="172" height="136" rx="12" fill="#FEF2F2" stroke="#EF4444" strokeWidth="3"/>
      <rect x="82" y="38" width="136" height="26" rx="6" fill="#EF4444"/>
      <text x="150" y="56" textAnchor="middle" fontSize="13" fontWeight="900" fill="#FFFFFF">NOTICE!</text>
      <line x1="84" y1="86" x2="216" y2="86" stroke="#991B1B" strokeWidth="4.5" strokeLinecap="round"/>
      <line x1="84" y1="108" x2="196" y2="108" stroke="#DC2626" strokeWidth="4" strokeLinecap="round" opacity="0.6"/>
      <line x1="84" y1="128" x2="176" y2="128" stroke="#DC2626" strokeWidth="4" strokeLinecap="round" opacity="0.6"/></>),
  'doc-web-form': (uid) => (<><rect x="44" y="26" width="212" height="128" rx="12" fill="#FFFFFF" stroke="#2563EB" strokeWidth="2.5"/>
      <rect x="64" y="44" width="172" height="22" rx="6" fill="#F1F5F9" stroke="#CBD5E1" strokeWidth="1.5"/>
      <rect x="64" y="76" width="172" height="22" rx="6" fill="#F1F5F9" stroke="#CBD5E1" strokeWidth="1.5"/>
      <rect x="104" y="112" width="92" height="26" rx="8" fill="#2563EB"><animate attributeName="opacity" values="0.75;1;0.75" dur="2s" repeatCount="indefinite"/></rect>
      <text x="150" y="129" textAnchor="middle" fontSize="11" fontWeight="800" fill="#FFFFFF">SUBMIT</text></>),
  'doc-chart-report': (uid) => (<><rect x="44" y="24" width="212" height="132" rx="12" fill="#FFFFFF" stroke="#334155" strokeWidth="2.5"/>
      <rect x="72" y="102" width="24" height="36" rx="4" fill="#93C5FD"/>
      <rect x="112" y="80" width="24" height="58" rx="4" fill="#3B82F6"/>
      <rect x="152" y="60" width="24" height="78" rx="4" fill="#2563EB"/>
      <rect x="192" y="44" width="24" height="94" rx="4" fill="#10B981"/></>),
  'doc-manual-guide': (uid) => (<><rect x="64" y="22" width="172" height="136" rx="10" fill="#EFF6FF" stroke="#1E3A8A" strokeWidth="3"/>
      <rect x="64" y="22" width="24" height="136" rx="4" fill="#1E3A8A"/>
      <text x="160" y="66" textAnchor="middle" fontSize="15" fontWeight="900" fill="#1E3A8A">MANUAL</text>
      <line x1="108" y1="88" x2="212" y2="88" stroke="#60A5FA" strokeWidth="4.5" strokeLinecap="round"/>
      <line x1="108" y1="108" x2="196" y2="108" stroke="#93C5FD" strokeWidth="4.5" strokeLinecap="round"/></>),
  'doc-policy-rules': (uid) => (<><rect x="56" y="22" width="188" height="136" rx="12" fill="#FFFFFF" stroke="#475569" strokeWidth="2.5"/>
      <text x="150" y="50" textAnchor="middle" fontSize="13" fontWeight="900" fill="#1E293B">POLICY & TERMS</text>
      <circle cx="80" cy="78" r="5" fill="#10B981"/><line x1="94" y1="78" x2="220" y2="78" stroke="#94A3B8" strokeWidth="4" strokeLinecap="round"/>
      <circle cx="80" cy="104" r="5" fill="#10B981"/><line x1="94" y1="104" x2="206" y2="104" stroke="#94A3B8" strokeWidth="4" strokeLinecap="round"/>
      <circle cx="80" cy="130" r="5" fill="#10B981"/><line x1="94" y1="130" x2="214" y2="130" stroke="#94A3B8" strokeWidth="4" strokeLinecap="round"/></>),
  'doc-shipment-track': (uid) => (<><line x1="48" y1="90" x2="252" y2="90" stroke="#CBD5E1" strokeWidth="5" strokeLinecap="round"/>
      <line x1="48" y1="90" x2="184" y2="90" stroke="#10B981" strokeWidth="5" strokeLinecap="round"/>
      <circle cx="48" cy="90" r="10" fill="#10B981"/><circle cx="116" cy="90" r="10" fill="#10B981"/>
      <circle cx="184" cy="90" r="12" fill="#2563EB"><animate attributeName="r" values="10;14;10" dur="1.6s" repeatCount="indefinite"/></circle>
      <circle cx="252" cy="90" r="10" fill="#E2E8F0" stroke="#94A3B8" strokeWidth="2.5"/>
      <text x="150" y="132" textAnchor="middle" fontSize="12" fontWeight="800" fill="#1D4ED8">IN TRANSIT · TRACKING</text></>),
  'doc-floor-plan': (uid) => (<><rect x="48" y="26" width="204" height="128" rx="8" fill="#EFF6FF" stroke="#2563EB" strokeWidth="3"/>
      <line x1="150" y1="26" x2="150" y2="108" stroke="#2563EB" strokeWidth="3"/>
      <line x1="48" y1="92" x2="118" y2="92" stroke="#2563EB" strokeWidth="3"/>
      <text x="98" y="64" textAnchor="middle" fontSize="12" fontWeight="800" fill="#1D4ED8">ROOM A</text>
      <text x="200" y="68" textAnchor="middle" fontSize="12" fontWeight="800" fill="#1D4ED8">HALL B</text>
      <circle cx="200" cy="126" r="8" fill="#EF4444"><animate attributeName="r" values="6;10;6" dur="1.8s" repeatCount="indefinite"/></circle></>),
  'doc-event-invite': (uid) => (<><rect x="52" y="28" width="196" height="124" rx="14" fill="#FFFBEB" stroke="#F59E0B" strokeWidth="3"/>
      <rect x="64" y="40" width="172" height="100" rx="8" fill="none" stroke="#FCD34D" strokeWidth="2" strokeDasharray="6 4"/>
      <text x="150" y="82" textAnchor="middle" fontSize="16" fontWeight="900" fill="#B45309">YOU'RE INVITED</text>
      <text x="150" y="108" textAnchor="middle" fontSize="12" fontWeight="700" fill="#D97706">RSVP · Gala & Conference</text></>),
};

export const ToeicBadgeOrScene: React.FC<{
  id: BadgeOrSceneId;
  theme?: 'light' | 'dark';
  animated?: boolean;
  showCaption?: boolean;
  className?: string;
  size?: number | string;
}> = ({ id, theme = 'light', animated = true, showCaption = true, className = '', size = 280 }) => {
  const uid = useId().replace(/:/g, '');
  const meta = BADGES_AND_SCENES_META[id] ?? BADGES_AND_SCENES_META['badge-first-diagnostic'];
  const renderGraphic = RENDERERS_30[id] ?? RENDERERS_30['badge-first-diagnostic'];
  const isDark = theme === 'dark';

  return (
    <figure className={`inline-flex flex-col items-center ${className}`}>
      <svg
        viewBox="0 0 300 180"
        width={size}
        style={{ height: "auto", maxWidth: "100%" }}
        role="img"
        aria-label={`${meta.label} — ${meta.subtitle}`}
        className={`w-full max-w-[300px] rounded-2xl p-2 transition-transform duration-300 hover:scale-[1.03] ${
          isDark ? 'bg-slate-900 ring-1 ring-slate-700/80' : 'bg-slate-50/90 ring-1 ring-slate-200/80'
        } ${animated ? '' : '[&_animate]:hidden [&_animateTransform]:hidden'}`}
      >
        <title>{meta.label}</title>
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
      {showCaption && (
        <figcaption className={`mt-2 max-w-[300px] text-center text-xs ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
          <div className={`font-semibold ${isDark ? 'text-slate-200' : 'text-slate-800'}`}>{meta.label}</div>
          <div className="mt-0.5 text-[11px]">{meta.subtitle}</div>
        </figcaption>
      )}
    </figure>
  );
};

export default ToeicBadgeOrScene;
