import React, { useId, useState } from 'react';

/**
 * ============================================================================
 * GRAMMARPRO.IO.VN — 104 ANIMATED SVG VISUAL ARCHETYPES (V3 ULTRA EDITION)
 * ============================================================================
 * Production-ready React + TypeScript library for Antigravity integration.
 * - 104 rich animated SVG scenes (viewBox="0 0 280 180") across 10 TOEIC Domains
 * - Interactive Click-to-Speak (Web Speech API) for English pronunciation
 * - Built-in Play/Pause animation & Light/Dark theme support
 * - Collision-free SVG gradients via React useId()
 * - Bilingual 3-tier Auto-Resolver (Exact -> English stem -> Vietnamese meaning)
 * - Zero external dependencies (~1.5–2.5 KB per rendered SVG), SEO-friendly
 */

export type VisualArchetypeId =
  | 'lock-contract'
  | 'document-sign'
  | 'gavel-dispute'
  | 'prohibit-ban'
  | 'shield-check'
  | 'scale-balance'
  | 'chart-up'
  | 'chart-down'
  | 'chart-wave'
  | 'chart-steady'
  | 'coin-growth'
  | 'wallet-cut'
  | 'invoice-bill'
  | 'bank-vault'
  | 'merge-circles'
  | 'split-branch'
  | 'target-hit'
  | 'rocket-launch'
  | 'handshake-deal'
  | 'hierarchy-org'
  | 'lightbulb-idea'
  | 'compass-guide'
  | 'calendar-shift'
  | 'clock-deadline'
  | 'cycle-renew'
  | 'conference-stage'
  | 'person-hire'
  | 'team-collab'
  | 'chat-notify'
  | 'megaphone-promo'
  | 'building-office'
  | 'headset-support'
  | 'truck-transit'
  | 'box-warehouse'
  | 'gears-process'
  | 'wrench-repair'
  | 'factory-produce'
  | 'magnifier-scan'
  | 'laptop-digital'
  | 'cloud-sync'
  | 'lock-cyber'
  | 'flask-research'
  | 'network-global'
  | 'plane-travel'
  | 'dining-hospitality'
  | 'leaf-eco'
  | 'heart-health'
  | 'trophy-award'
  | 'star-quality'
  | 'warning-alert'
  | 'barrier-obstacle'
  | 'cart-retail'
  | 'filter-select'
  | 'puzzle-fit'
  | 'magnet-attract'
  | 'book-training'
  | 'clipboard-checklist'
  | 'map-location'
  | 'battery-energy'
  | 'key-access'
  | 'radar-detect'
  | 'gift-benefit'
  | 'arrow-transform'
  | 'newspaper-press'
  | 'microphone-broadcast'
  | 'camera-media'
  | 'printer-publish'
  | 'presentation-slide'
  | 'crane-construct'
  | 'house-lease'
  | 'bridge-connect'
  | 'traffic-signal'
  | 'credit-card'
  | 'currency-exchange'
  | 'pie-marketshare'
  | 'calculator-budget'
  | 'email-envelope'
  | 'folder-archive'
  | 'id-badge'
  | 'phone-call'
  | 'vote-ballot'
  | 'ship-cargo'
  | 'train-commute'
  | 'weather-forecast'
  | 'museum-culture'
  | 'wifi-signal'
  | 'database-server'
  | 'ai-chip'
  | 'certificate-diploma'
  | 'feedback-survey'
  | 'hourglass-wait'
  | 'stopwatch-speed'
  | 'trash-cancel'
  | 'umbrella-risk'
  | 'crown-leader'
  | 'stairs-career'
  | 'briefcase-retire'
  | 'scale-warehouse'
  | 'barcode-scan'
  | 'recycle-green'
  | 'calendar-event'
  | 'ticket-pass'
  | 'link-chain'
  | 'flag-milestone';

export interface VocabVisualProps {
  archetype: VisualArchetypeId;
  word?: string;
  meaning?: string;
  theme?: 'light' | 'dark';
  animated?: boolean;
  speakOnClick?: boolean;
  showCaption?: boolean;
  className?: string;
  size?: number | string;
}

export interface ArchetypeMeta {
  id: VisualArchetypeId;
  group: string;
  labelVi: string;
  description: string;
  sampleWords: string[];
  enKeywords: string[];
  viKeywords: string[];
}

export interface ResolveInput {
  word: string;
  category?: string;
  meaningVi?: string;
  tags?: string[];
}

export const VISUAL_ARCHETYPES_META: Record<VisualArchetypeId, ArchetypeMeta> = {
  'lock-contract': {
    id: 'lock-contract',
    group: "Pháp lý & Hợp đồng",
    labelVi: "Ràng buộc & Pháp lý",
    description: "Hai bản hợp đồng khóa chặt bằng ổ khóa vàng và con dấu đỏ nhấp nháy",
    sampleWords: ["binding", "mandatory", "stipulate", "enforce", "comply", "obligate"],
    enKeywords: ["bind", "mandat", "stipulat", "enforc", "compl", "oblig", "strict", "legal", "law", "clause", "statut", "compulsor"],
    viKeywords: ["ràng buộc", "bắt buộc", "pháp lý", "quy định", "tuân thủ", "điều khoản"],
  },
  'document-sign': {
    id: 'document-sign',
    group: "Pháp lý & Hợp đồng",
    labelVi: "Phê duyệt & Ký kết",
    description: "Văn bản chính thức với nét bút ký tự động vẽ và dấu duyệt xanh",
    sampleWords: ["authorize", "ratify", "approve", "consent", "certify", "endorse"],
    enKeywords: ["authoriz", "ratif", "approv", "consent", "certif", "sign", "permit", "licens", "validat", "confirm", "notariz", "enact"],
    viKeywords: ["phê duyệt", "ký kết", "ủy quyền", "chứng nhận", "chấp thuận", "xác nhận"],
  },
  'gavel-dispute': {
    id: 'gavel-dispute',
    group: "Pháp lý & Hợp đồng",
    labelVi: "Tranh chấp & Phán quyết",
    description: "Chiếc búa tòa án gõ nhịp xuống đế gỗ kèm sóng chấn động",
    sampleWords: ["dispute", "litigation", "arbitrate", "verdict", "lawsuit", "claim"],
    enKeywords: ["disput", "litigat", "arbitrat", "verdict", "lawsuit", "claim", "sued", "court", "tribunal", "ruling", "appeal", "alleg"],
    viKeywords: ["tranh chấp", "kiện tụng", "phán quyết", "trọng tài", "khiếu nại", "tòa án"],
  },
  'prohibit-ban': {
    id: 'prohibit-ban',
    group: "Pháp lý & Hợp đồng",
    labelVi: "Cấm đoán & Hạn chế",
    description: "Biển báo cấm màu đỏ xoay nhẹ với tia cản trở",
    sampleWords: ["prohibit", "ban", "forbid", "restrict", "veto", "revoke"],
    enKeywords: ["prohibit", "ban", "forbid", "restrict", "veto", "revok", "forfeit", "nullif", "void", "abolish", "suspend", "bar"],
    viKeywords: ["cấm", "hạn chế", "thu hồi", "hủy bỏ", "đình chỉ", "bác bỏ"],
  },
  'shield-check': {
    id: 'shield-check',
    group: "Pháp lý & Hợp đồng",
    labelVi: "Bảo hành & Bồi hoàn",
    description: "Chiếc khiên bảo vệ tỏa sáng cùng dấu tích xác nhận an toàn",
    sampleWords: ["guarantee", "warranty", "insure", "safeguard", "reimburse", "compensate"],
    enKeywords: ["guarante", "warrant", "insur", "safeguard", "reimburs", "compensat", "protect", "secur", "refund", "coverag", "indemnif", "entitl"],
    viKeywords: ["bảo hành", "bảo đảm", "bồi hoàn", "bảo hiểm", "bảo vệ", "hoàn tiền"],
  },
  'scale-balance': {
    id: 'scale-balance',
    group: "Pháp lý & Hợp đồng",
    labelVi: "Cân bằng & Đàm phán",
    description: "Cán cân thương lượng dao động nhịp nhàng rồi giữ thăng bằng",
    sampleWords: ["negotiate", "compromise", "impartial", "budget", "equilibrium"],
    enKeywords: ["negotiat", "compromis", "impartial", "balanc", "equilibr", "fair", "mediat", "trade-off", "compar", "neutral", "parity"],
    viKeywords: ["đàm phán", "thương lượng", "cân bằng", "thỏa hiệp", "công bằng", "trung lập"],
  },
  'chart-up': {
    id: 'chart-up',
    group: "Tài chính & Xu hướng",
    labelVi: "Tăng trưởng & Bứt phá",
    description: "Biểu đồ cột tăng dần cùng mũi tên xanh vọt lên mạnh mẽ",
    sampleWords: ["surge", "soar", "escalate", "boost", "exceed", "prosper"],
    enKeywords: ["surg", "soar", "escalat", "boost", "exceed", "prosper", "increas", "grow", "rise", "peak", "boom", "thriv", "expand", "accelerat", "outperform"],
    viKeywords: ["tăng vọt", "tăng trưởng", "leo thang", "vượt trội", "bùng nổ", "mở rộng"],
  },
  'chart-down': {
    id: 'chart-down',
    group: "Tài chính & Xu hướng",
    labelVi: "Suy giảm & Cắt giảm",
    description: "Biểu đồ cột tụt dốc kèm mũi tên đỏ cảnh báo giảm mạnh",
    sampleWords: ["decline", "plummet", "slump", "decrease", "shrink", "deteriorate"],
    enKeywords: ["declin", "plummet", "slump", "decreas", "shrink", "deteriorat", "drop", "fall", "recess", "downturn", "curb", "diminish", "deficit", "dwindl"],
    viKeywords: ["suy giảm", "tụt dốc", "cắt giảm", "thu hẹp", "thâm hụt", "suy thoái"],
  },
  'chart-wave': {
    id: 'chart-wave',
    group: "Tài chính & Xu hướng",
    labelVi: "Dao động & Biến động",
    description: "Đường sóng hình sin với các điểm nút trượt lên xuống liên tục",
    sampleWords: ["fluctuate", "volatile", "unstable", "vary", "erratic"],
    enKeywords: ["fluctuat", "volatil", "unstabl", "vary", "variat", "erratic", "swing", "uncertain", "inconsistent", "turbulen"],
    viKeywords: ["dao động", "biến động", "bất ổn", "thất thường", "thay đổi"],
  },
  'chart-steady': {
    id: 'chart-steady',
    group: "Tài chính & Xu hướng",
    labelVi: "Ổn định & Bền vững",
    description: "Đường ngang phẳng ổn định với tín hiệu nhịp tim bình ổn",
    sampleWords: ["stabilize", "steady", "consistent", "stagnant", "maintain", "plateau"],
    enKeywords: ["stabiliz", "steady", "consistent", "stagnant", "maintain", "plateau", "uniform", "constant", "persist", "reliabl", "solid"],
    viKeywords: ["ổn định", "đều đặn", "duy trì", "nhất quán", "chững lại"],
  },
  'coin-growth': {
    id: 'coin-growth',
    group: "Tài chính & Xu hướng",
    labelVi: "Doanh thu & Lợi nhuận",
    description: "Chồng đồng tiền vàng xếp tầng kèm huy hiệu cộng lợi nhuận",
    sampleWords: ["revenue", "profit", "dividend", "lucrative", "surplus", "yield"],
    enKeywords: ["revenu", "profit", "dividend", "lucrativ", "surplu", "yield", "incom", "earn", "asset", "capital", "fund", "invest", "fiscal", "margin"],
    viKeywords: ["doanh thu", "lợi nhuận", "cổ tức", "sinh lời", "thặng dư", "vốn", "đầu tư"],
  },
  'wallet-cut': {
    id: 'wallet-cut',
    group: "Tài chính & Xu hướng",
    labelVi: "Chiết khấu & Tiết kiệm",
    description: "Thẻ giá màu đỏ nổi bật với ký hiệu phần trăm giảm giá",
    sampleWords: ["discount", "rebate", "affordable", "economical", "subsidize", "waive"],
    enKeywords: ["discount", "rebat", "afford", "econom", "subsidiz", "waiv", "coupon", "voucher", "bargain", "complimentar", "inexpensiv", "markdown", "thrifty"],
    viKeywords: ["giảm giá", "chiết khấu", "miễn phí", "tiết kiệm", "trợ cấp", "phải chăng"],
  },
  'invoice-bill': {
    id: 'invoice-bill',
    group: "Tài chính & Xu hướng",
    labelVi: "Hóa đơn & Thanh toán",
    description: "Tờ hóa đơn răng cưa kèm dấu thanh toán và con số tổng",
    sampleWords: ["invoice", "receipt", "billing", "remittance", "installment", "overdue"],
    enKeywords: ["invoic", "receipt", "bill", "remit", "installment", "payabl", "tax", "deduct", "expens", "fee", "charg", "statement", "ledger"],
    viKeywords: ["hóa đơn", "biên lai", "thanh toán", "trả góp", "chi phí", "thuế", "phí"],
  },
  'bank-vault': {
    id: 'bank-vault',
    group: "Tài chính & Xu hướng",
    labelVi: "Ngân hàng & Tín dụng",
    description: "Cột trụ ngân hàng vững chắc kèm luồng giao dịch an toàn",
    sampleWords: ["deposit", "withdraw", "mortgage", "loan", "credit", "collateral"],
    enKeywords: ["deposit", "withdraw", "mortgag", "loan", "credit", "collateral", "bank", "interest", "debt", "lend", "borrow", "account", "treasur"],
    viKeywords: ["ngân hàng", "gửi tiền", "rút tiền", "vay", "thế chấp", "tín dụng", "lãi suất"],
  },
  'merge-circles': {
    id: 'merge-circles',
    group: "Chiến lược & Quản trị",
    labelVi: "Sáp nhập & Tích hợp",
    description: "Hai vòng tròn doanh nghiệp trượt vào nhau và hợp nhất tỏa sáng",
    sampleWords: ["merge", "consolidate", "integrate", "incorporate", "unify"],
    enKeywords: ["merg", "consolidat", "integrat", "incorporat", "unif", "combin", "acquir", "acquisit", "joint", "coalit", "synerg", "amalgamat"],
    viKeywords: ["sáp nhập", "hợp nhất", "tích hợp", "thâu tóm", "liên doanh", "kết hợp"],
  },
  'split-branch': {
    id: 'split-branch',
    group: "Chiến lược & Quản trị",
    labelVi: "Phân bổ & Ủy quyền",
    description: "Luồng trung tâm tách đều thành 3 nhánh phân bổ nguồn lực",
    sampleWords: ["allocate", "distribute", "diversify", "delegate", "divide"],
    enKeywords: ["allocat", "distribut", "diversif", "delegat", "divid", "assign", "apportion", "branch", "segment", "dispers", "allot", "disburs"],
    viKeywords: ["phân bổ", "phân phối", "đa dạng hóa", "ủy quyền", "chia tách", "phân công"],
  },
  'target-hit': {
    id: 'target-hit',
    group: "Chiến lược & Quản trị",
    labelVi: "Mục tiêu & Chỉ tiêu",
    description: "Bia ngắm đồng tâm phát xung đỏ cùng mũi tên cắm chuẩn xác",
    sampleWords: ["achieve", "accomplish", "objective", "quota", "benchmark", "precise"],
    enKeywords: ["achiev", "accomplish", "objectiv", "quota", "benchmark", "precis", "target", "goal", "aim", "fulfill", "attain", "mileston", "accurat"],
    viKeywords: ["mục tiêu", "chỉ tiêu", "đạt được", "chính xác", "chuẩn mực", "hoàn thành"],
  },
  'rocket-launch': {
    id: 'rocket-launch',
    group: "Chiến lược & Quản trị",
    labelVi: "Ra mắt & Khởi chạy",
    description: "Tên lửa khởi chạy bay lên cùng luồng lửa rực sáng",
    sampleWords: ["launch", "inaugurate", "pioneer", "venture", "initiate", "unveil"],
    enKeywords: ["launch", "inaugurat", "pioneer", "ventur", "initiat", "unveil", "introduc", "debut", "startup", "innovat", "breakthrough", "commenc"],
    viKeywords: ["ra mắt", "khởi chạy", "tiên phong", "đổi mới", "bắt đầu", "khai trương"],
  },
  'handshake-deal': {
    id: 'handshake-deal',
    group: "Chiến lược & Quản trị",
    labelVi: "Hợp tác & Đồng thuận",
    description: "Hai mắt xích xanh lam và xanh lục móc chặt phát sáng ở tâm",
    sampleWords: ["agreement", "partner", "alliance", "consensus", "collaborate"],
    enKeywords: ["agreem", "partner", "allianc", "consensu", "collaborat", "cooperat", "mutual", "deal", "accord", "pact", "liaison", "unanimous"],
    viKeywords: ["hợp tác", "đối tác", "đồng thuận", "thỏa thuận", "liên minh", "đồng lòng"],
  },
  'hierarchy-org': {
    id: 'hierarchy-org',
    group: "Chiến lược & Quản trị",
    labelVi: "Cơ cấu & Quản trị",
    description: "Sơ đồ tổ chức 3 nhánh kết nối từ ban điều hành xuống phòng ban",
    sampleWords: ["executive", "subordinate", "supervise", "designate", "appoint"],
    enKeywords: ["executiv", "subordinat", "supervis", "designat", "appoint", "direct", "manag", "board", "committe", "department", "division", "oversee"],
    viKeywords: ["điều hành", "quản lý", "giám sát", "bổ nhiệm", "phòng ban", "cấp dưới", "lãnh đạo"],
  },
  'lightbulb-idea': {
    id: 'lightbulb-idea',
    group: "Chiến lược & Quản trị",
    labelVi: "Sáng kiến & Giải pháp",
    description: "Bóng đèn ý tưởng bật sáng với các tia sáng xung quanh",
    sampleWords: ["propose", "initiative", "strategy", "creative", "solution", "brainstorm"],
    enKeywords: ["propos", "initiativ", "strateg", "creativ", "solut", "brainstorm", "idea", "concept", "devis", "invent", "ingenious", "insight"],
    viKeywords: ["đề xuất", "sáng kiến", "chiến lược", "giải pháp", "sáng tạo", "ý tưởng"],
  },
  'compass-guide': {
    id: 'compass-guide',
    group: "Chiến lược & Quản trị",
    labelVi: "Định hướng & Lộ trình",
    description: "La bàn chiến lược với kim chỉ hướng quay tìm phương Bắc",
    sampleWords: ["orient", "navigate", "guideline", "direction", "roadmap", "vision"],
    enKeywords: ["orient", "navigat", "guidelin", "direct", "roadmap", "vision", "prospect", "forecast", "predict", "outlook", "steer", "path"],
    viKeywords: ["định hướng", "hướng dẫn", "lộ trình", "tầm nhìn", "dự báo", "phương hướng"],
  },
  'calendar-shift': {
    id: 'calendar-shift',
    group: "Thời gian & Sự kiện",
    labelVi: "Trì hoãn & Dời lịch",
    description: "Tờ lịch có mũi tên cong đẩy ngày hẹn sang thời điểm sau",
    sampleWords: ["postpone", "defer", "reschedule", "extend", "delay", "adjourn"],
    enKeywords: ["postpon", "defer", "reschedul", "extend", "delay", "adjourn", "tentativ", "itinerar", "schedul", "agenda", "calendar", "suspend"],
    viKeywords: ["trì hoãn", "dời lịch", "gia hạn", "lịch trình", "tạm hoãn", "lịch hẹn"],
  },
  'clock-deadline': {
    id: 'clock-deadline',
    group: "Thời gian & Sự kiện",
    labelVi: "Hạn chót & Khẩn cấp",
    description: "Đồng hồ với vùng đỏ cảnh báo và kim giây chạy gấp rút",
    sampleWords: ["urgent", "deadline", "punctual", "prompt", "overdue", "imminent"],
    enKeywords: ["urgent", "deadlin", "punctual", "prompt", "overdu", "imminent", "timely", "priorit", "expir", "immediat", "durat", "swift", "deadline"],
    viKeywords: ["khẩn cấp", "hạn chót", "đúng giờ", "kịp thời", "quá hạn", "ngay lập tức"],
  },
  'cycle-renew': {
    id: 'cycle-renew',
    group: "Thời gian & Sự kiện",
    labelVi: "Gia hạn & Tuần hoàn",
    description: "Hai mũi tên xanh lục và xanh lam xoay vòng tròn liên tục",
    sampleWords: ["renew", "replenish", "sustainable", "recurring", "turnover"],
    enKeywords: ["renew", "replenish", "sustain", "recurr", "turnov", "recycl", "updat", "refresh", "subscrib", "restor", "revamp", "routin", "periodic"],
    viKeywords: ["gia hạn", "tuần hoàn", "bền vững", "định kỳ", "tái chế", "bổ sung"],
  },
  'conference-stage': {
    id: 'conference-stage',
    group: "Thời gian & Sự kiện",
    labelVi: "Hội nghị & Sự kiện",
    description: "Bục diễn giả với micro và ánh đèn sân khấu hội thảo",
    sampleWords: ["conference", "seminar", "symposium", "keynote", "attendee", "banquet"],
    enKeywords: ["conferenc", "seminar", "symposium", "keynot", "attende", "banquet", "convention", "workshop", "forum", "exhibit", "gala", "host", "venue"],
    viKeywords: ["hội nghị", "hội thảo", "diễn giả", "tham dự", "tiệc", "triển lãm", "sự kiện"],
  },
  'person-hire': {
    id: 'person-hire',
    group: "Nhân sự & Giao tiếp",
    labelVi: "Tuyển dụng & Nhân sự",
    description: "Hồ sơ ứng viên kèm huy hiệu dấu cộng tuyển dụng mới",
    sampleWords: ["recruit", "hire", "applicant", "candidate", "onboard", "vacancy"],
    enKeywords: ["recruit", "hir", "applican", "candidat", "onboard", "vacanc", "resum", "interview", "staff", "personnel", "intern", "probat", "headhunt"],
    viKeywords: ["tuyển dụng", "ứng viên", "nhân sự", "vị trí trống", "phỏng vấn", "thử việc"],
  },
  'team-collab': {
    id: 'team-collab',
    group: "Nhân sự & Giao tiếp",
    labelVi: "Đội nhóm & Cộng tác",
    description: "Ba thành viên kết nối nhịp nhàng trong cùng một vòng tròn cộng tác",
    sampleWords: ["colleague", "teamwork", "committee", "panel", "delegate", "mentor"],
    enKeywords: ["colleagu", "team", "committe", "panel", "mentor", "cowork", "peer", "faculty", "crew", "workforc", "member", "participat"],
    viKeywords: ["đồng nghiệp", "đội nhóm", "ủy ban", "cộng tác", "thành viên", "hướng dẫn"],
  },
  'chat-notify': {
    id: 'chat-notify',
    group: "Nhân sự & Giao tiếp",
    labelVi: "Thông báo & Phản hồi",
    description: "Bong bóng hội thoại với 3 dấu chấm đang gõ phản hồi liên tục",
    sampleWords: ["notify", "inform", "inquire", "respond", "feedback", "correspond"],
    enKeywords: ["notif", "inform", "inquir", "respond", "feedback", "correspond", "messag", "memo", "email", "contact", "clarif", "mention", "remark"],
    viKeywords: ["thông báo", "phản hồi", "hỏi thăm", "liên hệ", "trao đổi", "ghi chú"],
  },
  'megaphone-promo': {
    id: 'megaphone-promo',
    group: "Nhân sự & Giao tiếp",
    labelVi: "Quảng bá & Tiếp thị",
    description: "Loa phóng thanh phát sóng âm thanh lan tỏa nhiều tầng",
    sampleWords: ["promote", "advertise", "publicize", "campaign", "endorse", "broadcast"],
    enKeywords: ["promot", "advertis", "publiciz", "campaign", "endors", "broadcast", "market", "brand", "brochur", "flyer", "sponsor", "announc", "publicit"],
    viKeywords: ["quảng bá", "quảng cáo", "tiếp thị", "chiến dịch", "tài trợ", "công bố"],
  },
  'building-office': {
    id: 'building-office',
    group: "Nhân sự & Giao tiếp",
    labelVi: "Trụ sở & Cơ sở vật chất",
    description: "Tòa nhà trụ sở cao tầng với các ô cửa sổ bật sáng luân phiên",
    sampleWords: ["corporation", "headquarters", "premises", "facility", "relocate"],
    enKeywords: ["corporat", "headquarter", "premis", "facilit", "relocat", "renovat", "leas", "tenant", "propert", "architect", "site", "branch", "campus"],
    viKeywords: ["trụ sở", "tập đoàn", "cơ sở", "tòa nhà", "thuê mặt bằng", "cải tạo", "chuyển địa điểm"],
  },
  'headset-support': {
    id: 'headset-support',
    group: "Nhân sự & Giao tiếp",
    labelVi: "Chăm sóc khách hàng",
    description: "Tai nghe tổng đài viên kèm tín hiệu kết nối hỗ trợ 24/7",
    sampleWords: ["assist", "inquire", "complaint", "courteous", "patron", "clientele"],
    enKeywords: ["assist", "complaint", "courteous", "patron", "client", "customer", "support", "servic", "hospit", "satisfact", "helpdesk", "concierg"],
    viKeywords: ["khách hàng", "hỗ trợ", "phàn nàn", "chăm sóc", "dịch vụ", "lịch sự"],
  },
  'truck-transit': {
    id: 'truck-transit',
    group: "Vận hành & Logistics",
    labelVi: "Vận chuyển & Giao nhận",
    description: "Xe tải giao hàng chạy êm kèm các vệt gió tốc độ phía sau",
    sampleWords: ["shipment", "logistics", "dispatch", "freight", "transit", "courier"],
    enKeywords: ["ship", "logistic", "dispatch", "freight", "transit", "courier", "deliver", "cargo", "transport", "commut", "route", "customs", "consign"],
    viKeywords: ["vận chuyển", "giao hàng", "lô hàng", "hậu cần", "chuyển phát", "hải quan"],
  },
  'box-warehouse': {
    id: 'box-warehouse',
    group: "Vận hành & Logistics",
    labelVi: "Kho bãi & Hàng tồn",
    description: "Thùng hàng 3D kèm huy hiệu dấu tích kiểm kê kho chính xác",
    sampleWords: ["inventory", "stock", "merchandise", "warehouse", "supply", "procure"],
    enKeywords: ["inventor", "stock", "merchandis", "warehous", "suppl", "procur", "packag", "crate", "storag", "wholesal", "retail", "vendor", "surplus"],
    viKeywords: ["hàng tồn kho", "kho bãi", "hàng hóa", "cung ứng", "thu mua", "đóng gói"],
  },
  'gears-process': {
    id: 'gears-process',
    group: "Vận hành & Logistics",
    labelVi: "Vận hành & Tối ưu",
    description: "Hai bánh răng xanh lam và xanh lục ăn khớp quay liên tục",
    sampleWords: ["operate", "streamline", "optimize", "automate", "efficient", "mechanism"],
    enKeywords: ["operat", "streamlin", "optimiz", "automat", "efficien", "mechanis", "procedur", "workflow", "assembl", "implement", "function", "smooth"],
    viKeywords: ["vận hành", "tối ưu", "tự động hóa", "quy trình", "hiệu quả", "tinh gọn"],
  },
  'wrench-repair': {
    id: 'wrench-repair',
    group: "Vận hành & Logistics",
    labelVi: "Bảo trì & Sửa chữa",
    description: "Cờ lê kỹ thuật xoay nhịp bảo trì thiết bị công nghiệp",
    sampleWords: ["maintain", "repair", "overhaul", "renovate", "calibrate", "troubleshoot"],
    enKeywords: ["repair", "overhaul", "calibrat", "troubleshoot", "fix", "service", "maintenanc", "replac", "instal", "equip", "apparatus", "outage"],
    viKeywords: ["bảo trì", "sửa chữa", "đại tu", "lắp đặt", "thay thế", "hiệu chỉnh"],
  },
  'factory-produce': {
    id: 'factory-produce',
    group: "Vận hành & Logistics",
    labelVi: "Sản xuất & Nhà máy",
    description: "Nhà máy sản xuất với ống khói nhả làn mây trắng chuyển động",
    sampleWords: ["manufacture", "output", "capacity", "fabricate", "plant", "mass-produce"],
    enKeywords: ["manufactur", "output", "capacit", "fabricat", "plant", "factor", "produc", "industrial", "yield", "raw", "material", "batch"],
    viKeywords: ["sản xuất", "nhà máy", "sản lượng", "công suất", "chế tạo", "nguyên liệu"],
  },
  'magnifier-scan': {
    id: 'magnifier-scan',
    group: "Vận hành & Logistics",
    labelVi: "Kiểm tra & Kiểm toán",
    description: "Kính lúp rà soát qua các dòng dữ liệu quan trọng trên báo cáo",
    sampleWords: ["inspect", "scrutinize", "audit", "investigate", "verify", "evaluate"],
    enKeywords: ["inspect", "scrutiniz", "audit", "investigat", "verif", "evaluat", "assess", "analyz", "review", "examin", "survey", "diagnos", "monitor"],
    viKeywords: ["kiểm tra", "kiểm toán", "đánh giá", "phân tích", "xác minh", "khảo sát", "giám sát"],
  },
  'laptop-digital': {
    id: 'laptop-digital',
    group: "Công nghệ & Dữ liệu",
    labelVi: "Kỹ thuật số & Phần mềm",
    description: "Màn hình máy tính với các dòng lệnh và dữ liệu tải mượt mà",
    sampleWords: ["software", "upgrade", "compatible", "interface", "database", "install"],
    enKeywords: ["softwar", "upgrad", "compatib", "interfac", "databas", "digital", "comput", "system", "platform", "configur", "backup", "upload", "download"],
    viKeywords: ["phần mềm", "nâng cấp", "tương thích", "giao diện", "cơ sở dữ liệu", "kỹ thuật số"],
  },
  'cloud-sync': {
    id: 'cloud-sync',
    group: "Công nghệ & Dữ liệu",
    labelVi: "Đám mây & Đồng bộ",
    description: "Đám mây dữ liệu với hai mũi tên tải lên và tải xuống luân phiên",
    sampleWords: ["synchronize", "archive", "transmit", "retrieve", "storage", "remote"],
    enKeywords: ["synchron", "archiv", "transmit", "retriev", "cloud", "remot", "server", "access", "wireles", "connect", "stream", "transfer"],
    viKeywords: ["đồng bộ", "lưu trữ", "truyền tải", "truy xuất", "từ xa", "đám mây"],
  },
  'lock-cyber': {
    id: 'lock-cyber',
    group: "Công nghệ & Dữ liệu",
    labelVi: "Bảo mật & Riêng tư",
    description: "Khóa bảo mật kỹ thuật số kèm quầng sáng bảo vệ dữ liệu mật",
    sampleWords: ["confidential", "classified", "encrypt", "privacy", "restrict", "credential"],
    enKeywords: ["confidenti", "classif", "encrypt", "privac", "cyber", "password", "authenticat", "breach", "disclos", "secret", "proprietar"],
    viKeywords: ["bảo mật", "mật", "riêng tư", "mã hóa", "xác thực", "độc quyền"],
  },
  'flask-research': {
    id: 'flask-research',
    group: "Công nghệ & Dữ liệu",
    labelVi: "Nghiên cứu & Thử nghiệm",
    description: "Bình thí nghiệm R&D với bọt khí nổi lên liên tục",
    sampleWords: ["research", "experiment", "prototype", "clinical", "formula", "test"],
    enKeywords: ["research", "experim", "prototyp", "clinic", "formul", "laborator", "scientif", "trial", "sample", "pharmaceut", "patent", "discover"],
    viKeywords: ["nghiên cứu", "thử nghiệm", "nguyên mẫu", "lâm sàng", "công thức", "bằng sáng chế"],
  },
  'network-global': {
    id: 'network-global',
    group: "Công nghệ & Dữ liệu",
    labelVi: "Toàn cầu & Mở rộng",
    description: "Quả địa cầu với các nút vệ tinh kết nối xuyên biên giới",
    sampleWords: ["international", "outsource", "affiliate", "subsidiary", "global"],
    enKeywords: ["internation", "outsourc", "affiliat", "subsidiar", "global", "oversea", "export", "import", "network", "worldwid", "multination", "foreign"],
    viKeywords: ["quốc tế", "toàn cầu", "xuất khẩu", "nhập khẩu", "chi nhánh", "thuê ngoài", "nước ngoài"],
  },
  'plane-travel': {
    id: 'plane-travel',
    group: "Du lịch & Đời sống",
    labelVi: "Công tác & Hàng không",
    description: "Máy bay bay dọc theo đường hành trình nét đứt trên bầu trời",
    sampleWords: ["itinerary", "departure", "boarding", "accommodate", "excursion", "flight"],
    enKeywords: ["departur", "board", "accommodat", "excurs", "flight", "airlin", "passeng", "luggag", "baggag", "termin", "reserv", "voyag", "travel"],
    viKeywords: ["chuyến bay", "khởi hành", "hành lý", "đặt chỗ", "lưu trú", "công tác", "du lịch"],
  },
  'dining-hospitality': {
    id: 'dining-hospitality',
    group: "Du lịch & Đời sống",
    labelVi: "Nhà hàng & Tiệc chiêu đãi",
    description: "Nắp đậy món ăn sang trọng mở nhẹ tỏa làn hơi ấm",
    sampleWords: ["catering", "cuisine", "beverage", "complimentary", "reservation", "dining"],
    enKeywords: ["cater", "cuisin", "beverag", "dining", "menu", "chef", "dish", "refreshment", "appetit", "delicac", "restaurant", "hotel", "lounge"],
    viKeywords: ["ẩm thực", "nhà hàng", "đồ uống", "tiệc", "phục vụ ăn uống", "thực đơn"],
  },
  'leaf-eco': {
    id: 'leaf-eco',
    group: "Du lịch & Đời sống",
    labelVi: "Môi trường & Sinh thái",
    description: "Chiếc lá xanh tươi đung đưa tượng trưng cho năng lượng sạch",
    sampleWords: ["eco-friendly", "conserve", "emission", "organic", "biodegradable", "renewable"],
    enKeywords: ["eco", "conserv", "emiss", "organ", "biodegrad", "renewab", "green", "environ", "climat", "solar", "botanic", "natur"],
    viKeywords: ["môi trường", "sinh thái", "bảo tồn", "hữu cơ", "năng lượng sạch", "khí thải"],
  },
  'heart-health': {
    id: 'heart-health',
    group: "Du lịch & Đời sống",
    labelVi: "Y tế & Phúc lợi",
    description: "Trái tim phúc lợi đập nhẹ kèm dấu chữ thập y tế",
    sampleWords: ["wellness", "benefit", "medical", "prescription", "fatigue", "therapy"],
    enKeywords: ["wellnes", "medic", "prescript", "fatigu", "therap", "health", "clinic", "patient", "symptom", "sanitar", "hygien", "welfar"],
    viKeywords: ["sức khỏe", "y tế", "phúc lợi", "điều trị", "đơn thuốc", "vệ sinh"],
  },
  'trophy-award': {
    id: 'trophy-award',
    group: "Chất lượng & Cảnh báo",
    labelVi: "Thành tựu & Danh tiếng",
    description: "Chiếc cúp vàng vinh danh với ngôi sao lấp lánh ở tâm",
    sampleWords: ["prestigious", "acclaim", "outstanding", "credential", "merit"],
    enKeywords: ["prestig", "acclaim", "outstand", "credent", "merit", "award", "honor", "excel", "reputat", "renown", "distinguish", "qualif", "exemplar"],
    viKeywords: ["danh giá", "thành tựu", "xuất sắc", "giải thưởng", "uy tín", "vinh danh"],
  },
  'star-quality': {
    id: 'star-quality',
    group: "Chất lượng & Cảnh báo",
    labelVi: "Chất lượng & Cao cấp",
    description: "Bộ 3 ngôi sao đánh giá chất lượng sáng dần liên tiếp",
    sampleWords: ["superior", "premium", "durable", "exquisite", "flawless", "authentic"],
    enKeywords: ["superior", "premium", "durabl", "exquisit", "flawles", "authent", "qualit", "delux", "finest", "refin", "superb", "top-notch"],
    viKeywords: ["cao cấp", "bền bỉ", "tuyệt hảo", "chất lượng", "chính hãng", "tinh xảo"],
  },
  'warning-alert': {
    id: 'warning-alert',
    group: "Chất lượng & Cảnh báo",
    labelVi: "Cảnh báo & Rủi ro",
    description: "Tam giác cảnh báo vàng cùng dấu chấm than nhấp nháy",
    sampleWords: ["hazard", "caution", "defect", "malfunction", "recall", "liability"],
    enKeywords: ["hazard", "cautio", "defect", "malfunct", "recall", "liabilit", "risk", "penalt", "violat", "disrupt", "flaw", "damag", "shortag", "jeopard"],
    viKeywords: ["cảnh báo", "rủi ro", "nguy hiểm", "lỗi", "thu hồi", "hư hỏng", "thiếu hụt"],
  },
  'barrier-obstacle': {
    id: 'barrier-obstacle',
    group: "Chất lượng & Cảnh báo",
    labelVi: "Trở ngại & Gián đoạn",
    description: "Rào chắn công trường sọc vàng đen báo hiệu cản trở",
    sampleWords: ["obstacle", "hinder", "impede", "detour", "congestion", "bottleneck"],
    enKeywords: ["obstacl", "hinder", "imped", "detour", "congest", "bottleneck", "hamper", "obstruct", "barrier", "interrup", "halt", "impasse"],
    viKeywords: ["trở ngại", "cản trở", "tắc nghẽn", "gián đoạn", "đường vòng", "rào chắn"],
  },
  'cart-retail': {
    id: 'cart-retail',
    group: "Tài chính & Xu hướng",
    labelVi: "Mua sắm & Bán lẻ",
    description: "Giỏ hàng thương mại kèm mặt hàng rơi nhẹ vào giỏ",
    sampleWords: ["purchase", "consumer", "checkout", "retail", "patronize", "order"],
    enKeywords: ["purchas", "consum", "checkout", "patroniz", "order", "shop", "buyer", "cart", "sale", "outlet", "boutiqu", "store"],
    viKeywords: ["mua sắm", "người tiêu dùng", "đặt hàng", "bán lẻ", "cửa hàng", "mua"],
  },
  'filter-select': {
    id: 'filter-select',
    group: "Công nghệ & Dữ liệu",
    labelVi: "Sàng lọc & Tuyển chọn",
    description: "Phễu lọc tinh gọn chọn ra viên ngọc chất lượng nhất",
    sampleWords: ["select", "screen", "shortlist", "criteria", "eligible", "filter"],
    enKeywords: ["select", "screen", "shortlist", "criteri", "eligib", "filter", "narrow", "pick", "choos", "opt", "prefer", "distill"],
    viKeywords: ["sàng lọc", "tuyển chọn", "đủ điều kiện", "tiêu chí", "lựa chọn"],
  },
  'puzzle-fit': {
    id: 'puzzle-fit',
    group: "Chiến lược & Quản trị",
    labelVi: "Tương thích & Phối hợp",
    description: "Hai mảnh ghép màu trượt khớp khít vào nhau",
    sampleWords: ["coordinate", "tailor", "customize", "adapt", "compatible", "fit"],
    enKeywords: ["coordinat", "tailor", "customiz", "adapt", "fit", "align", "harmon", "match", "suit", "adjust", "flexibl", "versatil"],
    viKeywords: ["phối hợp", "tùy chỉnh", "thích nghi", "phù hợp", "điều chỉnh", "linh hoạt"],
  },
  'magnet-attract': {
    id: 'magnet-attract',
    group: "Nhân sự & Giao tiếp",
    labelVi: "Thu hút & Hấp dẫn",
    description: "Nam châm chữ U hút các điểm khách hàng tiềm năng về phía mình",
    sampleWords: ["attract", "appeal", "incentive", "retain", "compelling", "draw"],
    enKeywords: ["attract", "appeal", "incentiv", "retain", "compel", "draw", "engag", "entic", "captivat", "lure", "loyal"],
    viKeywords: ["thu hút", "hấp dẫn", "khuyến khích", "giữ chân", "lôi cuốn"],
  },
  'book-training': {
    id: 'book-training',
    group: "Nhân sự & Giao tiếp",
    labelVi: "Đào tạo & Chuyên môn",
    description: "Cuốn giáo trình mở rộng với trang sách lật nhẹ",
    sampleWords: ["training", "curriculum", "proficient", "expertise", "manual", "handbook"],
    enKeywords: ["train", "curricul", "proficien", "expertis", "manual", "handbook", "educat", "instruct", "tutor", "orientat", "brochure", "catalog", "guide"],
    viKeywords: ["đào tạo", "chuyên môn", "thành thạo", "sổ tay", "tài liệu", "hướng dẫn"],
  },
  'clipboard-checklist': {
    id: 'clipboard-checklist',
    group: "Vận hành & Logistics",
    labelVi: "Danh mục & Quy chuẩn",
    description: "Bảng kẹp checklist với các dấu tích hoàn thành sáng dần",
    sampleWords: ["checklist", "requirement", "specification", "protocol", "standard", "criteria"],
    enKeywords: ["checklist", "requir", "specificat", "protocol", "standard", "procedur", "agenda", "registr", "form", "application", "enroll"],
    viKeywords: ["yêu cầu", "tiêu chuẩn", "thông số", "danh mục", "quy chuẩn", "đăng ký"],
  },
  'map-location': {
    id: 'map-location',
    group: "Du lịch & Đời sống",
    labelVi: "Vị trí & Khu vực",
    description: "Ghim bản đồ định vị nhún nhẹ trên tấm bản đồ khu vực",
    sampleWords: ["adjacent", "vicinity", "downtown", "locate", "destination", "region"],
    enKeywords: ["adjacen", "vicinit", "downtown", "locat", "destinat", "region", "district", "suburb", "proximit", "map", "area", "zone", "neighbor"],
    viKeywords: ["vị trí", "lân cận", "khu vực", "điểm đến", "trung tâm", "gần kề", "địa điểm"],
  },
  'battery-energy': {
    id: 'battery-energy',
    group: "Vận hành & Logistics",
    labelVi: "Năng lượng & Công suất",
    description: "Thanh pin năng lượng nạp đầy từng nấc liên tục",
    sampleWords: ["power", "efficient", "capacity", "consume", "fuel", "recharge"],
    enKeywords: ["power", "consum", "fuel", "recharg", "batter", "energ", "electr", "utilit", "watt", "grid", "generat", "boost"],
    viKeywords: ["năng lượng", "điện năng", "tiêu thụ", "nhiên liệu", "sạc", "công suất"],
  },
  'key-access': {
    id: 'key-access',
    group: "Công nghệ & Dữ liệu",
    labelVi: "Quyền truy cập & Giải pháp",
    description: "Chiếc chìa khóa vàng xoay nhẹ mở khóa quyền truy cập",
    sampleWords: ["access", "unlock", "crucial", "essential", "pivotal", "vital"],
    enKeywords: ["access", "unlock", "crucial", "essenti", "pivotal", "vital", "key", "indispens", "fundament", "core", "paramount", "grant"],
    viKeywords: ["truy cập", "then chốt", "thiết yếu", "quan trọng", "mở khóa", "cốt lõi"],
  },
  'radar-detect': {
    id: 'radar-detect',
    group: "Công nghệ & Dữ liệu",
    labelVi: "Phát hiện & Dự báo",
    description: "Màn hình radar quét 360 độ phát hiện điểm mục tiêu sáng lên",
    sampleWords: ["detect", "identify", "spot", "anticipate", "foresee", "track"],
    enKeywords: ["detect", "identif", "spot", "anticipat", "foresee", "track", "trace", "radar", "signal", "sensor", "discover", "alert"],
    viKeywords: ["phát hiện", "nhận diện", "theo dõi", "dự đoán", "lường trước", "dò tìm"],
  },
  'gift-benefit': {
    id: 'gift-benefit',
    group: "Du lịch & Đời sống",
    labelVi: "Ưu đãi & Thưởng",
    description: "Hộp quà thắt nơ rung nhẹ tượng trưng cho phần thưởng và phúc lợi",
    sampleWords: ["bonus", "perk", "complimentary", "reward", "grant", "incentive"],
    enKeywords: ["bonus", "perk", "reward", "grant", "gift", "prize", "vouch", "stipend", "allowance", "gratuit", "honorarium"],
    viKeywords: ["tiền thưởng", "đãi ngộ", "quà tặng", "phần thưởng", "phụ cấp", "ưu đãi"],
  },
  'arrow-transform': {
    id: 'arrow-transform',
    group: "Chiến lược & Quản trị",
    labelVi: "Chuyển đổi & Cải cách",
    description: "Khối vuông biến đổi mượt mà qua mũi tên sang hình tròn hoàn thiện",
    sampleWords: ["transform", "transition", "convert", "reform", "modernize", "revise"],
    enKeywords: ["transform", "transit", "convert", "reform", "moderniz", "revis", "modif", "alter", "overhaul", "evolv", "shift", "migrat"],
    viKeywords: ["chuyển đổi", "cải cách", "hiện đại hóa", "sửa đổi", "biến đổi", "thay đổi"],
  },
  'newspaper-press': {
    id: 'newspaper-press',
    group: "Truyền thông & Xuất bản",
    labelVi: "Báo chí & Ấn phẩm",
    description: "Tờ báo tin tức mở ra với tiêu đề nổi bật và cột bài viết",
    sampleWords: ["publication", "editorial", "journalist", "headline", "circulation", "issue"],
    enKeywords: ["publicat", "editori", "journal", "headlin", "circulat", "newspap", "magazin", "press", "articl", "column", "periodical", "edition"],
    viKeywords: ["báo chí", "ấn phẩm", "tạp chí", "bài báo", "tòa soạn", "phát hành"],
  },
  'microphone-broadcast': {
    id: 'microphone-broadcast',
    group: "Truyền thông & Xuất bản",
    labelVi: "Phát thanh & Phỏng vấn",
    description: "Micro phòng thu kèm sóng âm thanh rung nhịp nhàng hai bên",
    sampleWords: ["interview", "broadcast", "podcast", "anchor", "spokesperson", "transcript"],
    enKeywords: ["microphon", "podcast", "anchor", "spokesperson", "transcript", "audio", "radio", "record", "commentar", "speech", "narration"],
    viKeywords: ["phỏng vấn", "phát thanh", "người phát ngôn", "ghi âm", "bài phát biểu"],
  },
  'camera-media': {
    id: 'camera-media',
    group: "Truyền thông & Xuất bản",
    labelVi: "Hình ảnh & Truyền thông",
    description: "Ống kính máy ảnh chuyên nghiệp lấy nét với đèn flash chớp nhẹ",
    sampleWords: ["exhibition", "gallery", "portrait", "footage", "visual", "brochure"],
    enKeywords: ["camera", "photo", "gallery", "portrait", "footag", "visual", "filming", "documentar", "studio", "lens", "capture", "snapshot"],
    viKeywords: ["nhiếp ảnh", "triển lãm", "hình ảnh", "quay phim", "phòng trưng bày"],
  },
  'printer-publish': {
    id: 'printer-publish',
    group: "Truyền thông & Xuất bản",
    labelVi: "In ấn & Sao chép",
    description: "Máy in văn phòng đẩy tờ tài liệu mới in trượt xuống",
    sampleWords: ["print", "duplicate", "photocopy", "pamphlet", "leaflet", "manuscript"],
    enKeywords: ["print", "duplicat", "photocop", "pamphlet", "leaflet", "manuscript", "copy", "fax", "toner", "cartridg", "handout", "stationer"],
    viKeywords: ["in ấn", "sao chép", "tờ rơi", "bản thảo", "văn phòng phẩm", "máy in"],
  },
  'presentation-slide': {
    id: 'presentation-slide',
    group: "Truyền thông & Xuất bản",
    labelVi: "Thuyết trình & Báo cáo",
    description: "Bảng thuyết trình chiếu biểu đồ tròn và các gạch đầu dòng",
    sampleWords: ["presentation", "briefing", "demonstrate", "illustrate", "overview", "summary"],
    enKeywords: ["presentat", "briefing", "demonstrat", "illustrat", "overview", "summar", "slide", "projector", "pitch", "deck", "outline", "report"],
    viKeywords: ["thuyết trình", "báo cáo", "minh họa", "tóm tắt", "trình bày", "tổng quan"],
  },
  'crane-construct': {
    id: 'crane-construct',
    group: "Bất động sản & Xây dựng",
    labelVi: "Xây dựng & Thi công",
    description: "Cần cẩu xây dựng nâng khối vật liệu lên xuống nhịp nhàng",
    sampleWords: ["construction", "blueprint", "contractor", "demolish", "erect", "foundation"],
    enKeywords: ["construct", "blueprint", "contractor", "demolish", "erect", "foundat", "scaffold", "excavat", "structur", "civil", "remodel", "build"],
    viKeywords: ["xây dựng", "thi công", "nhà thầu", "bản vẽ", "phá dỡ", "nền móng"],
  },
  'house-lease': {
    id: 'house-lease',
    group: "Bất động sản & Xây dựng",
    labelVi: "Bất động sản & Cho thuê",
    description: "Ngôi nhà hiện đại kèm thẻ chìa khóa bàn giao thuê mặt bằng",
    sampleWords: ["lease", "tenant", "landlord", "vacant", "residential", "commercial"],
    enKeywords: ["leas", "tenant", "landlord", "vacant", "residenti", "estate", "apartm", "rent", "occupan", "evict", "sublet", "premise"],
    viKeywords: ["cho thuê", "người thuê", "chủ nhà", "bất động sản", "căn hộ", "còn trống"],
  },
  'bridge-connect': {
    id: 'bridge-connect',
    group: "Bất động sản & Xây dựng",
    labelVi: "Kết nối & Hạ tầng",
    description: "Cây cầu dây văng kết nối hai bờ với luồng xe chạy qua",
    sampleWords: ["infrastructure", "commute", "highway", "bridge", "corridor", "transit"],
    enKeywords: ["infrastruct", "highway", "bridg", "corridor", "tunnel", "pedestrian", "interchange", "overpass", "municipal", "urban", "pave"],
    viKeywords: ["hạ tầng", "cầu đường", "kết nối", "cao tốc", "đô thị", "giao thông"],
  },
  'traffic-signal': {
    id: 'traffic-signal',
    group: "Bất động sản & Xây dựng",
    labelVi: "Điều tiết & Lưu thông",
    description: "Đèn giao thông chuyển tín hiệu Đỏ - Vàng - Xanh nhịp nhàng",
    sampleWords: ["traffic", "congestion", "proceed", "halt", "commuter", "divert"],
    enKeywords: ["traffic", "proceed", "halt", "commuter", "divert", "pedestrian", "intersection", "lane", "parking", "shuttle", "fare"],
    viKeywords: ["giao thông", "điều tiết", "dừng lại", "tiến hành", "làn đường", "đỗ xe"],
  },
  'credit-card': {
    id: 'credit-card',
    group: "Tài chính & Xu hướng",
    labelVi: "Thẻ thanh toán & Giao dịch",
    description: "Thẻ tín dụng hiện đại với chip vàng và sóng thanh toán không chạm",
    sampleWords: ["transaction", "cardholder", "authorize", "swipe", "settlement", "charge"],
    enKeywords: ["transact", "cardhold", "swipe", "settlem", "credit card", "debit", "pin", "contactless", "merchant", "payment", "checkout"],
    viKeywords: ["giao dịch", "thẻ tín dụng", "quẹt thẻ", "chủ thẻ", "thanh toán thẻ"],
  },
  'currency-exchange': {
    id: 'currency-exchange',
    group: "Tài chính & Xu hướng",
    labelVi: "Tỷ giá & Ngoại tệ",
    description: "Hai đồng tiền Đô-la và Euro xoay đổi tỷ giá liên tục",
    sampleWords: ["currency", "exchange", "rate", "convert", "remit", "tariff"],
    enKeywords: ["currenc", "exchang", "tariff", "forex", "dollar", "euro", "denominat", "devaluat", "inflat", "monetary", "customs duty"],
    viKeywords: ["ngoại tệ", "tỷ giá", "quy đổi", "thuế quan", "lạm phát", "tiền tệ"],
  },
  'pie-marketshare': {
    id: 'pie-marketshare',
    group: "Tài chính & Xu hướng",
    labelVi: "Thị phần & Tỷ trọng",
    description: "Biểu đồ tròn phân chia thị phần với miếng trọng tâm tách nhẹ",
    sampleWords: ["proportion", "market share", "segment", "majority", "fraction", "ratio"],
    enKeywords: ["proport", "share", "majorit", "fraction", "ratio", "percentag", "statistic", "demograph", "portion", "breakdown", "stake"],
    viKeywords: ["thị phần", "tỷ lệ", "tỷ trọng", "phần trăm", "đa số", "phân khúc"],
  },
  'calculator-budget': {
    id: 'calculator-budget',
    group: "Tài chính & Xu hướng",
    labelVi: "Dự toán & Kế toán",
    description: "Máy tính tài chính với màn hình số sáng và phím bấm gọn gàng",
    sampleWords: ["estimate", "calculate", "accounting", "audit", "expense", "forecast"],
    enKeywords: ["estimat", "calculat", "account", "bookkeep", "apprais", "quotat", "overhead", "payroll", "reconcil", "cost", "figure"],
    viKeywords: ["ước tính", "tính toán", "kế toán", "báo giá", "ngân sách", "bảng lương"],
  },
  'email-envelope': {
    id: 'email-envelope',
    group: "Nhân sự & Giao tiếp",
    labelVi: "Thư tín & Email",
    description: "Phong bì thư điện tử kèm chấm thông báo thư mới gửi đi",
    sampleWords: ["correspondence", "attach", "forward", "recipient", "inbox", "dispatch"],
    enKeywords: ["attach", "forward", "recipient", "inbox", "envelop", "mail", "letter", "postag", "circular", "bulletin", "newsletter", "reply"],
    viKeywords: ["email", "thư từ", "đính kèm", "chuyển tiếp", "người nhận", "bưu điện"],
  },
  'folder-archive': {
    id: 'folder-archive',
    group: "Công nghệ & Dữ liệu",
    labelVi: "Hồ sơ & Lưu trữ",
    description: "Thư mục hồ sơ với tập tài liệu được phân loại gọn gàng",
    sampleWords: ["file", "directory", "record", "classify", "compile", "repository"],
    enKeywords: ["folder", "director", "classif", "compil", "repositor", "cabinet", "binder", "dossier", "catalog", "index", "categoriz"],
    viKeywords: ["hồ sơ", "thư mục", "phân loại", "tổng hợp", "lưu trữ hồ sơ"],
  },
  'id-badge': {
    id: 'id-badge',
    group: "Nhân sự & Giao tiếp",
    labelVi: "Thẻ nhân viên & An ninh",
    description: "Thẻ đeo nhân viên văn phòng có dây đeo và dấu xác thực",
    sampleWords: ["badge", "pass", "identification", "visitor", "clearance", "permit"],
    enKeywords: ["badg", "identificat", "visitor", "clearanc", "lanyard", "reception", "lobby", "escort", "check-in", "authoriz", "entry"],
    viKeywords: ["thẻ nhân viên", "khách đến thăm", "giấy phép vào cửa", "nhận diện", "lễ tân"],
  },
  'phone-call': {
    id: 'phone-call',
    group: "Nhân sự & Giao tiếp",
    labelVi: "Liên lạc & Điện thoại",
    description: "Điện thoại bàn/di động rung nhẹ kèm sóng cuộc gọi đến",
    sampleWords: ["extension", "voicemail", "dial", "operator", "transfer", "teleconference"],
    enKeywords: ["extens", "voicemail", "dial", "teleconferenc", "phone", "call", "ring", "hotline", "switchboard", "directory", "reach"],
    viKeywords: ["điện thoại", "số máy lẻ", "hộp thư thoại", "gọi điện", "đường dây nóng"],
  },
  'vote-ballot': {
    id: 'vote-ballot',
    group: "Chiến lược & Quản trị",
    labelVi: "Biểu quyết & Bầu chọn",
    description: "Lá phiếu bầu thả vào hòm phiếu quyết định chung",
    sampleWords: ["elect", "vote", "ballot", "poll", "referendum", "nominate"],
    enKeywords: ["elect", "vote", "ballot", "poll", "referendum", "nominat", "chairperson", "council", "representative", "decision", "majority"],
    viKeywords: ["bầu chọn", "biểu quyết", "lá phiếu", "đề cử", "thăm dò ý kiến"],
  },
  'ship-cargo': {
    id: 'ship-cargo',
    group: "Vận hành & Logistics",
    labelVi: "Vận tải biển & Cảng",
    description: "Tàu chở container lướt trên sóng biển xanh",
    sampleWords: ["vessel", "harbor", "maritime", "container", "port", "overseas"],
    enKeywords: ["vessel", "harbor", "maritim", "contain", "port", "dock", "cargo ship", "anchor", "voyage", "pier", "import", "export"],
    viKeywords: ["tàu hàng", "cảng biển", "đường biển", "container", "vận tải biển"],
  },
  'train-commute': {
    id: 'train-commute',
    group: "Du lịch & Đời sống",
    labelVi: "Tàu điện & Giao thông công cộng",
    description: "Đoàn tàu cao tốc chạy mượt với đèn pha sáng phía trước",
    sampleWords: ["subway", "rail", "commute", "station", "platform", "express"],
    enKeywords: ["subway", "rail", "station", "platform", "express", "train", "metro", "transit", "ticket", "fare", "passenger"],
    viKeywords: ["tàu điện", "nhà ga", "đường sắt", "tàu cao tốc", "đi lại"],
  },
  'weather-forecast': {
    id: 'weather-forecast',
    group: "Du lịch & Đời sống",
    labelVi: "Thời tiết & Khí hậu",
    description: "Mặt trời tỏa nắng bên cạnh đám mây trôi nhẹ",
    sampleWords: ["weather", "climate", "forecast", "severe", "storm", "seasonal"],
    enKeywords: ["weather", "storm", "season", "rain", "sunny", "temperatur", "humid", "drought", "flood", "outdoor", "inclement"],
    viKeywords: ["thời tiết", "khí hậu", "dự báo thời tiết", "bão", "theo mùa", "ngoài trời"],
  },
  'museum-culture': {
    id: 'museum-culture',
    group: "Du lịch & Đời sống",
    labelVi: "Nghệ thuật & Văn hóa",
    description: "Khung tranh nghệ thuật trong bảo tàng kèm đèn rọi chiếu sáng",
    sampleWords: ["museum", "artifact", "sculpture", "concert", "theater", "admission"],
    enKeywords: ["museum", "artifact", "sculptur", "concert", "theater", "admiss", "orchestra", "perform", "rehearsal", "auditorium", "curat", "heritage"],
    viKeywords: ["bảo tàng", "nghệ thuật", "hòa nhạc", "nhà hát", "vé vào cửa", "di sản"],
  },
  'wifi-signal': {
    id: 'wifi-signal',
    group: "Công nghệ & Dữ liệu",
    labelVi: "Kết nối & Mạng không dây",
    description: "Ba vòng sóng Wi-Fi phát tín hiệu mạnh dần liên tiếp",
    sampleWords: ["wireless", "bandwidth", "connectivity", "hotspot", "signal", "outage"],
    enKeywords: ["wifi", "bandwidth", "connectiv", "hotspot", "broadband", "telecom", "fiber", "router", "online", "offline", "link"],
    viKeywords: ["mạng không dây", "kết nối mạng", "băng thông", "tín hiệu", "trực tuyến"],
  },
  'database-server': {
    id: 'database-server',
    group: "Công nghệ & Dữ liệu",
    labelVi: "Máy chủ & Kho dữ liệu",
    description: "Tháp máy chủ 3 tầng với đèn trạng thái nhấp nháy xanh",
    sampleWords: ["server", "data", "storage", "capacity", "backup", "migrate"],
    enKeywords: ["databas", "mainframe", "rack", "hosting", "cloud storage", "proces", "compute", "algorithm", "analytics", "metric"],
    viKeywords: ["máy chủ", "kho dữ liệu", "sao lưu", "dữ liệu lớn", "phân tích dữ liệu"],
  },
  'ai-chip': {
    id: 'ai-chip',
    group: "Công nghệ & Dữ liệu",
    labelVi: "Trí tuệ nhân tạo & Tự động",
    description: "Vi xử lý AI trung tâm phát sáng kết nối các chân mạch điện tử",
    sampleWords: ["automated", "artificial", "intelligent", "cutting-edge", "state-of-the-art", "smart"],
    enKeywords: ["artifici", "intelligen", "cutting-edg", "state-of-the-art", "smart", "robot", "chip", "processor", "sensor", "hi-tech", "advanced"],
    viKeywords: ["trí tuệ nhân tạo", "tiên tiến", "hiện đại bậc nhất", "thông minh", "vi xử lý"],
  },
  'certificate-diploma': {
    id: 'certificate-diploma',
    group: "Chất lượng & Cảnh báo",
    labelVi: "Chứng chỉ & Bằng cấp",
    description: "Tấm bằng chứng nhận kèm ruy băng huy chương danh dự",
    sampleWords: ["certificate", "diploma", "accredit", "qualification", "license", "degree"],
    enKeywords: ["certificat", "diploma", "accredit", "qualificat", "degre", "graduat", "alumni", "scholar", "fellowship", "endorsement"],
    viKeywords: ["chứng chỉ", "bằng cấp", "kiểm định", "trình độ chuyên môn", "tốt nghiệp"],
  },
  'feedback-survey': {
    id: 'feedback-survey',
    group: "Nhân sự & Giao tiếp",
    labelVi: "Khảo sát & Đánh giá",
    description: "Biểu mẫu khảo sát với các thanh chấm điểm khách hàng tăng dần",
    sampleWords: ["survey", "questionnaire", "rating", "review", "testimonial", "poll"],
    enKeywords: ["questionnair", "rating", "testimonial", "satisfy", "opinion", "critiqu", "appraisal", "score", "rank", "grade"],
    viKeywords: ["khảo sát", "đánh giá", "bảng hỏi", "nhận xét", "xếp hạng", "hài lòng"],
  },
  'hourglass-wait': {
    id: 'hourglass-wait',
    group: "Thời gian & Sự kiện",
    labelVi: "Chờ đợi & Tạm thời",
    description: "Đồng hồ cát với dòng cát vàng chảy đều từ trên xuống dưới",
    sampleWords: ["temporary", "interim", "pending", "await", "provisional", "brief"],
    enKeywords: ["temporar", "interim", "pending", "await", "provision", "brief", "short-term", "momentar", "pause", "wait", "standby"],
    viKeywords: ["tạm thời", "đang chờ", "chờ xử lý", "ngắn hạn", "tạm dừng"],
  },
  'stopwatch-speed': {
    id: 'stopwatch-speed',
    group: "Thời gian & Sự kiện",
    labelVi: "Tốc độ & Nhanh chóng",
    description: "Đồng hồ bấm giờ với kim chạy tốc độ cao",
    sampleWords: ["expedite", "rapid", "swift", "accelerate", "instant", "promptly"],
    enKeywords: ["expedit", "rapid", "swift", "instant", "promptly", "fast", "quick", "brisk", "speed", "hasten", "rush", "express"],
    viKeywords: ["đẩy nhanh", "nhanh chóng", "tức thì", "tốc độ", "gấp rút"],
  },
  'trash-cancel': {
    id: 'trash-cancel',
    group: "Chất lượng & Cảnh báo",
    labelVi: "Loại bỏ & Hủy bỏ",
    description: "Thùng rác văn phòng mở nắp loại bỏ tài liệu lỗi thời",
    sampleWords: ["discard", "eliminate", "obsolete", "cancel", "terminate", "discontinue"],
    enKeywords: ["discard", "eliminat", "obsolet", "cancel", "terminat", "discontinu", "scrap", "remov", "abolish", "dispose", "waste", "redundant"],
    viKeywords: ["loại bỏ", "hủy bỏ", "chấm dứt", "lỗi thời", "ngừng cung cấp", "vứt bỏ"],
  },
  'umbrella-risk': {
    id: 'umbrella-risk',
    group: "Pháp lý & Hợp đồng",
    labelVi: "Phòng ngừa & Dự phòng",
    description: "Chiếc ô mở rộng che chắn trước những giọt mưa rủi ro",
    sampleWords: ["precaution", "contingency", "prevent", "mitigate", "hedge", "coverage"],
    enKeywords: ["precaut", "contingen", "prevent", "mitigat", "hedg", "umbrella", "backup plan", "shield", "avert", "ward off", "buffer"],
    viKeywords: ["phòng ngừa", "dự phòng", "ngăn chặn", "giảm thiểu rủi ro", "che chắn"],
  },
  'crown-leader': {
    id: 'crown-leader',
    group: "Chiến lược & Quản trị",
    labelVi: "Dẫn đầu & Độc quyền",
    description: "Vương miện vàng lấp lánh biểu trưng cho vị thế dẫn đầu thị trường",
    sampleWords: ["dominant", "leading", "monopoly", "foremost", "premier", "flagship"],
    enKeywords: ["dominan", "leading", "monopol", "foremost", "premier", "flagship", "sovereign", "unrival", "chief", "top", "elite", "suprem"],
    viKeywords: ["dẫn đầu", "thống lĩnh", "độc quyền", "hàng đầu", "chủ lực"],
  },
  'stairs-career': {
    id: 'stairs-career',
    group: "Nhân sự & Giao tiếp",
    labelVi: "Thăng tiến & Phát triển",
    description: "Bậc thang sự nghiệp đi lên kèm mũi tên thăng chức",
    sampleWords: ["promotion", "advancement", "career", "elevate", "aspire", "senior"],
    enKeywords: ["promot", "advancem", "career", "elevat", "aspir", "senior", "ladder", "progress", "ascend", "step up", "develop"],
    viKeywords: ["thăng tiến", "thăng chức", "sự nghiệp", "phát triển", "tiến bộ"],
  },
  'briefcase-retire': {
    id: 'briefcase-retire',
    group: "Nhân sự & Giao tiếp",
    labelVi: "Nghỉ hưu & Bàn giao",
    description: "Chiếc cặp công sở đặt gọn biểu trưng cho bàn giao và nghỉ hưu",
    sampleWords: ["retire", "resign", "pension", "severance", "successor", "handover"],
    enKeywords: ["retir", "resign", "pension", "severanc", "successor", "handover", "farewell", "depart", "step down", "sabbatical", "leave"],
    viKeywords: ["nghỉ hưu", "từ chức", "lương hưu", "trợ cấp thôi việc", "bàn giao", "người kế nhiệm"],
  },
  'scale-warehouse': {
    id: 'scale-warehouse',
    group: "Vận hành & Logistics",
    labelVi: "Trọng lượng & Đo lường",
    description: "Bàn cân hàng hóa đo trọng tải chính xác",
    sampleWords: ["weight", "measure", "dimension", "capacity", "tonnage", "bulk"],
    enKeywords: ["weight", "measur", "dimens", "tonnag", "bulk", "heav", "lightweight", "pound", "kilogram", "gauge", "meter", "volume"],
    viKeywords: ["trọng lượng", "đo lường", "kích thước", "số lượng lớn", "cân nặng"],
  },
  'barcode-scan': {
    id: 'barcode-scan',
    group: "Vận hành & Logistics",
    labelVi: "Mã vạch & Kiểm soát",
    description: "Mã vạch sản phẩm với tia laser đỏ quét ngang liên tục",
    sampleWords: ["barcode", "serial", "label", "sku", "tag", "scan"],
    enKeywords: ["barcod", "serial", "label", "sku", "scan", "checkout", "itemiz", "track", "tag", "code", "catalog number"],
    viKeywords: ["mã vạch", "nhãn mác", "số sê-ri", "quét mã", "mã sản phẩm"],
  },
  'recycle-green': {
    id: 'recycle-green',
    group: "Du lịch & Đời sống",
    labelVi: "Tái chế & Tiết kiệm",
    description: "Biểu tượng vòng lặp tái chế xanh lá xoay tròn liên tục",
    sampleWords: ["recycle", "reusable", "waste", "disposal", "compost", "conservation"],
    enKeywords: ["recycl", "reusab", "dispos", "compost", "litter", "salvage", "reclaim", "zero-waste", "refill", "eco"],
    viKeywords: ["tái chế", "tái sử dụng", "xử lý rác", "tiết kiệm tài nguyên"],
  },
  'calendar-event': {
    id: 'calendar-event',
    group: "Thời gian & Sự kiện",
    labelVi: "Kỷ niệm & Khai trương",
    description: "Ngôi sao pháo hoa bung tỏa mừng lễ kỷ niệm và khai trương",
    sampleWords: ["anniversary", "celebrate", "commemorate", "opening", "ceremony", "milestone"],
    enKeywords: ["anniversar", "celebrat", "commemorat", "ceremon", "grand opening", "festiv", "jubilee", "ribbon", "dedicat", "occasion"],
    viKeywords: ["kỷ niệm", "khai trương", "buổi lễ", "chúc mừng", "cột mốc"],
  },
  'ticket-pass': {
    id: 'ticket-pass',
    group: "Du lịch & Đời sống",
    labelVi: "Vé & Đặt chỗ",
    description: "Tấm vé sự kiện/chuyến đi có đường xé răng cưa nổi bật",
    sampleWords: ["ticket", "voucher", "admission", "reservation", "itinerary", "pass"],
    enKeywords: ["ticket", "admiss", "booking", "seat", "boarding pass", "coupon", "entry", "redeem", "confirm"],
    viKeywords: ["vé", "phiếu ưu đãi", "đặt chỗ", "xác nhận đặt vé", "quy đổi"],
  },
  'link-chain': {
    id: 'link-chain',
    group: "Chiến lược & Quản trị",
    labelVi: "Liên kết & Chuỗi cung ứng",
    description: "Chuỗi 3 mắt xích gắn kết chặt chẽ không đứt đoạn",
    sampleWords: ["supply chain", "affiliate", "connect", "interdependent", "bond", "tie"],
    enKeywords: ["chain", "interdepend", "bond", "tie", "link", "associat", "relat", "correlat", "coupl", "network"],
    viKeywords: ["chuỗi cung ứng", "liên kết", "gắn kết", "phụ thuộc lẫn nhau", "mối quan hệ"],
  },
  'flag-milestone': {
    id: 'flag-milestone',
    group: "Chiến lược & Quản trị",
    labelVi: "Cột mốc & Tiên phong",
    description: "Lá cờ đỏ cắm trên đỉnh núi tung bay trong gió",
    sampleWords: ["milestone", "landmark", "accomplish", "summit", "breakthrough", "triumph"],
    enKeywords: ["landmark", "summit", "triumph", "conquer", "pinnacl", "apex", "flag", "mark", "historic", "notable"],
    viKeywords: ["cột mốc", "bước ngoặt", "đỉnh cao", "chiến thắng", "dấu ấn"],
  },
};

export const ALL_ARCHETYPE_IDS = Object.keys(VISUAL_ARCHETYPES_META) as VisualArchetypeId[];

export function resolveVisualArchetype(input: ResolveInput | string): VisualArchetypeId {
  const normalized: ResolveInput =
    typeof input === 'string' ? { word: input } : input;

  const wordLower = (normalized.word ?? '').trim().toLowerCase();
  const enHaystack = [wordLower, normalized.category ?? '', ...(normalized.tags ?? [])]
    .join(' ')
    .toLowerCase();
  const viHaystack = (normalized.meaningVi ?? '').toLowerCase();

  for (const meta of Object.values(VISUAL_ARCHETYPES_META)) {
    if (meta.sampleWords.includes(wordLower)) return meta.id;
  }
  for (const meta of Object.values(VISUAL_ARCHETYPES_META)) {
    if (meta.enKeywords.some((kw) => enHaystack.includes(kw))) return meta.id;
  }
  if (viHaystack) {
    for (const meta of Object.values(VISUAL_ARCHETYPES_META)) {
      if (meta.viKeywords.some((kw) => viHaystack.includes(kw))) return meta.id;
    }
  }
  return 'document-sign';
}

const SVG_RENDERERS: Record<VisualArchetypeId, (uid: string) => React.ReactNode> = {
  // 1. lock-contract (binding, mandatory, stipulate)
  'lock-contract': (uid) => (
    <>
      <rect x="34" y="28" width="84" height="114" rx="10" fill={`url(#${uid}-gBlueSoft)`} stroke="#3B82F6" strokeWidth="2.5"/>
 <line x1="50" y1="52" x2="102" y2="52" stroke="#93C5FD" strokeWidth="4.5" strokeLinecap="round"/>
 <line x1="50" y1="70" x2="94" y2="70" stroke="#93C5FD" strokeWidth="4.5" strokeLinecap="round"/>
 <line x1="50" y1="88" x2="84" y2="88" stroke="#93C5FD" strokeWidth="4.5" strokeLinecap="round"/>
 <rect x="162" y="28" width="84" height="114" rx="10" fill={`url(#${uid}-gBlueSoft)`} stroke="#2563EB" strokeWidth="2.5"/>
 <line x1="178" y1="52" x2="230" y2="52" stroke="#93C5FD" strokeWidth="4.5" strokeLinecap="round"/>
 <line x1="178" y1="70" x2="222" y2="70" stroke="#93C5FD" strokeWidth="4.5" strokeLinecap="round"/>
 <circle cx="218" cy="112" r="12" fill="#EF4444" opacity="0.9">
 <animate attributeName="r" values="10;13;10" dur="2.2s" repeatCount="indefinite"/>
 </circle>
 <circle cx="218" cy="112" r="16" fill="none" stroke="#EF4444" strokeWidth="1.5" opacity="0.4">
 <animate attributeName="r" values="12;20;12" dur="2.2s" repeatCount="indefinite"/>
 <animate attributeName="opacity" values="0.6;0;0.6" dur="2.2s" repeatCount="indefinite"/>
 </circle>
 <line x1="104" y1="86" x2="176" y2="86" stroke="#1E293B" strokeWidth="5" strokeDasharray="7 5">
 <animate attributeName="strokeDashoffset" values="24;0" dur="1.6s" repeatCount="indefinite"/>
 </line>
 <g>
 <path d="M126 78 V64 A14 14 0 0 1 154 64 V78" fill="none" stroke="#D97706" strokeWidth="5" strokeLinecap="round"/>
 <rect x="118" y="76" width="44" height="36" rx="8" fill={`url(#${uid}-gAmber)`} stroke="#B45309" strokeWidth="2.5"/>
 <circle cx="140" cy="91" r="4" fill="#FFFBEB"/>
 <rect x="138" y="94" width="4" height="9" rx="2" fill="#FFFBEB"/>
 <animateTransform attributeName="transform" type="translate" values="0 0; 0 -3; 0 0" dur="2s" repeatCount="indefinite"/>
 </g>
    </>
  ),
  // 2. document-sign (authorize, ratify, approve)
  'document-sign': (uid) => (
    <>
      <rect x="76" y="20" width="128" height="140" rx="12" fill="#FFFFFF" stroke="#334155" strokeWidth="2.5"/>
 <rect x="94" y="38" width="52" height="8" rx="4" fill="#2563EB" opacity="0.8"/>
 <line x1="94" y1="62" x2="184" y2="62" stroke="#CBD5E1" strokeWidth="4.5" strokeLinecap="round"/>
 <line x1="94" y1="80" x2="174" y2="80" stroke="#CBD5E1" strokeWidth="4.5" strokeLinecap="round"/>
 <line x1="94" y1="98" x2="156" y2="98" stroke="#CBD5E1" strokeWidth="4.5" strokeLinecap="round"/>
 <path d="M96 134 Q112 114 126 130 T156 128 T182 124" fill="none" stroke="#2563EB" strokeWidth="4" strokeLinecap="round" strokeDasharray="130">
 <animate attributeName="strokeDashoffset" values="130;0;0;130" keyTimes="0;0.5;0.85;1" dur="3.2s" repeatCount="indefinite"/>
 </path>
 <g transform="translate(178, 36)">
 <circle cx="0" cy="0" r="14" fill="#10B981">
 <animate attributeName="r" values="12;15;12" dur="2.4s" repeatCount="indefinite"/>
 </circle>
 <polyline points="-6,0 -2,4 6,-4" fill="none" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"/>
 </g>
    </>
  ),
  // 3. gavel-dispute (dispute, litigation, arbitrate)
  'gavel-dispute': (uid) => (
    <>
      <rect x="64" y="132" width="108" height="14" rx="6" fill="#92400E"/>
 <rect x="78" y="122" width="80" height="10" rx="4" fill="#B45309"/>
 <path d="M68 118 Q118 106 168 118" fill="none" stroke="#F59E0B" strokeWidth="2.5" opacity="0">
 <animate attributeName="opacity" values="0;0;0.9;0" keyTimes="0;0.45;0.55;0.85" dur="2.2s" repeatCount="indefinite"/>
 </path>
 <g>
 <rect x="116" y="42" width="52" height="28" rx="6" fill="#B45309" stroke="#78350F" strokeWidth="2.5" transform="rotate(-30 142 56)"/>
 <rect x="148" y="54" width="70" height="10" rx="5" fill="#D97706" transform="rotate(60 148 54)"/>
 <animateTransform attributeName="transform" type="rotate" values="0 175 110; -18 175 110; 12 175 110; 0 175 110" keyTimes="0;0.35;0.5;1" dur="2.2s" repeatCount="indefinite"/>
 </g>
    </>
  ),
  // 4. prohibit-ban (prohibit, ban, forbid)
  'prohibit-ban': (uid) => (
    <>
      <circle cx="140" cy="90" r="56" fill="#FEF2F2" stroke="#EF4444" strokeWidth="8"/>
 <line x1="100" y1="50" x2="180" y2="130" stroke="#EF4444" strokeWidth="8" strokeLinecap="round"/>
 <circle cx="140" cy="90" r="64" fill="none" stroke="#FCA5A5" strokeWidth="2.5" strokeDasharray="10 8">
 <animateTransform attributeName="transform" type="rotate" from="0 140 90" to="360 140 90" dur="14s" repeatCount="indefinite"/>
 </circle>
    </>
  ),
  // 5. shield-check (guarantee, warranty, insure)
  'shield-check': (uid) => (
    <>
      <path d="M140 20 L202 44 V90 C202 128 174 150 140 162 C106 150 78 128 78 90 V44 Z" fill={`url(#${uid}-gGreenSoft)`} stroke="#10B981" strokeWidth="3.5" strokeLinejoin="round"/>
 <path d="M140 32 L190 52 V88 C190 119 167 137 140 147 C113 137 90 119 90 88 V52 Z" fill="none" stroke="#34D399" strokeWidth="1.5" strokeDasharray="6 4"/>
 <polyline points="112,92 132,112 172,70" fill="none" stroke="#059669" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" strokeDasharray="100">
 <animate attributeName="strokeDashoffset" values="100;0;0" keyTimes="0;0.5;1" dur="2.6s" repeatCount="indefinite"/>
 </polyline>
    </>
  ),
  // 6. scale-balance (negotiate, compromise, impartial)
  'scale-balance': (uid) => (
    <>
      <line x1="140" y1="30" x2="140" y2="146" stroke="#334155" strokeWidth="4.5" strokeLinecap="round"/>
 <rect x="100" y="142" width="80" height="12" rx="6" fill="#1E293B"/>
 <g>
 <line x1="64" y1="58" x2="216" y2="58" stroke="#2563EB" strokeWidth="4.5" strokeLinecap="round"/>
 <line x1="76" y1="58" x2="62" y2="104" stroke="#64748B" strokeWidth="2"/>
 <line x1="76" y1="58" x2="90" y2="104" stroke="#64748B" strokeWidth="2"/>
 <path d="M54 104 Q76 122 98 104 Z" fill="#3B82F6"/>
 <line x1="204" y1="58" x2="190" y2="104" stroke="#64748B" strokeWidth="2"/>
 <line x1="204" y1="58" x2="218" y2="104" stroke="#64748B" strokeWidth="2"/>
 <path d="M182 104 Q204 122 226 104 Z" fill="#10B981"/>
 <animateTransform attributeName="transform" type="rotate" values="-7 140 58; 7 140 58; -7 140 58" dur="3.6s" repeatCount="indefinite"/>
 </g>
 <circle cx="140" cy="58" r="7" fill="#1E293B"/>
    </>
  ),
  // 7. chart-up (surge, soar, escalate)
  'chart-up': (uid) => (
    <>
      <line x1="36" y1="146" x2="244" y2="146" stroke="#CBD5E1" strokeWidth="3" strokeLinecap="round"/>
 <rect x="54" y="114" width="28" height="32" rx="5" fill="#BFDBFE"/>
 <rect x="100" y="92" width="28" height="54" rx="5" fill="#93C5FD"/>
 <rect x="146" y="68" width="28" height="78" rx="5" fill="#3B82F6"/>
 <rect x="192" y="34" width="28" height="112" rx="5" fill={`url(#${uid}-gGreen)`}>
 <animate attributeName="y" values="52;34;38;34" dur="2.6s" repeatCount="indefinite"/>
 <animate attributeName="height" values="94;112;108;112" dur="2.6s" repeatCount="indefinite"/>
 </rect>
 <polyline points="68,102 114,80 160,56 206,24" fill="none" stroke="#059669" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" strokeDasharray="220">
 <animate attributeName="strokeDashoffset" values="220;0;0" keyTimes="0;0.6;1" dur="2.6s" repeatCount="indefinite"/>
 </polyline>
 <polygon points="208,16 218,34 198,30" fill="#059669"/>
    </>
  ),
  // 8. chart-down (decline, plummet, slump)
  'chart-down': (uid) => (
    <>
      <line x1="36" y1="146" x2="244" y2="146" stroke="#CBD5E1" strokeWidth="3" strokeLinecap="round"/>
 <rect x="54" y="36" width="28" height="110" rx="5" fill="#FECACA"/>
 <rect x="100" y="64" width="28" height="82" rx="5" fill="#FCA5A5"/>
 <rect x="146" y="92" width="28" height="54" rx="5" fill="#F87171"/>
 <rect x="192" y="118" width="28" height="28" rx="5" fill="#EF4444">
 <animate attributeName="height" values="42;24;28" dur="2.4s" repeatCount="indefinite"/>
 <animate attributeName="y" values="104;122;118" dur="2.4s" repeatCount="indefinite"/>
 </rect>
 <polyline points="68,28 114,56 160,84 206,108" fill="none" stroke="#DC2626" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round"/>
 <polygon points="214,114 196,112 206,98" fill="#DC2626">
 <animate attributeName="opacity" values="1;0.4;1" dur="1.6s" repeatCount="indefinite"/>
 </polygon>
    </>
  ),
  // 9. chart-wave (fluctuate, volatile, unstable)
  'chart-wave': (uid) => (
    <>
      <line x1="30" y1="90" x2="250" y2="90" stroke="#CBD5E1" strokeWidth="2" strokeDasharray="6 6"/>
 <path d="M32 90 Q 62 24, 92 90 T 152 90 T 212 90 T 250 72" fill="none" stroke={`url(#${uid}-gIndigo)`} strokeWidth="4.5" strokeLinecap="round"/>
 <circle cx="92" cy="90" r="7.5" fill="#4F46E5">
 <animate attributeName="cy" values="52;128;52" dur="2.4s" repeatCount="indefinite"/>
 </circle>
 <circle cx="152" cy="90" r="7.5" fill="#8B5CF6">
 <animate attributeName="cy" values="128;52;128" dur="2.4s" repeatCount="indefinite"/>
 </circle>
 <circle cx="212" cy="90" r="7.5" fill="#EC4899">
 <animate attributeName="cy" values="60;120;60" dur="2.4s" repeatCount="indefinite"/>
 </circle>
    </>
  ),
  // 10. chart-steady (stabilize, steady, consistent)
  'chart-steady': (uid) => (
    <>
      <rect x="34" y="64" width="212" height="52" rx="12" fill="#ECFDF5" opacity="0.7"/>
 <line x1="42" y1="90" x2="238" y2="90" stroke="#10B981" strokeWidth="5" strokeLinecap="round"/>
 <circle cx="60" cy="90" r="7" fill="#059669">
 <animate attributeName="cx" values="50;230;50" dur="4s" repeatCount="indefinite"/>
 </circle>
 <circle cx="140" cy="90" r="10" fill="none" stroke="#10B981" strokeWidth="2.5">
 <animate attributeName="r" values="8;18;8" dur="2.2s" repeatCount="indefinite"/>
 <animate attributeName="opacity" values="0.9;0;0.9" dur="2.2s" repeatCount="indefinite"/>
 </circle>
    </>
  ),
  // 11. coin-growth (revenue, profit, dividend)
  'coin-growth': (uid) => (
    <>
      <ellipse cx="112" cy="132" rx="40" ry="13" fill="#D97706" stroke="#92400E" strokeWidth="2"/>
 <ellipse cx="112" cy="114" rx="40" ry="13" fill="#F59E0B" stroke="#92400E" strokeWidth="2"/>
 <ellipse cx="112" cy="96" rx="40" ry="13" fill="#FBBF24" stroke="#B45309" strokeWidth="2"/>
 <ellipse cx="112" cy="78" rx="40" ry="13" fill="#FCD34D" stroke="#B45309" strokeWidth="2"/>
 <ellipse cx="112" cy="60" rx="40" ry="13" fill="#FEF08A" stroke="#D97706" strokeWidth="2"/>
 <g>
 <circle cx="192" cy="58" r="24" fill={`url(#${uid}-gGreen)`}/>
 <line x1="192" y1="46" x2="192" y2="70" stroke="#FFFFFF" strokeWidth="4.5" strokeLinecap="round"/>
 <line x1="180" y1="58" x2="204" y2="58" stroke="#FFFFFF" strokeWidth="4.5" strokeLinecap="round"/>
 <animateTransform attributeName="transform" type="translate" values="0 5; 0 -6; 0 5" dur="2.2s" repeatCount="indefinite"/>
 </g>
    </>
  ),
  // 12. wallet-cut (discount, rebate, affordable)
  'wallet-cut': (uid) => (
    <>
      <g>
 <path d="M58 48 H168 L216 90 L168 132 H58 Z" fill="#FEF2F2" stroke="#EF4444" strokeWidth="3.5" strokeLinejoin="round"/>
 <circle cx="84" cy="90" r="8" fill="#EF4444"/>
 <circle cx="126" cy="74" r="8.5" fill="none" stroke="#DC2626" strokeWidth="4"/>
 <circle cx="160" cy="106" r="8.5" fill="none" stroke="#DC2626" strokeWidth="4"/>
 <line x1="164" y1="70" x2="122" y2="110" stroke="#DC2626" strokeWidth="4.5" strokeLinecap="round"/>
 <animateTransform attributeName="transform" type="rotate" values="-3 140 90; 3 140 90; -3 140 90" dur="3s" repeatCount="indefinite"/>
 </g>
    </>
  ),
  // 13. invoice-bill (invoice, receipt, billing)
  'invoice-bill': (uid) => (
    <>
      <path d="M84 22 H196 V154 L182 144 L168 154 L154 144 L140 154 L126 144 L112 154 L98 144 L84 154 Z" fill="#FFFFFF" stroke="#475569" strokeWidth="2.5" strokeLinejoin="round"/>
 <line x1="104" y1="48" x2="176" y2="48" stroke="#94A3B8" strokeWidth="4" strokeLinecap="round"/>
 <line x1="104" y1="68" x2="156" y2="68" stroke="#CBD5E1" strokeWidth="4" strokeLinecap="round"/>
 <line x1="104" y1="88" x2="166" y2="88" stroke="#CBD5E1" strokeWidth="4" strokeLinecap="round"/>
 <rect x="104" y="106" width="72" height="22" rx="6" fill="#DBEAFE">
 <animate attributeName="fill" values="#DBEAFE;#BFDBFE;#DBEAFE" dur="2s" repeatCount="indefinite"/>
 </rect>
 <text x="140" y="122" textAnchor="middle" fontSize="13" fontWeight="800" fill="#1D4ED8">PAID $</text>
    </>
  ),
  // 14. bank-vault (deposit, withdraw, mortgage)
  'bank-vault': (uid) => (
    <>
      <polygon points="140,24 218,58 62,58" fill="#1E3A8A"/>
 <rect x="70" y="58" width="140" height="10" rx="2" fill="#2563EB"/>
 <rect x="82" y="68" width="16" height="62" rx="2" fill="#93C5FD"/>
 <rect x="114" y="68" width="16" height="62" rx="2" fill="#93C5FD"/>
 <rect x="150" y="68" width="16" height="62" rx="2" fill="#93C5FD"/>
 <rect x="182" y="68" width="16" height="62" rx="2" fill="#93C5FD"/>
 <rect x="62" y="130" width="156" height="14" rx="4" fill="#1E293B"/>
 <circle cx="140" cy="44" r="7" fill="#FBBF24">
 <animate attributeName="opacity" values="0.6;1;0.6" dur="2s" repeatCount="indefinite"/>
 </circle>
    </>
  ),
  // 15. merge-circles (merge, consolidate, integrate)
  'merge-circles': (uid) => (
    <>
      <circle cx="106" cy="90" r="46" fill="#3B82F6" opacity="0.72">
 <animate attributeName="cx" values="86;118;86" dur="3.4s" repeatCount="indefinite"/>
 </circle>
 <circle cx="174" cy="90" r="46" fill="#8B5CF6" opacity="0.72">
 <animate attributeName="cx" values="194;162;194" dur="3.4s" repeatCount="indefinite"/>
 </circle>
 <circle cx="140" cy="90" r="12" fill="#FFFFFF" opacity="0.92">
 <animate attributeName="r" values="6;16;6" dur="3.4s" repeatCount="indefinite"/>
 </circle>
    </>
  ),
  // 16. split-branch (allocate, distribute, diversify)
  'split-branch': (uid) => (
    <>
      <circle cx="56" cy="90" r="16" fill="#2563EB"/>
 <path d="M72 90 C 116 90, 126 42, 198 42" fill="none" stroke="#3B82F6" strokeWidth="4" strokeLinecap="round"/>
 <path d="M72 90 L 198 90" fill="none" stroke="#10B981" strokeWidth="4" strokeLinecap="round"/>
 <path d="M72 90 C 116 90, 126 138, 198 138" fill="none" stroke="#F59E0B" strokeWidth="4" strokeLinecap="round"/>
 <circle cx="210" cy="42" r="11" fill="#3B82F6"><animate attributeName="r" values="9;13;9" dur="2s" repeatCount="indefinite"/></circle>
 <circle cx="210" cy="90" r="11" fill="#10B981"><animate attributeName="r" values="9;13;9" dur="2s" begin="0.4s" repeatCount="indefinite"/></circle>
 <circle cx="210" cy="138" r="11" fill="#F59E0B"><animate attributeName="r" values="9;13;9" dur="2s" begin="0.8s" repeatCount="indefinite"/></circle>
    </>
  ),
  // 17. target-hit (achieve, accomplish, objective)
  'target-hit': (uid) => (
    <>
      <circle cx="140" cy="90" r="56" fill="#FEE2E2" stroke="#EF4444" strokeWidth="3.5"/>
 <circle cx="140" cy="90" r="37" fill="#FFFFFF" stroke="#EF4444" strokeWidth="3.5"/>
 <circle cx="140" cy="90" r="18" fill="#EF4444">
 <animate attributeName="r" values="15;20;15" dur="1.8s" repeatCount="indefinite"/>
 </circle>
 <g>
 <line x1="208" y1="26" x2="144" y2="86" stroke="#1E293B" strokeWidth="4.5" strokeLinecap="round"/>
 <polygon points="140,90 154,86 146,76" fill="#1E293B"/>
 <animateTransform attributeName="transform" type="translate" values="12 -12; 0 0; 0 0" keyTimes="0;0.3;1" dur="2.4s" repeatCount="indefinite"/>
 </g>
    </>
  ),
  // 18. rocket-launch (launch, inaugurate, pioneer)
  'rocket-launch': (uid) => (
    <>
      <circle cx="80" cy="52" r="3" fill="#93C5FD"><animate attributeName="opacity" values="0.2;1;0.2" dur="1.5s" repeatCount="indefinite"/></circle>
 <circle cx="204" cy="68" r="3.5" fill="#FCD34D"><animate attributeName="opacity" values="1;0.2;1" dur="1.8s" repeatCount="indefinite"/></circle>
 <g>
 <path d="M140 24 C160 44 166 78 158 112 H122 C114 78 120 44 140 24 Z" fill="#EFF6FF" stroke="#2563EB" strokeWidth="3.5"/>
 <circle cx="140" cy="68" r="10" fill="#38BDF8"/>
 <path d="M122 92 L100 114 L122 112 Z" fill="#3B82F6"/>
 <path d="M158 92 L180 114 L158 112 Z" fill="#3B82F6"/>
 <path d="M130 114 Q140 152 150 114 Z" fill="#F97316">
 <animate attributeName="opacity" values="0.6;1;0.6" dur="0.5s" repeatCount="indefinite"/>
 </path>
 <animateTransform attributeName="transform" type="translate" values="0 6; 0 -8; 0 6" dur="2.2s" repeatCount="indefinite"/>
 </g>
    </>
  ),
  // 19. handshake-deal (agreement, partner, alliance)
  'handshake-deal': (uid) => (
    <>
      <rect x="54" y="68" width="90" height="44" rx="22" fill="none" stroke="#2563EB" strokeWidth="11"/>
 <rect x="136" y="68" width="90" height="44" rx="22" fill="none" stroke="#10B981" strokeWidth="11"/>
 <circle cx="140" cy="90" r="12" fill="#F59E0B">
 <animate attributeName="r" values="9;14;9" dur="2s" repeatCount="indefinite"/>
 </circle>
    </>
  ),
  // 20. hierarchy-org (executive, subordinate, supervise)
  'hierarchy-org': (uid) => (
    <>
      <line x1="140" y1="60" x2="140" y2="90" stroke="#94A3B8" strokeWidth="3.5"/>
 <line x1="68" y1="90" x2="212" y2="90" stroke="#94A3B8" strokeWidth="3.5"/>
 <line x1="68" y1="90" x2="68" y2="114" stroke="#94A3B8" strokeWidth="3.5"/>
 <line x1="140" y1="90" x2="140" y2="114" stroke="#94A3B8" strokeWidth="3.5"/>
 <line x1="212" y1="90" x2="212" y2="114" stroke="#94A3B8" strokeWidth="3.5"/>
 <rect x="106" y="26" width="68" height="34" rx="8" fill="#2563EB">
 <animate attributeName="opacity" values="0.82;1;0.82" dur="2.2s" repeatCount="indefinite"/>
 </rect>
 <rect x="42" y="114" width="52" height="28" rx="7" fill="#93C5FD"/>
 <rect x="114" y="114" width="52" height="28" rx="7" fill="#60A5FA"/>
 <rect x="186" y="114" width="52" height="28" rx="7" fill="#93C5FD"/>
    </>
  ),
  // 21. lightbulb-idea (propose, initiative, strategy)
  'lightbulb-idea': (uid) => (
    <>
      <path d="M140 34 C114 34 98 52 98 74 C98 90 108 100 116 110 V122 H164 V110 C172 100 182 90 182 74 C182 52 166 34 140 34 Z" fill="#FEF08A" stroke="#D97706" strokeWidth="3.5">
 <animate attributeName="fill" values="#FEF08A;#FDE047;#FEF08A" dur="2s" repeatCount="indefinite"/>
 </path>
 <rect x="120" y="124" width="40" height="10" rx="4" fill="#64748B"/>
 <rect x="126" y="136" width="28" height="8" rx="4" fill="#475569"/>
 <line x1="140" y1="14" x2="140" y2="24" stroke="#F59E0B" strokeWidth="4" strokeLinecap="round"/>
 <line x1="84" y1="42" x2="94" y2="50" stroke="#F59E0B" strokeWidth="4" strokeLinecap="round"/>
 <line x1="196" y1="42" x2="186" y2="50" stroke="#F59E0B" strokeWidth="4" strokeLinecap="round"/>
 <line x1="72" y1="78" x2="84" y2="78" stroke="#F59E0B" strokeWidth="4" strokeLinecap="round"/>
 <line x1="208" y1="78" x2="196" y2="78" stroke="#F59E0B" strokeWidth="4" strokeLinecap="round"/>
    </>
  ),
  // 22. compass-guide (orient, navigate, guideline)
  'compass-guide': (uid) => (
    <>
      <circle cx="140" cy="90" r="54" fill="#EFF6FF" stroke="#1E3A8A" strokeWidth="4"/>
 <circle cx="140" cy="90" r="44" fill="none" stroke="#93C5FD" strokeWidth="1.5" strokeDasharray="4 4"/>
 <g>
 <polygon points="140,46 150,90 140,84 130,90" fill="#EF4444"/>
 <polygon points="140,134 150,90 140,96 130,90" fill="#334155"/>
 <animateTransform attributeName="transform" type="rotate" values="-22 140 90; 18 140 90; -22 140 90" dur="3.8s" repeatCount="indefinite"/>
 </g>
 <circle cx="140" cy="90" r="6" fill="#FFFFFF" stroke="#1E293B" strokeWidth="2.5"/>
    </>
  ),
  // 23. calendar-shift (postpone, defer, reschedule)
  'calendar-shift': (uid) => (
    <>
      <rect x="54" y="30" width="172" height="120" rx="14" fill="#FFFFFF" stroke="#334155" strokeWidth="2.5"/>
 <rect x="54" y="30" width="172" height="32" rx="12" fill="#2563EB"/>
 <line x1="92" y1="20" x2="92" y2="40" stroke="#1E293B" strokeWidth="4.5" strokeLinecap="round"/>
 <line x1="188" y1="20" x2="188" y2="40" stroke="#1E293B" strokeWidth="4.5" strokeLinecap="round"/>
 <rect x="76" y="84" width="32" height="28" rx="6" fill="#E2E8F0"/>
 <rect x="172" y="84" width="32" height="28" rx="6" fill="#F97316">
 <animate attributeName="opacity" values="0.55;1;0.55" dur="1.8s" repeatCount="indefinite"/>
 </rect>
 <path d="M112 96 Q 140 62, 168 92" fill="none" stroke="#EA580C" strokeWidth="4" strokeLinecap="round"/>
 <polygon points="172,96 158,94 166,82" fill="#EA580C"/>
    </>
  ),
  // 24. clock-deadline (urgent, deadline, punctual)
  'clock-deadline': (uid) => (
    <>
      <circle cx="140" cy="90" r="56" fill="#FFFBEB" stroke="#1E293B" strokeWidth="4"/>
 <path d="M140 90 L140 40 A50 50 0 0 1 186 72 Z" fill="#FCA5A5" opacity="0.8">
 <animate attributeName="opacity" values="0.4;0.95;0.4" dur="1.4s" repeatCount="indefinite"/>
 </path>
 <line x1="140" y1="90" x2="140" y2="52" stroke="#1E293B" strokeWidth="4.5" strokeLinecap="round"/>
 <line x1="140" y1="90" x2="174" y2="90" stroke="#DC2626" strokeWidth="3.5" strokeLinecap="round">
 <animateTransform attributeName="transform" type="rotate" from="0 140 90" to="360 140 90" dur="5s" repeatCount="indefinite"/>
 </line>
 <circle cx="140" cy="90" r="6" fill="#1E293B"/>
    </>
  ),
  // 25. cycle-renew (renew, replenish, sustainable)
  'cycle-renew': (uid) => (
    <>
      <g>
 <path d="M140 38 A52 52 0 0 1 188 108" fill="none" stroke="#10B981" strokeWidth="7" strokeLinecap="round"/>
 <polygon points="196,98 178,110 196,120" fill="#10B981"/>
 <path d="M140 142 A52 52 0 0 1 92 72" fill="none" stroke="#3B82F6" strokeWidth="7" strokeLinecap="round"/>
 <polygon points="84,82 102,70 84,60" fill="#3B82F6"/>
 <animateTransform attributeName="transform" type="rotate" from="0 140 90" to="360 140 90" dur="7s" repeatCount="indefinite"/>
 </g>
    </>
  ),
  // 26. conference-stage (conference, seminar, symposium)
  'conference-stage': (uid) => (
    <>
      <polygon points="140,18 90,148 190,148" fill="#FEF08A" opacity="0.28">
 <animate attributeName="opacity" values="0.18;0.4;0.18" dur="2.6s" repeatCount="indefinite"/>
 </polygon>
 <circle cx="140" cy="54" r="14" fill="#3B82F6"/>
 <path d="M116 86 C116 70 164 70 164 86" fill="#2563EB"/>
 <polygon points="106,86 174,86 164,146 116,146" fill="#1E293B"/>
 <rect x="100" y="82" width="80" height="10" rx="4" fill="#334155"/>
 <circle cx="140" cy="112" r="8" fill="#38BDF8"/>
    </>
  ),
  // 27. person-hire (recruit, hire, applicant)
  'person-hire': (uid) => (
    <>
      <rect x="66" y="28" width="124" height="122" rx="14" fill="#F8FAFC" stroke="#3B82F6" strokeWidth="2.5"/>
 <circle cx="128" cy="70" r="19" fill="#93C5FD"/>
 <path d="M96 124 C96 102 160 102 160 124" fill="#3B82F6"/>
 <g>
 <circle cx="192" cy="56" r="21" fill="#10B981"/>
 <line x1="192" y1="45" x2="192" y2="67" stroke="#FFFFFF" strokeWidth="4" strokeLinecap="round"/>
 <line x1="181" y1="56" x2="203" y2="56" stroke="#FFFFFF" strokeWidth="4" strokeLinecap="round"/>
 <animateTransform attributeName="transform" type="scale" values="1;1.06;1" dur="2s" repeatCount="indefinite" additive="sum"/>
 </g>
    </>
  ),
  // 28. team-collab (colleague, teamwork, committee)
  'team-collab': (uid) => (
    <>
      <circle cx="140" cy="90" r="56" fill="none" stroke="#CBD5E1" strokeWidth="2" strokeDasharray="6 6">
 <animateTransform attributeName="transform" type="rotate" from="0 140 90" to="360 140 90" dur="16s" repeatCount="indefinite"/>
 </circle>
 <circle cx="94" cy="76" r="13" fill="#60A5FA"/>
 <path d="M74 114 C74 96 114 96 114 114" fill="#3B82F6"/>
 <circle cx="186" cy="76" r="13" fill="#34D399"/>
 <path d="M166 114 C166 96 206 96 206 114" fill="#10B981"/>
 <circle cx="140" cy="64" r="16" fill="#1D4ED8"/>
 <path d="M114 112 C114 90 166 90 166 112" fill="#2563EB"/>
    </>
  ),
  // 29. chat-notify (notify, inform, inquire)
  'chat-notify': (uid) => (
    <>
      <path d="M62 40 H218 A16 16 0 0 1 234 56 V112 A16 16 0 0 1 218 128 H114 L78 152 V128 H62 A16 16 0 0 1 46 112 V56 A16 16 0 0 1 62 40 Z" fill="#EFF6FF" stroke="#2563EB" strokeWidth="3.5" strokeLinejoin="round"/>
 <circle cx="110" cy="84" r="7" fill="#2563EB">
 <animate attributeName="cy" values="84;74;84" dur="1.2s" repeatCount="indefinite"/>
 </circle>
 <circle cx="140" cy="84" r="7" fill="#3B82F6">
 <animate attributeName="cy" values="84;74;84" dur="1.2s" begin="0.2s" repeatCount="indefinite"/>
 </circle>
 <circle cx="170" cy="84" r="7" fill="#60A5FA">
 <animate attributeName="cy" values="84;74;84" dur="1.2s" begin="0.4s" repeatCount="indefinite"/>
 </circle>
    </>
  ),
  // 30. megaphone-promo (promote, advertise, publicize)
  'megaphone-promo': (uid) => (
    <>
      <path d="M62 76 H100 L166 40 V132 L100 96 H62 Z" fill="#3B82F6" stroke="#1D4ED8" strokeWidth="3" strokeLinejoin="round"/>
 <rect x="74" y="96" width="16" height="34" rx="5" fill="#1E293B"/>
 <path d="M184 64 Q204 86 184 108" fill="none" stroke="#F59E0B" strokeWidth="4.5" strokeLinecap="round">
 <animate attributeName="opacity" values="0.15;1;0.15" dur="1.4s" repeatCount="indefinite"/>
 </path>
 <path d="M204 50 Q230 86 204 122" fill="none" stroke="#F97316" strokeWidth="4.5" strokeLinecap="round">
 <animate attributeName="opacity" values="0.15;1;0.15" dur="1.4s" begin="0.35s" repeatCount="indefinite"/>
 </path>
    </>
  ),
  // 31. building-office (corporation, headquarters, premises)
  'building-office': (uid) => (
    <>
      <rect x="88" y="24" width="104" height="130" rx="8" fill="#1E293B"/>
 <rect x="106" y="44" width="22" height="18" rx="3" fill="#38BDF8"/>
 <rect x="152" y="44" width="22" height="18" rx="3" fill="#38BDF8">
 <animate attributeName="fill" values="#38BDF8;#FDE047;#38BDF8" dur="2.8s" repeatCount="indefinite"/>
 </rect>
 <rect x="106" y="76" width="22" height="18" rx="3" fill="#FDE047">
 <animate attributeName="fill" values="#FDE047;#38BDF8;#FDE047" dur="2.8s" repeatCount="indefinite"/>
 </rect>
 <rect x="152" y="76" width="22" height="18" rx="3" fill="#38BDF8"/>
 <rect x="126" y="114" width="28" height="40" rx="4" fill="#64748B"/>
    </>
  ),
  // 32. headset-support (assist, inquire, complaint)
  'headset-support': (uid) => (
    <>
      <path d="M88 94 V78 A52 52 0 0 1 192 78 V94" fill="none" stroke="#1E293B" strokeWidth="6" strokeLinecap="round"/>
 <rect x="74" y="86" width="20" height="38" rx="8" fill="#2563EB"/>
 <rect x="186" y="86" width="20" height="38" rx="8" fill="#2563EB"/>
 <path d="M192 124 Q192 146 156 146" fill="none" stroke="#475569" strokeWidth="4" strokeLinecap="round"/>
 <rect x="134" y="140" width="24" height="12" rx="6" fill="#10B981">
 <animate attributeName="fill" values="#10B981;#34D399;#10B981" dur="1.8s" repeatCount="indefinite"/>
 </rect>
    </>
  ),
  // 33. truck-transit (shipment, logistics, dispatch)
  'truck-transit': (uid) => (
    <>
      <line x1="28" y1="134" x2="252" y2="134" stroke="#CBD5E1" strokeWidth="3.5" strokeLinecap="round"/>
 <line x1="30" y1="70" x2="62" y2="70" stroke="#38BDF8" strokeWidth="4" strokeLinecap="round">
 <animate attributeName="x1" values="20;42;20" dur="1.1s" repeatCount="indefinite"/>
 </line>
 <line x1="22" y1="88" x2="54" y2="88" stroke="#93C5FD" strokeWidth="4" strokeLinecap="round"/>
 <g>
 <rect x="74" y="54" width="96" height="62" rx="8" fill="#2563EB"/>
 <path d="M170 72 H206 L224 92 V116 H170 Z" fill="#38BDF8"/>
 <circle cx="104" cy="122" r="13" fill="#1E293B" stroke="#FFFFFF" strokeWidth="3.5"/>
 <circle cx="196" cy="122" r="13" fill="#1E293B" stroke="#FFFFFF" strokeWidth="3.5"/>
 <animateTransform attributeName="transform" type="translate" values="-4 0; 5 0; -4 0" dur="1.8s" repeatCount="indefinite"/>
 </g>
    </>
  ),
  // 34. box-warehouse (inventory, stock, merchandise)
  'box-warehouse': (uid) => (
    <>
      <polygon points="140,26 206,60 140,94 74,60" fill="#FDE68A" stroke="#D97706" strokeWidth="2.5" strokeLinejoin="round"/>
 <polygon points="74,60 140,94 140,152 74,118" fill="#F59E0B" stroke="#B45309" strokeWidth="2.5" strokeLinejoin="round"/>
 <polygon points="206,60 140,94 140,152 206,118" fill="#D97706" stroke="#92400E" strokeWidth="2.5" strokeLinejoin="round"/>
 <circle cx="196" cy="124" r="19" fill="#10B981">
 <animate attributeName="r" values="17;20;17" dur="2.2s" repeatCount="indefinite"/>
 </circle>
 <polyline points="187,124 193,130 206,117" fill="none" stroke="#FFFFFF" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round"/>
    </>
  ),
  // 35. gears-process (operate, streamline, optimize)
  'gears-process': (uid) => (
    <>
      <g>
 <circle cx="110" cy="96" r="34" fill="none" stroke="#2563EB" strokeWidth="12" strokeDasharray="12 9"/>
 <circle cx="110" cy="96" r="14" fill="#EFF6FF" stroke="#2563EB" strokeWidth="3.5"/>
 <animateTransform attributeName="transform" type="rotate" from="0 110 96" to="360 110 96" dur="8s" repeatCount="indefinite"/>
 </g>
 <g>
 <circle cx="176" cy="70" r="24" fill="none" stroke="#10B981" strokeWidth="9" strokeDasharray="9 7"/>
 <circle cx="176" cy="70" r="10" fill="#ECFDF5" stroke="#10B981" strokeWidth="3.5"/>
 <animateTransform attributeName="transform" type="rotate" from="360 176 70" to="0 176 70" dur="5.6s" repeatCount="indefinite"/>
 </g>
    </>
  ),
  // 36. wrench-repair (maintain, repair, overhaul)
  'wrench-repair': (uid) => (
    <>
      <g>
 <path d="M174 44 A28 28 0 0 0 134 78 L80 132 A10 10 0 0 0 94 146 L148 92 A28 28 0 0 0 182 52 L166 68 L156 58 Z" fill="#64748B" stroke="#1E293B" strokeWidth="3" strokeLinejoin="round"/>
 <circle cx="90" cy="136" r="4" fill="#F8FAFC"/>
 <animateTransform attributeName="transform" type="rotate" values="-12 140 90; 12 140 90; -12 140 90" dur="2.6s" repeatCount="indefinite"/>
 </g>
    </>
  ),
  // 37. factory-produce (manufacture, output, capacity)
  'factory-produce': (uid) => (
    <>
      <circle cx="194" cy="34" r="10" fill="#CBD5E1" opacity="0.7">
 <animate attributeName="cy" values="42;24;42" dur="2.6s" repeatCount="indefinite"/>
 <animate attributeName="opacity" values="0.8;0.2;0.8" dur="2.6s" repeatCount="indefinite"/>
 </circle>
 <rect x="180" y="48" width="22" height="44" fill="#64748B"/>
 <path d="M62 146 V84 L106 106 V84 L150 106 V84 H214 V146 Z" fill="#1E3A8A" stroke="#0F172A" strokeWidth="2.5" strokeLinejoin="round"/>
 <rect x="82" y="116" width="18" height="16" rx="2" fill="#38BDF8"/>
 <rect x="122" y="116" width="18" height="16" rx="2" fill="#FDE047"/>
 <rect x="162" y="116" width="18" height="16" rx="2" fill="#38BDF8"/>
    </>
  ),
  // 38. magnifier-scan (inspect, scrutinize, audit)
  'magnifier-scan': (uid) => (
    <>
      <rect x="64" y="24" width="110" height="130" rx="10" fill="#F8FAFC" stroke="#94A3B8" strokeWidth="2.5"/>
 <line x1="82" y1="50" x2="154" y2="50" stroke="#CBD5E1" strokeWidth="5.5" strokeLinecap="round"/>
 <line x1="82" y1="74" x2="146" y2="74" stroke="#3B82F6" strokeWidth="5.5" strokeLinecap="round"/>
 <line x1="82" y1="98" x2="152" y2="98" stroke="#CBD5E1" strokeWidth="5.5" strokeLinecap="round"/>
 <line x1="82" y1="122" x2="132" y2="122" stroke="#CBD5E1" strokeWidth="5.5" strokeLinecap="round"/>
 <g>
 <circle cx="166" cy="84" r="30" fill="#DBEAFE" fillOpacity="0.65" stroke="#1D4ED8" strokeWidth="4.5"/>
 <line x1="188" y1="106" x2="214" y2="132" stroke="#1E293B" strokeWidth="7" strokeLinecap="round"/>
 <animateTransform attributeName="transform" type="translate" values="-10 -8; 10 10; -10 -8" dur="3.2s" repeatCount="indefinite"/>
 </g>
    </>
  ),
  // 39. laptop-digital (software, upgrade, compatible)
  'laptop-digital': (uid) => (
    <>
      <rect x="64" y="34" width="152" height="96" rx="10" fill="#0F172A" stroke="#334155" strokeWidth="3"/>
 <rect x="44" y="130" width="192" height="14" rx="6" fill="#64748B"/>
 <line x1="84" y1="58" x2="146" y2="58" stroke="#38BDF8" strokeWidth="5" strokeLinecap="round"/>
 <line x1="84" y1="78" x2="188" y2="78" stroke="#34D399" strokeWidth="5" strokeLinecap="round">
 <animate attributeName="x2" values="120;194;120" dur="2.4s" repeatCount="indefinite"/>
 </line>
 <line x1="84" y1="98" x2="162" y2="98" stroke="#A78BFA" strokeWidth="5" strokeLinecap="round"/>
    </>
  ),
  // 40. cloud-sync (synchronize, archive, transmit)
  'cloud-sync': (uid) => (
    <>
      <path d="M88 124 H196 A26 26 0 0 0 198 72 A38 38 0 0 0 124 56 A30 30 0 0 0 88 124 Z" fill="#EFF6FF" stroke="#3B82F6" strokeWidth="3.5" strokeLinejoin="round"/>
 <g>
 <line x1="126" y1="112" x2="126" y2="76" stroke="#2563EB" strokeWidth="4" strokeLinecap="round"/>
 <polyline points="116,86 126,74 136,86" fill="none" stroke="#2563EB" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round"/>
 <animateTransform attributeName="transform" type="translate" values="0 4; 0 -4; 0 4" dur="1.8s" repeatCount="indefinite"/>
 </g>
 <g>
 <line x1="158" y1="74" x2="158" y2="110" stroke="#10B981" strokeWidth="4" strokeLinecap="round"/>
 <polyline points="148,100 158,112 168,100" fill="none" stroke="#10B981" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round"/>
 <animateTransform attributeName="transform" type="translate" values="0 -4; 0 4; 0 -4" dur="1.8s" repeatCount="indefinite"/>
 </g>
    </>
  ),
  // 41. lock-cyber (confidential, classified, encrypt)
  'lock-cyber': (uid) => (
    <>
      <circle cx="140" cy="92" r="56" fill="#0F172A"/>
 <circle cx="140" cy="92" r="46" fill="none" stroke="#38BDF8" strokeWidth="2" strokeDasharray="8 6">
 <animateTransform attributeName="transform" type="rotate" from="0 140 92" to="360 140 92" dur="12s" repeatCount="indefinite"/>
 </circle>
 <path d="M122 86 V72 A18 18 0 0 1 158 72 V86" fill="none" stroke="#38BDF8" strokeWidth="5" strokeLinecap="round"/>
 <rect x="114" y="84" width="52" height="40" rx="8" fill="#1E293B" stroke="#38BDF8" strokeWidth="3"/>
 <circle cx="140" cy="102" r="5" fill="#10B981">
 <animate attributeName="opacity" values="0.4;1;0.4" dur="1.6s" repeatCount="indefinite"/>
 </circle>
    </>
  ),
  // 42. flask-research (research, experiment, prototype)
  'flask-research': (uid) => (
    <>
      <path d="M120 30 H160 M128 30 V66 L86 138 A10 10 0 0 0 94 152 H186 A10 10 0 0 0 194 138 L152 66 V30" fill="#F5F3FF" stroke="#7C3AED" strokeWidth="3.5" strokeLinejoin="round"/>
 <path d="M104 114 H176 L190 138 A6 6 0 0 1 184 148 H96 A6 6 0 0 1 90 138 Z" fill="#8B5CF6" opacity="0.85"/>
 <circle cx="128" cy="128" r="5" fill="#EDE9FE">
 <animate attributeName="cy" values="134;104;134" dur="2.2s" repeatCount="indefinite"/>
 </circle>
 <circle cx="152" cy="122" r="4" fill="#EDE9FE">
 <animate attributeName="cy" values="136;96;136" dur="1.8s" begin="0.5s" repeatCount="indefinite"/>
 </circle>
    </>
  ),
  // 43. network-global (international, outsource, affiliate)
  'network-global': (uid) => (
    <>
      <circle cx="140" cy="90" r="52" fill="#EFF6FF" stroke="#2563EB" strokeWidth="3"/>
 <ellipse cx="140" cy="90" rx="25" ry="52" fill="none" stroke="#60A5FA" strokeWidth="2"/>
 <line x1="88" y1="90" x2="192" y2="90" stroke="#60A5FA" strokeWidth="2"/>
 <circle cx="110" cy="64" r="7" fill="#F97316">
 <animate attributeName="r" values="5.5;9;5.5" dur="2s" repeatCount="indefinite"/>
 </circle>
 <circle cx="172" cy="112" r="7" fill="#10B981">
 <animate attributeName="r" values="5.5;9;5.5" dur="2s" begin="0.6s" repeatCount="indefinite"/>
 </circle>
 <path d="M110 64 Q148 56 172 112" fill="none" stroke="#1E293B" strokeWidth="2.5" strokeDasharray="5 5">
 <animate attributeName="strokeDashoffset" values="20;0" dur="1.4s" repeatCount="indefinite"/>
 </path>
    </>
  ),
  // 44. plane-travel (itinerary, departure, boarding)
  'plane-travel': (uid) => (
    <>
      <path d="M40 132 Q128 118 222 48" fill="none" stroke="#93C5FD" strokeWidth="3" strokeDasharray="7 6"/>
 <g>
 <path d="M116 90 L176 58 L148 98 L164 114 L144 106 L132 122 L134 100 Z" fill="#2563EB" stroke="#1D4ED8" strokeWidth="2" strokeLinejoin="round"/>
 <animateTransform attributeName="transform" type="translate" values="-14 10; 14 -10; -14 10" dur="3.4s" repeatCount="indefinite"/>
 </g>
    </>
  ),
  // 45. dining-hospitality (catering, cuisine, beverage)
  'dining-hospitality': (uid) => (
    <>
      <path d="M62 124 H218" stroke="#1E293B" strokeWidth="5" strokeLinecap="round"/>
 <g>
 <path d="M74 120 A66 66 0 0 1 206 120 Z" fill="#E2E8F0" stroke="#475569" strokeWidth="3"/>
 <circle cx="140" cy="48" r="7" fill="#64748B"/>
 <animateTransform attributeName="transform" type="translate" values="0 0; 0 -8; 0 0" dur="2.6s" repeatCount="indefinite"/>
 </g>
 <path d="M124 34 Q120 22 128 14" fill="none" stroke="#F59E0B" strokeWidth="3" strokeLinecap="round" opacity="0.7"/>
 <path d="M156 34 Q152 22 160 14" fill="none" stroke="#F59E0B" strokeWidth="3" strokeLinecap="round" opacity="0.7"/>
    </>
  ),
  // 46. leaf-eco (eco-friendly, conserve, emission)
  'leaf-eco': (uid) => (
    <>
      <g>
 <path d="M84 134 C84 66 138 34 202 36 C198 102 152 146 84 134 Z" fill={`url(#${uid}-gGreen)`} stroke="#047857" strokeWidth="3" strokeLinejoin="round"/>
 <path d="M72 146 C104 118 142 84 176 58" fill="none" stroke="#ECFDF5" strokeWidth="3.5" strokeLinecap="round"/>
 <animateTransform attributeName="transform" type="rotate" values="-4 84 134; 4 84 134; -4 84 134" dur="3.4s" repeatCount="indefinite"/>
 </g>
    </>
  ),
  // 47. heart-health (wellness, benefit, medical)
  'heart-health': (uid) => (
    <>
      <g>
 <path d="M140 144 C140 144 76 106 76 64 A32 32 0 0 1 140 52 A32 32 0 0 1 204 64 C204 106 140 144 140 144 Z" fill="#FEE2E2" stroke="#EF4444" strokeWidth="3.5"/>
 <rect x="133" y="68" width="14" height="40" rx="3" fill="#EF4444"/>
 <rect x="120" y="81" width="40" height="14" rx="3" fill="#EF4444"/>
 <animateTransform attributeName="transform" type="scale" values="1;1.05;1" dur="1.6s" repeatCount="indefinite" additive="sum"/>
 </g>
    </>
  ),
  // 48. trophy-award (prestigious, acclaim, outstanding)
  'trophy-award': (uid) => (
    <>
      <path d="M98 34 H182 V70 C182 98 164 114 140 114 C116 114 98 98 98 70 Z" fill={`url(#${uid}-gAmber)`} stroke="#B45309" strokeWidth="3"/>
 <path d="M98 48 H76 C76 72 86 84 98 84" fill="none" stroke="#D97706" strokeWidth="4"/>
 <path d="M182 48 H204 C204 72 194 84 182 84" fill="none" stroke="#D97706" strokeWidth="4"/>
 <rect x="130" y="114" width="20" height="22" fill="#D97706"/>
 <rect x="108" y="136" width="64" height="12" rx="5" fill="#92400E"/>
 <polygon points="140,52 145,64 158,64 148,72 151,84 140,77 129,84 132,72 122,64 135,64" fill="#FFFBEB">
 <animate attributeName="opacity" values="0.5;1;0.5" dur="1.6s" repeatCount="indefinite"/>
 </polygon>
    </>
  ),
  // 49. star-quality (superior, premium, durable)
  'star-quality': (uid) => (
    <>
      <polygon points="82,74 88,88 104,88 91,97 96,112 82,103 68,112 73,97 60,88 76,88" fill="#FBBF24">
 <animate attributeName="opacity" values="0.45;1;0.45" dur="2s" repeatCount="indefinite"/>
 </polygon>
 <polygon points="140,42 150,64 174,64 155,78 162,102 140,88 118,102 125,78 106,64 130,64" fill="#F59E0B" stroke="#B45309" strokeWidth="2">
 <animate attributeName="opacity" values="0.6;1;0.6" dur="2s" begin="0.3s" repeatCount="indefinite"/>
 </polygon>
 <polygon points="198,74 204,88 220,88 207,97 212,112 198,103 184,112 189,97 176,88 192,88" fill="#FBBF24">
 <animate attributeName="opacity" values="0.45;1;0.45" dur="2s" begin="0.6s" repeatCount="indefinite"/>
 </polygon>
    </>
  ),
  // 50. warning-alert (hazard, caution, defect)
  'warning-alert': (uid) => (
    <>
      <polygon points="140,26 216,148 64,148" fill="#FEF3C7" stroke="#F59E0B" strokeWidth="5" strokeLinejoin="round"/>
 <line x1="140" y1="68" x2="140" y2="108" stroke="#D97706" strokeWidth="7" strokeLinecap="round">
 <animate attributeName="opacity" values="1;0.3;1" dur="1.3s" repeatCount="indefinite"/>
 </line>
 <circle cx="140" cy="126" r="5.5" fill="#D97706"/>
    </>
  ),
  // 51. barrier-obstacle (obstacle, hinder, impede)
  'barrier-obstacle': (uid) => (
    <>
      <rect x="70" y="102" width="12" height="46" rx="3" fill="#475569"/>
 <rect x="198" y="102" width="12" height="46" rx="3" fill="#475569"/>
 <rect x="52" y="64" width="176" height="42" rx="8" fill="#FBBF24" stroke="#1E293B" strokeWidth="3"/>
 <polygon points="78,64 102,64 82,106 58,106" fill="#1E293B"/>
 <polygon points="130,64 154,64 134,106 110,106" fill="#1E293B"/>
 <polygon points="182,64 206,64 186,106 162,106" fill="#1E293B"/>
 <circle cx="76" cy="48" r="10" fill="#EF4444">
 <animate attributeName="opacity" values="1;0.25;1" dur="1.1s" repeatCount="indefinite"/>
 </circle>
 <circle cx="204" cy="48" r="10" fill="#EF4444">
 <animate attributeName="opacity" values="0.25;1;0.25" dur="1.1s" repeatCount="indefinite"/>
 </circle>
    </>
  ),
  // 52. cart-retail (purchase, consumer, checkout)
  'cart-retail': (uid) => (
    <>
      <polyline points="56,48 80,48 98,112 192,112 208,68 88,68" fill="none" stroke="#1E293B" strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round"/>
 <circle cx="110" cy="134" r="10" fill="#2563EB"/>
 <circle cx="180" cy="134" r="10" fill="#2563EB"/>
 <rect x="128" y="42" width="32" height="24" rx="5" fill="#F59E0B">
 <animate attributeName="y" values="30;52;52;30" keyTimes="0;0.4;0.8;1" dur="2.4s" repeatCount="indefinite"/>
 </rect>
    </>
  ),
  // 53. filter-select (select, screen, shortlist)
  'filter-select': (uid) => (
    <>
      <polygon points="68,36 212,36 160,96 160,132 120,146 120,96" fill="#EFF6FF" stroke="#2563EB" strokeWidth="3.5" strokeLinejoin="round"/>
 <circle cx="140" cy="156" r="8" fill="#10B981">
 <animate attributeName="cy" values="134;162;134" dur="2s" repeatCount="indefinite"/>
 <animate attributeName="opacity" values="0;1;0" dur="2s" repeatCount="indefinite"/>
 </circle>
    </>
  ),
  // 54. puzzle-fit (coordinate, tailor, customize)
  'puzzle-fit': (uid) => (
    <>
      <g>
 <rect x="66" y="54" width="66" height="72" rx="10" fill="#3B82F6"/>
 <circle cx="132" cy="90" r="14" fill="#3B82F6"/>
 <animateTransform attributeName="transform" type="translate" values="-8 0; 2 0; -8 0" dur="2.6s" repeatCount="indefinite"/>
 </g>
 <g>
 <rect x="148" y="54" width="66" height="72" rx="10" fill="#10B981"/>
 <circle cx="148" cy="90" r="14" fill="#FFFFFF"/>
 <animateTransform attributeName="transform" type="translate" values="8 0; -2 0; 8 0" dur="2.6s" repeatCount="indefinite"/>
 </g>
    </>
  ),
  // 55. magnet-attract (attract, appeal, incentive)
  'magnet-attract': (uid) => (
    <>
      <path d="M96 42 V96 A44 44 0 0 0 184 96 V42" fill="none" stroke="#EF4444" strokeWidth="18" strokeLinecap="butt"/>
 <rect x="87" y="42" width="18" height="18" fill="#CBD5E1"/>
 <rect x="175" y="42" width="18" height="18" fill="#CBD5E1"/>
 <circle cx="96" cy="24" r="6" fill="#3B82F6">
 <animate attributeName="cy" values="16;34;16" dur="1.8s" repeatCount="indefinite"/>
 </circle>
 <circle cx="184" cy="24" r="6" fill="#10B981">
 <animate attributeName="cy" values="16;34;16" dur="1.8s" begin="0.4s" repeatCount="indefinite"/>
 </circle>
    </>
  ),
  // 56. book-training (training, curriculum, proficient)
  'book-training': (uid) => (
    <>
      <path d="M140 48 C112 36 80 38 56 48 V138 C80 128 112 126 140 138 Z" fill="#EFF6FF" stroke="#2563EB" strokeWidth="3" strokeLinejoin="round"/>
 <path d="M140 48 C168 36 200 38 224 48 V138 C200 128 168 126 140 138 Z" fill="#FFFFFF" stroke="#2563EB" strokeWidth="3" strokeLinejoin="round"/>
 <line x1="74" y1="70" x2="122" y2="70" stroke="#93C5FD" strokeWidth="4" strokeLinecap="round"/>
 <line x1="74" y1="90" x2="116" y2="90" stroke="#93C5FD" strokeWidth="4" strokeLinecap="round"/>
 <line x1="158" y1="70" x2="206" y2="70" stroke="#CBD5E1" strokeWidth="4" strokeLinecap="round"/>
 <line x1="158" y1="90" x2="198" y2="90" stroke="#CBD5E1" strokeWidth="4" strokeLinecap="round"/>
    </>
  ),
  // 57. clipboard-checklist (checklist, requirement, specification)
  'clipboard-checklist': (uid) => (
    <>
      <rect x="78" y="28" width="124" height="134" rx="12" fill="#FFFFFF" stroke="#334155" strokeWidth="3"/>
 <rect x="112" y="18" width="56" height="20" rx="6" fill="#2563EB"/>
 <polyline points="96,68 103,75 114,62" fill="none" stroke="#10B981" strokeWidth="3.5" strokeLinecap="round"/>
 <line x1="126" y1="70" x2="182" y2="70" stroke="#94A3B8" strokeWidth="4.5" strokeLinecap="round"/>
 <polyline points="96,100 103,107 114,94" fill="none" stroke="#10B981" strokeWidth="3.5" strokeLinecap="round"/>
 <line x1="126" y1="102" x2="176" y2="102" stroke="#94A3B8" strokeWidth="4.5" strokeLinecap="round"/>
 <circle cx="104" cy="132" r="6" fill="#3B82F6">
 <animate attributeName="opacity" values="0.3;1;0.3" dur="1.6s" repeatCount="indefinite"/>
 </circle>
 <line x1="126" y1="132" x2="168" y2="132" stroke="#CBD5E1" strokeWidth="4.5" strokeLinecap="round"/>
    </>
  ),
  // 58. map-location (adjacent, vicinity, downtown)
  'map-location': (uid) => (
    <>
      <ellipse cx="140" cy="140" rx="46" ry="12" fill="#DBEAFE"/>
 <g>
 <path d="M140 30 C112 30 96 52 96 76 C96 108 140 138 140 138 C140 138 184 108 184 76 C184 52 168 30 140 30 Z" fill="#EF4444" stroke="#B91C1C" strokeWidth="3"/>
 <circle cx="140" cy="74" r="16" fill="#FFFFFF"/>
 <animateTransform attributeName="transform" type="translate" values="0 0; 0 -8; 0 0" dur="2s" repeatCount="indefinite"/>
 </g>
    </>
  ),
  // 59. battery-energy (power, efficient, capacity)
  'battery-energy': (uid) => (
    <>
      <rect x="64" y="54" width="140" height="72" rx="12" fill="#F8FAFC" stroke="#1E293B" strokeWidth="4"/>
 <rect x="204" y="74" width="12" height="32" rx="4" fill="#1E293B"/>
 <rect x="78" y="68" width="28" height="44" rx="5" fill="#10B981"/>
 <rect x="116" y="68" width="28" height="44" rx="5" fill="#34D399"/>
 <rect x="154" y="68" width="36" height="44" rx="5" fill="#6EE7B7">
 <animate attributeName="opacity" values="0.2;1;0.2" dur="1.5s" repeatCount="indefinite"/>
 </rect>
    </>
  ),
  // 60. key-access (access, unlock, crucial)
  'key-access': (uid) => (
    <>
      <g>
 <circle cx="96" cy="90" r="28" fill="#FEF08A" stroke="#D97706" strokeWidth="6"/>
 <circle cx="96" cy="90" r="10" fill="#FFFFFF" stroke="#D97706" strokeWidth="3"/>
 <line x1="124" y1="90" x2="210" y2="90" stroke="#D97706" strokeWidth="8" strokeLinecap="round"/>
 <line x1="176" y1="90" x2="176" y2="112" stroke="#D97706" strokeWidth="7" strokeLinecap="round"/>
 <line x1="198" y1="90" x2="198" y2="108" stroke="#D97706" strokeWidth="7" strokeLinecap="round"/>
 <animateTransform attributeName="transform" type="rotate" values="-8 140 90; 8 140 90; -8 140 90" dur="2.8s" repeatCount="indefinite"/>
 </g>
    </>
  ),
  // 61. radar-detect (detect, identify, spot)
  'radar-detect': (uid) => (
    <>
      <circle cx="140" cy="90" r="56" fill="#0F172A" stroke="#10B981" strokeWidth="2.5"/>
 <circle cx="140" cy="90" r="38" fill="none" stroke="#10B981" strokeWidth="1.5" opacity="0.45"/>
 <circle cx="140" cy="90" r="20" fill="none" stroke="#10B981" strokeWidth="1.5" opacity="0.45"/>
 <line x1="140" y1="90" x2="140" y2="34" stroke="#34D399" strokeWidth="3.5" strokeLinecap="round">
 <animateTransform attributeName="transform" type="rotate" from="0 140 90" to="360 140 90" dur="3.5s" repeatCount="indefinite"/>
 </line>
 <circle cx="164" cy="68" r="5" fill="#FDE047">
 <animate attributeName="opacity" values="0;1;0" dur="3.5s" repeatCount="indefinite"/>
 </circle>
    </>
  ),
  // 62. gift-benefit (bonus, perk, complimentary)
  'gift-benefit': (uid) => (
    <>
      <g>
 <rect x="86" y="76" width="108" height="70" rx="8" fill="#FEE2E2" stroke="#EF4444" strokeWidth="3"/>
 <rect x="78" y="56" width="124" height="24" rx="6" fill="#EF4444"/>
 <rect x="131" y="56" width="18" height="90" fill="#FBBF24"/>
 <path d="M140 56 C122 32 104 42 118 56" fill="none" stroke="#F59E0B" strokeWidth="5" strokeLinecap="round"/>
 <path d="M140 56 C158 32 176 42 162 56" fill="none" stroke="#F59E0B" strokeWidth="5" strokeLinecap="round"/>
 <animateTransform attributeName="transform" type="translate" values="0 0; 0 -5; 0 0" dur="2.2s" repeatCount="indefinite"/>
 </g>
    </>
  ),
  // 63. arrow-transform (transform, transition, convert)
  'arrow-transform': (uid) => (
    <>
      <rect x="44" y="62" width="54" height="54" rx="8" fill="#94A3B8"/>
 <line x1="110" y1="89" x2="162" y2="89" stroke="#2563EB" strokeWidth="5" strokeLinecap="round"/>
 <polygon points="170,89 154,79 154,99" fill="#2563EB">
 <animate attributeName="opacity" values="0.4;1;0.4" dur="1.6s" repeatCount="indefinite"/>
 </polygon>
 <circle cx="210" cy="89" r="30" fill={`url(#${uid}-gGreen)`}>
 <animate attributeName="r" values="27;32;27" dur="2.2s" repeatCount="indefinite"/>
 </circle>
    </>
  ),
  // 64. newspaper-press (publication, editorial, journalist)
  'newspaper-press': (uid) => (
    <>
      <rect x="58" y="28" width="164" height="124" rx="10" fill="#FFFFFF" stroke="#334155" strokeWidth="2.5"/>
        <rect x="74" y="44" width="132" height="18" rx="4" fill="#1E293B"/>
        <rect x="74" y="72" width="60" height="58" rx="6" fill={`url(#${uid}-gBlueSoft)`} stroke="#3B82F6" strokeWidth="2">
          <animate attributeName="opacity" values="0.7;1;0.7" dur="2.4s" repeatCount="indefinite"/>
        </rect>
        <line x1="146" y1="78" x2="204" y2="78" stroke="#64748B" strokeWidth="4" strokeLinecap="round"/>
        <line x1="146" y1="94" x2="196" y2="94" stroke="#94A3B8" strokeWidth="4" strokeLinecap="round"/>
        <line x1="146" y1="110" x2="202" y2="110" stroke="#94A3B8" strokeWidth="4" strokeLinecap="round"/>
        <line x1="146" y1="126" x2="184" y2="126" stroke="#CBD5E1" strokeWidth="4" strokeLinecap="round"/>
    </>
  ),
  // 65. microphone-broadcast (interview, broadcast, podcast)
  'microphone-broadcast': (uid) => (
    <>
      <rect x="122" y="34" width="36" height="60" rx="18" fill="#3B82F6" stroke="#1D4ED8" strokeWidth="3"/>
        <path d="M104 80 A36 36 0 0 0 176 80" fill="none" stroke="#1E293B" strokeWidth="4.5" strokeLinecap="round"/>
        <line x1="140" y1="116" x2="140" y2="142" stroke="#1E293B" strokeWidth="4.5"/>
        <line x1="116" y1="142" x2="164" y2="142" stroke="#1E293B" strokeWidth="5" strokeLinecap="round"/>
        <path d="M84 56 Q72 74 84 92" fill="none" stroke="#F59E0B" strokeWidth="3.5" strokeLinecap="round">
          <animate attributeName="opacity" values="0.2;1;0.2" dur="1.4s" repeatCount="indefinite"/>
        </path>
        <path d="M196 56 Q208 74 196 92" fill="none" stroke="#F59E0B" strokeWidth="3.5" strokeLinecap="round">
          <animate attributeName="opacity" values="0.2;1;0.2" dur="1.4s" begin="0.3s" repeatCount="indefinite"/>
        </path>
    </>
  ),
  // 66. camera-media (exhibition, gallery, portrait)
  'camera-media': (uid) => (
    <>
      <rect x="64" y="54" width="152" height="94" rx="14" fill="#1E293B"/>
        <path d="M102 54 L114 36 H166 L178 54 Z" fill="#334155"/>
        <circle cx="140" cy="100" r="30" fill="#0F172A" stroke="#38BDF8" strokeWidth="4"/>
        <circle cx="140" cy="100" r="16" fill="#2563EB">
          <animate attributeName="r" values="14;18;14" dur="2.2s" repeatCount="indefinite"/>
        </circle>
        <circle cx="192" cy="74" r="6" fill="#FDE047">
          <animate attributeName="opacity" values="0.2;1;0.2" dur="1.8s" repeatCount="indefinite"/>
        </circle>
    </>
  ),
  // 67. printer-publish (print, duplicate, photocopy)
  'printer-publish': (uid) => (
    <>
      <rect x="92" y="28" width="96" height="36" rx="4" fill="#FFFFFF" stroke="#64748B" strokeWidth="2.5"/>
        <rect x="58" y="58" width="164" height="58" rx="12" fill="#334155"/>
        <circle cx="198" cy="76" r="5" fill="#10B981">
          <animate attributeName="opacity" values="0.3;1;0.3" dur="1.2s" repeatCount="indefinite"/>
        </circle>
        <g>
          <rect x="92" y="96" width="96" height="48" rx="4" fill="#FFFFFF" stroke="#2563EB" strokeWidth="2.5"/>
          <line x1="108" y1="112" x2="172" y2="112" stroke="#93C5FD" strokeWidth="4" strokeLinecap="round"/>
          <line x1="108" y1="128" x2="156" y2="128" stroke="#CBD5E1" strokeWidth="4" strokeLinecap="round"/>
          <animateTransform attributeName="transform" type="translate" values="0 -10; 0 6; 0 -10" dur="2.6s" repeatCount="indefinite"/>
        </g>
    </>
  ),
  // 68. presentation-slide (presentation, briefing, demonstrate)
  'presentation-slide': (uid) => (
    <>
      <rect x="52" y="28" width="176" height="104" rx="10" fill="#FFFFFF" stroke="#1E293B" strokeWidth="3"/>
        <line x1="140" y1="132" x2="140" y2="154" stroke="#475569" strokeWidth="4"/>
        <line x1="112" y1="154" x2="168" y2="154" stroke="#475569" strokeWidth="4" strokeLinecap="round"/>
        <circle cx="104" cy="80" r="24" fill="#DBEAFE"/>
        <path d="M104 80 L104 56 A24 24 0 0 1 128 80 Z" fill="#2563EB">
          <animate attributeName="opacity" values="0.7;1;0.7" dur="2s" repeatCount="indefinite"/>
        </path>
        <line x1="144" y1="64" x2="206" y2="64" stroke="#10B981" strokeWidth="5" strokeLinecap="round"/>
        <line x1="144" y1="82" x2="196" y2="82" stroke="#94A3B8" strokeWidth="4.5" strokeLinecap="round"/>
        <line x1="144" y1="100" x2="184" y2="100" stroke="#CBD5E1" strokeWidth="4.5" strokeLinecap="round"/>
    </>
  ),
  // 69. crane-construct (construction, blueprint, contractor)
  'crane-construct': (uid) => (
    <>
      <line x1="72" y1="148" x2="72" y2="34" stroke="#F59E0B" strokeWidth="7" strokeLinecap="round"/>
        <line x1="56" y1="42" x2="216" y2="42" stroke="#D97706" strokeWidth="6" strokeLinecap="round"/>
        <line x1="72" y1="64" x2="120" y2="42" stroke="#F59E0B" strokeWidth="3.5"/>
        <g>
          <line x1="184" y1="42" x2="184" y2="92" stroke="#475569" strokeWidth="2.5"/>
          <rect x="164" y="92" width="40" height="28" rx="4" fill="#3B82F6" stroke="#1D4ED8" strokeWidth="2"/>
          <animateTransform attributeName="transform" type="translate" values="0 0; 0 -16; 0 0" dur="2.8s" repeatCount="indefinite"/>
        </g>
        <rect x="52" y="144" width="40" height="10" rx="3" fill="#1E293B"/>
    </>
  ),
  // 70. house-lease (lease, tenant, landlord)
  'house-lease': (uid) => (
    <>
      <polygon points="140,28 214,82 66,82" fill="#2563EB" stroke="#1E3A8A" strokeWidth="3" strokeLinejoin="round"/>
        <rect x="82" y="82" width="116" height="66" rx="4" fill="#EFF6FF" stroke="#2563EB" strokeWidth="3"/>
        <rect x="124" y="106" width="32" height="42" rx="3" fill="#1E3A8A"/>
        <rect x="96" y="96" width="18" height="18" rx="2" fill="#FDE047">
          <animate attributeName="opacity" values="0.6;1;0.6" dur="2.2s" repeatCount="indefinite"/>
        </rect>
        <rect x="166" y="96" width="18" height="18" rx="2" fill="#38BDF8"/>
    </>
  ),
  // 71. bridge-connect (infrastructure, commute, highway)
  'bridge-connect': (uid) => (
    <>
      <line x1="28" y1="118" x2="252" y2="118" stroke="#1E293B" strokeWidth="6" strokeLinecap="round"/>
        <line x1="88" y1="42" x2="88" y2="146" stroke="#2563EB" strokeWidth="6" strokeLinecap="round"/>
        <line x1="192" y1="42" x2="192" y2="146" stroke="#2563EB" strokeWidth="6" strokeLinecap="round"/>
        <path d="M28 118 Q88 52 88 52 Q140 108 192 52 Q192 52 252 118" fill="none" stroke="#3B82F6" strokeWidth="3"/>
        <circle cx="44" cy="112" r="5" fill="#F59E0B">
          <animate attributeName="cx" values="36;244;36" dur="4s" repeatCount="indefinite"/>
        </circle>
    </>
  ),
  // 72. traffic-signal (traffic, congestion, proceed)
  'traffic-signal': (uid) => (
    <>
      <rect x="112" y="24" width="56" height="132" rx="14" fill="#1E293B"/>
        <circle cx="140" cy="52" r="14" fill="#EF4444">
          <animate attributeName="opacity" values="1;0.25;0.25;1" keyTimes="0;0.33;0.66;1" dur="3.6s" repeatCount="indefinite"/>
        </circle>
        <circle cx="140" cy="90" r="14" fill="#F59E0B">
          <animate attributeName="opacity" values="0.25;1;0.25;0.25" keyTimes="0;0.33;0.66;1" dur="3.6s" repeatCount="indefinite"/>
        </circle>
        <circle cx="140" cy="128" r="14" fill="#10B981">
          <animate attributeName="opacity" values="0.25;0.25;1;0.25" keyTimes="0;0.33;0.66;1" dur="3.6s" repeatCount="indefinite"/>
        </circle>
    </>
  ),
  // 73. credit-card (transaction, cardholder, authorize)
  'credit-card': (uid) => (
    <>
      <rect x="52" y="42" width="176" height="104" rx="14" fill="#1E3A8A" stroke="#3B82F6" strokeWidth="2.5"/>
        <rect x="52" y="64" width="176" height="18" fill="#0F172A"/>
        <rect x="72" y="96" width="32" height="24" rx="4" fill={`url(#${uid}-gAmber)`}/>
        <line x1="120" y1="108" x2="204" y2="108" stroke="#93C5FD" strokeWidth="4" strokeLinecap="round"/>
        <path d="M196 52 Q204 58 196 64" fill="none" stroke="#34D399" strokeWidth="3" strokeLinecap="round">
          <animate attributeName="opacity" values="0.2;1;0.2" dur="1.5s" repeatCount="indefinite"/>
        </path>
    </>
  ),
  // 74. currency-exchange (currency, exchange, rate)
  'currency-exchange': (uid) => (
    <>
      <circle cx="96" cy="90" r="36" fill="#EFF6FF" stroke="#2563EB" strokeWidth="3.5"/>
        <text x="96" y="102" textAnchor="middle" fontSize="34" fontWeight="800" fill="#1D4ED8">$</text>
        <circle cx="184" cy="90" r="36" fill="#ECFDF5" stroke="#10B981" strokeWidth="3.5"/>
        <text x="184" y="102" textAnchor="middle" fontSize="34" fontWeight="800" fill="#059669">€</text>
        <path d="M126 54 Q140 40 154 54" fill="none" stroke="#F59E0B" strokeWidth="4" strokeLinecap="round">
          <animate attributeName="opacity" values="0.3;1;0.3" dur="1.6s" repeatCount="indefinite"/>
        </path>
        <path d="M154 126 Q140 140 126 126" fill="none" stroke="#F59E0B" strokeWidth="4" strokeLinecap="round">
          <animate attributeName="opacity" values="1;0.3;1" dur="1.6s" repeatCount="indefinite"/>
        </path>
    </>
  ),
  // 75. pie-marketshare (proportion, market share, segment)
  'pie-marketshare': (uid) => (
    <>
      <circle cx="136" cy="94" r="52" fill="#BFDBFE"/>
        <path d="M136 94 L136 42 A52 52 0 0 0 84 94 Z" fill="#3B82F6"/>
        <g>
          <path d="M144 86 L144 34 A52 52 0 0 1 196 86 Z" fill={`url(#${uid}-gGreen)`}/>
          <animateTransform attributeName="transform" type="translate" values="0 0; 6 -6; 0 0" dur="2.6s" repeatCount="indefinite"/>
        </g>
    </>
  ),
  // 76. calculator-budget (estimate, calculate, accounting)
  'calculator-budget': (uid) => (
    <>
      <rect x="86" y="22" width="108" height="136" rx="14" fill="#1E293B"/>
        <rect x="100" y="36" width="80" height="28" rx="6" fill="#DBEAFE">
          <animate attributeName="fill" values="#DBEAFE;#BFDBFE;#DBEAFE" dur="2s" repeatCount="indefinite"/>
        </rect>
        <rect x="100" y="76" width="22" height="18" rx="4" fill="#475569"/>
        <rect x="129" y="76" width="22" height="18" rx="4" fill="#475569"/>
        <rect x="158" y="76" width="22" height="18" rx="4" fill="#F59E0B"/>
        <rect x="100" y="102" width="22" height="18" rx="4" fill="#475569"/>
        <rect x="129" y="102" width="22" height="18" rx="4" fill="#475569"/>
        <rect x="158" y="102" width="22" height="44" rx="4" fill="#10B981"/>
        <rect x="100" y="128" width="51" height="18" rx="4" fill="#475569"/>
    </>
  ),
  // 77. email-envelope (correspondence, attach, forward)
  'email-envelope': (uid) => (
    <>
      <g>
          <rect x="56" y="48" width="168" height="96" rx="12" fill="#FFFFFF" stroke="#2563EB" strokeWidth="3.5"/>
          <polyline points="60,52 140,104 220,52" fill="none" stroke="#2563EB" strokeWidth="3.5" strokeLinejoin="round"/>
          <circle cx="216" cy="48" r="14" fill="#EF4444">
            <animate attributeName="r" values="12;16;12" dur="1.8s" repeatCount="indefinite"/>
          </circle>
          <animateTransform attributeName="transform" type="translate" values="0 0; 0 -4; 0 0" dur="2.6s" repeatCount="indefinite"/>
        </g>
    </>
  ),
  // 78. folder-archive (file, directory, record)
  'folder-archive': (uid) => (
    <>
      <path d="M56 44 H114 L130 60 H224 V142 H56 Z" fill="#F59E0B" stroke="#B45309" strokeWidth="3" strokeLinejoin="round"/>
        <rect x="74" y="48" width="132" height="32" rx="4" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="2">
          <animate attributeName="y" values="54;40;54" dur="2.6s" repeatCount="indefinite"/>
        </rect>
        <path d="M56 66 H224 V142 H56 Z" fill="#FBBF24" stroke="#B45309" strokeWidth="3" strokeLinejoin="round"/>
    </>
  ),
  // 79. id-badge (badge, pass, identification)
  'id-badge': (uid) => (
    <>
      <line x1="140" y1="16" x2="140" y2="46" stroke="#475569" strokeWidth="4"/>
        <rect x="92" y="42" width="96" height="114" rx="12" fill="#FFFFFF" stroke="#2563EB" strokeWidth="3"/>
        <rect x="122" y="50" width="36" height="8" rx="4" fill="#CBD5E1"/>
        <circle cx="140" cy="84" r="15" fill="#93C5FD"/>
        <path d="M116 118 C116 102 164 102 164 118" fill="#3B82F6"/>
        <line x1="112" y1="136" x2="168" y2="136" stroke="#10B981" strokeWidth="5" strokeLinecap="round">
          <animate attributeName="opacity" values="0.4;1;0.4" dur="1.8s" repeatCount="indefinite"/>
        </line>
    </>
  ),
  // 80. phone-call (extension, voicemail, dial)
  'phone-call': (uid) => (
    <>
      <g>
          <rect x="104" y="28" width="72" height="124" rx="14" fill="#0F172A" stroke="#334155" strokeWidth="3"/>
          <rect x="114" y="42" width="52" height="86" rx="6" fill="#EFF6FF"/>
          <circle cx="140" cy="140" r="5" fill="#64748B"/>
          <circle cx="140" cy="84" r="16" fill="#10B981"/>
          <animateTransform attributeName="transform" type="rotate" values="-4 140 90; 4 140 90; -4 140 90" dur="1.2s" repeatCount="indefinite"/>
        </g>
    </>
  ),
  // 81. vote-ballot (elect, vote, ballot)
  'vote-ballot': (uid) => (
    <>
      <rect x="74" y="84" width="132" height="66" rx="10" fill="#2563EB" stroke="#1E3A8A" strokeWidth="3"/>
        <line x1="104" y1="96" x2="176" y2="96" stroke="#0F172A" strokeWidth="6" strokeLinecap="round"/>
        <g>
          <rect x="114" y="34" width="52" height="58" rx="4" fill="#FFFFFF" stroke="#334155" strokeWidth="2.5"/>
          <polyline points="128,62 137,71 152,54" fill="none" stroke="#10B981" strokeWidth="4" strokeLinecap="round"/>
          <animateTransform attributeName="transform" type="translate" values="0 -8; 0 12; 0 -8" dur="2.4s" repeatCount="indefinite"/>
        </g>
    </>
  ),
  // 82. ship-cargo (vessel, harbor, maritime)
  'ship-cargo': (uid) => (
    <>
      <g>
          <rect x="86" y="64" width="32" height="24" rx="2" fill="#EF4444"/>
          <rect x="122" y="64" width="32" height="24" rx="2" fill="#F59E0B"/>
          <rect x="158" y="64" width="28" height="24" rx="2" fill="#10B981"/>
          <polygon points="56,88 224,88 206,124 74,124" fill="#1E3A8A"/>
          <animateTransform attributeName="transform" type="translate" values="-4 0; 4 -3; -4 0" dur="3s" repeatCount="indefinite"/>
        </g>
        <path d="M36 132 Q64 122 92 132 T148 132 T204 132 T248 132" fill="none" stroke="#38BDF8" strokeWidth="5" strokeLinecap="round"/>
    </>
  ),
  // 83. train-commute (subway, rail, commute)
  'train-commute': (uid) => (
    <>
      <rect x="82" y="34" width="116" height="96" rx="18" fill="#EFF6FF" stroke="#2563EB" strokeWidth="3.5"/>
        <rect x="96" y="48" width="88" height="38" rx="8" fill="#1E3A8A"/>
        <circle cx="106" cy="108" r="8" fill="#FDE047">
          <animate attributeName="opacity" values="0.5;1;0.5" dur="1.4s" repeatCount="indefinite"/>
        </circle>
        <circle cx="174" cy="108" r="8" fill="#FDE047">
          <animate attributeName="opacity" values="0.5;1;0.5" dur="1.4s" repeatCount="indefinite"/>
        </circle>
        <line x1="94" y1="130" x2="78" y2="152" stroke="#475569" strokeWidth="5" strokeLinecap="round"/>
        <line x1="186" y1="130" x2="202" y2="152" stroke="#475569" strokeWidth="5" strokeLinecap="round"/>
    </>
  ),
  // 84. weather-forecast (weather, climate, forecast)
  'weather-forecast': (uid) => (
    <>
      <circle cx="172" cy="64" r="24" fill="#FBBF24">
          <animate attributeName="r" values="22;26;22" dur="2.6s" repeatCount="indefinite"/>
        </circle>
        <g>
          <path d="M74 126 H178 A22 22 0 0 0 180 82 A32 32 0 0 0 116 70 A26 26 0 0 0 74 126 Z" fill="#FFFFFF" stroke="#60A5FA" strokeWidth="3.5" strokeLinejoin="round"/>
          <animateTransform attributeName="transform" type="translate" values="-6 0; 6 0; -6 0" dur="3.6s" repeatCount="indefinite"/>
        </g>
    </>
  ),
  // 85. museum-culture (museum, artifact, sculpture)
  'museum-culture': (uid) => (
    <>
      <rect x="74" y="34" width="132" height="108" rx="8" fill="#FEF3C7" stroke="#B45309" strokeWidth="6"/>
        <rect x="88" y="48" width="104" height="80" rx="2" fill="#EFF6FF"/>
        <polygon points="94,122 128,76 156,110 172,92 188,122" fill="#3B82F6"/>
        <circle cx="168" cy="66" r="10" fill="#F59E0B">
          <animate attributeName="opacity" values="0.6;1;0.6" dur="2.2s" repeatCount="indefinite"/>
        </circle>
    </>
  ),
  // 86. wifi-signal (wireless, bandwidth, connectivity)
  'wifi-signal': (uid) => (
    <>
      <circle cx="140" cy="132" r="10" fill="#2563EB"/>
        <path d="M110 108 A42 42 0 0 1 170 108" fill="none" stroke="#3B82F6" strokeWidth="7" strokeLinecap="round">
          <animate attributeName="opacity" values="0.2;1;0.2" dur="1.8s" repeatCount="indefinite"/>
        </path>
        <path d="M88 86 A72 72 0 0 1 192 86" fill="none" stroke="#60A5FA" strokeWidth="7" strokeLinecap="round">
          <animate attributeName="opacity" values="0.2;1;0.2" dur="1.8s" begin="0.3s" repeatCount="indefinite"/>
        </path>
        <path d="M66 64 A102 102 0 0 1 214 64" fill="none" stroke="#93C5FD" strokeWidth="7" strokeLinecap="round">
          <animate attributeName="opacity" values="0.2;1;0.2" dur="1.8s" begin="0.6s" repeatCount="indefinite"/>
        </path>
    </>
  ),
  // 87. database-server (server, data, storage)
  'database-server': (uid) => (
    <>
      <rect x="76" y="30" width="128" height="32" rx="8" fill="#1E293B"/>
        <rect x="76" y="72" width="128" height="32" rx="8" fill="#1E293B"/>
        <rect x="76" y="114" width="128" height="32" rx="8" fill="#1E293B"/>
        <circle cx="100" cy="46" r="5" fill="#10B981"><animate attributeName="opacity" values="1;0.2;1" dur="1.2s" repeatCount="indefinite"/></circle>
        <circle cx="100" cy="88" r="5" fill="#38BDF8"><animate attributeName="opacity" values="0.2;1;0.2" dur="1.2s" repeatCount="indefinite"/></circle>
        <circle cx="100" cy="130" r="5" fill="#10B981"><animate attributeName="opacity" values="1;0.2;1" dur="1.6s" repeatCount="indefinite"/></circle>
        <line x1="120" y1="46" x2="184" y2="46" stroke="#475569" strokeWidth="4" strokeLinecap="round"/>
        <line x1="120" y1="88" x2="184" y2="88" stroke="#475569" strokeWidth="4" strokeLinecap="round"/>
        <line x1="120" y1="130" x2="184" y2="130" stroke="#475569" strokeWidth="4" strokeLinecap="round"/>
    </>
  ),
  // 88. ai-chip (automated, artificial, intelligent)
  'ai-chip': (uid) => (
    <>
      <rect x="96" y="46" width="88" height="88" rx="14" fill="#0F172A" stroke="#38BDF8" strokeWidth="3.5"/>
        <rect x="116" y="66" width="48" height="48" rx="8" fill="#2563EB">
          <animate attributeName="opacity" values="0.65;1;0.65" dur="1.8s" repeatCount="indefinite"/>
        </rect>
        <line x1="118" y1="26" x2="118" y2="46" stroke="#38BDF8" strokeWidth="4" strokeLinecap="round"/>
        <line x1="162" y1="26" x2="162" y2="46" stroke="#38BDF8" strokeWidth="4" strokeLinecap="round"/>
        <line x1="118" y1="134" x2="118" y2="154" stroke="#38BDF8" strokeWidth="4" strokeLinecap="round"/>
        <line x1="162" y1="134" x2="162" y2="154" stroke="#38BDF8" strokeWidth="4" strokeLinecap="round"/>
        <line x1="76" y1="68" x2="96" y2="68" stroke="#38BDF8" strokeWidth="4" strokeLinecap="round"/>
        <line x1="76" y1="112" x2="96" y2="112" stroke="#38BDF8" strokeWidth="4" strokeLinecap="round"/>
        <line x1="184" y1="68" x2="204" y2="68" stroke="#38BDF8" strokeWidth="4" strokeLinecap="round"/>
        <line x1="184" y1="112" x2="204" y2="112" stroke="#38BDF8" strokeWidth="4" strokeLinecap="round"/>
    </>
  ),
  // 89. certificate-diploma (certificate, diploma, accredit)
  'certificate-diploma': (uid) => (
    <>
      <rect x="54" y="34" width="172" height="108" rx="10" fill="#FFFBEB" stroke="#D97706" strokeWidth="3.5"/>
        <line x1="78" y1="64" x2="156" y2="64" stroke="#92400E" strokeWidth="5" strokeLinecap="round"/>
        <line x1="78" y1="86" x2="144" y2="86" stroke="#CBD5E1" strokeWidth="4" strokeLinecap="round"/>
        <line x1="78" y1="106" x2="132" y2="106" stroke="#CBD5E1" strokeWidth="4" strokeLinecap="round"/>
        <polygon points="178,104 170,148 184,138 198,148 190,104" fill="#EF4444"/>
        <circle cx="184" cy="94" r="18" fill={`url(#${uid}-gAmber)`} stroke="#B45309" strokeWidth="2.5">
          <animate attributeName="r" values="17;19;17" dur="2.2s" repeatCount="indefinite"/>
        </circle>
    </>
  ),
  // 90. feedback-survey (survey, questionnaire, rating)
  'feedback-survey': (uid) => (
    <>
      <rect x="64" y="26" width="152" height="128" rx="12" fill="#FFFFFF" stroke="#334155" strokeWidth="2.5"/>
        <rect x="84" y="50" width="112" height="14" rx="7" fill="#E2E8F0"/>
        <rect x="84" y="50" width="92" height="14" rx="7" fill="#10B981">
          <animate attributeName="width" values="40;96;96" dur="2.4s" repeatCount="indefinite"/>
        </rect>
        <rect x="84" y="82" width="112" height="14" rx="7" fill="#E2E8F0"/>
        <rect x="84" y="82" width="76" height="14" rx="7" fill="#3B82F6"/>
        <rect x="84" y="114" width="112" height="14" rx="7" fill="#E2E8F0"/>
        <rect x="84" y="114" width="54" height="14" rx="7" fill="#F59E0B"/>
    </>
  ),
  // 91. hourglass-wait (temporary, interim, pending)
  'hourglass-wait': (uid) => (
    <>
      <line x1="94" y1="28" x2="186" y2="28" stroke="#1E293B" strokeWidth="5" strokeLinecap="round"/>
        <line x1="94" y1="152" x2="186" y2="152" stroke="#1E293B" strokeWidth="5" strokeLinecap="round"/>
        <path d="M104 32 H176 L146 90 L176 148 H104 L134 90 Z" fill="#FFFBEB" stroke="#D97706" strokeWidth="3" strokeLinejoin="round"/>
        <polygon points="116,144 164,144 140,112" fill="#F59E0B"/>
        <circle cx="140" cy="96" r="3" fill="#D97706">
          <animate attributeName="cy" values="92;120;92" dur="1.4s" repeatCount="indefinite"/>
        </circle>
    </>
  ),
  // 92. stopwatch-speed (expedite, rapid, swift)
  'stopwatch-speed': (uid) => (
    <>
      <rect x="128" y="18" width="24" height="10" rx="3" fill="#1E293B"/>
        <circle cx="140" cy="94" r="52" fill="#EFF6FF" stroke="#2563EB" strokeWidth="4.5"/>
        <line x1="140" y1="94" x2="140" y2="54" stroke="#EF4444" strokeWidth="4.5" strokeLinecap="round">
          <animateTransform attributeName="transform" type="rotate" from="0 140 94" to="360 140 94" dur="2.4s" repeatCount="indefinite"/>
        </line>
        <circle cx="140" cy="94" r="6" fill="#1E293B"/>
    </>
  ),
  // 93. trash-cancel (discard, eliminate, obsolete)
  'trash-cancel': (uid) => (
    <>
      <g>
          <rect x="92" y="40" width="96" height="12" rx="4" fill="#EF4444"/>
          <rect x="124" y="28" width="32" height="12" rx="4" fill="#DC2626"/>
          <animateTransform attributeName="transform" type="rotate" values="0 92 46; -16 92 46; 0 92 46" dur="2.4s" repeatCount="indefinite"/>
        </g>
        <polygon points="98,58 182,58 172,148 108,148" fill="#F1F5F9" stroke="#64748B" strokeWidth="3" strokeLinejoin="round"/>
        <line x1="124" y1="74" x2="126" y2="132" stroke="#94A3B8" strokeWidth="4" strokeLinecap="round"/>
        <line x1="156" y1="74" x2="154" y2="132" stroke="#94A3B8" strokeWidth="4" strokeLinecap="round"/>
    </>
  ),
  // 94. umbrella-risk (precaution, contingency, prevent)
  'umbrella-risk': (uid) => (
    <>
      <path d="M64 96 A76 62 0 0 1 216 96 Z" fill="#2563EB" stroke="#1E3A8A" strokeWidth="3"/>
        <path d="M140 96 V136 A12 12 0 0 1 116 136" fill="none" stroke="#1E293B" strokeWidth="4.5" strokeLinecap="round"/>
        <line x1="92" y1="24" x2="86" y2="38" stroke="#38BDF8" strokeWidth="3" strokeLinecap="round">
          <animate attributeName="y1" values="18;32;18" dur="1.2s" repeatCount="indefinite"/>
        </line>
        <line x1="188" y1="24" x2="182" y2="38" stroke="#38BDF8" strokeWidth="3" strokeLinecap="round">
          <animate attributeName="y1" values="28;16;28" dur="1.2s" repeatCount="indefinite"/>
        </line>
    </>
  ),
  // 95. crown-leader (dominant, leading, monopoly)
  'crown-leader': (uid) => (
    <>
      <g>
          <polygon points="68,128 58,64 106,94 140,46 174,94 222,64 212,128" fill={`url(#${uid}-gAmber)`} stroke="#B45309" strokeWidth="3.5" strokeLinejoin="round"/>
          <circle cx="140" cy="40" r="6" fill="#EF4444"/>
          <circle cx="58" cy="58" r="5" fill="#3B82F6"/>
          <circle cx="222" cy="58" r="5" fill="#10B981"/>
          <animateTransform attributeName="transform" type="translate" values="0 0; 0 -4; 0 0" dur="2.4s" repeatCount="indefinite"/>
        </g>
    </>
  ),
  // 96. stairs-career (promotion, advancement, career)
  'stairs-career': (uid) => (
    <>
      <path d="M52 146 H94 V116 H136 V86 H178 V56 H224" fill="none" stroke="#2563EB" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round"/>
        <circle cx="198" cy="40" r="10" fill="#10B981">
          <animate attributeName="cy" values="44;34;44" dur="1.8s" repeatCount="indefinite"/>
        </circle>
    </>
  ),
  // 97. briefcase-retire (retire, resign, pension)
  'briefcase-retire': (uid) => (
    <>
      <rect x="74" y="64" width="132" height="82" rx="12" fill="#92400E" stroke="#78350F" strokeWidth="3"/>
        <path d="M112 64 V48 A10 10 0 0 1 122 38 H158 A10 10 0 0 1 168 48 V64" fill="none" stroke="#78350F" strokeWidth="5"/>
        <rect x="128" y="96" width="24" height="16" rx="4" fill="#FBBF24">
          <animate attributeName="opacity" values="0.6;1;0.6" dur="2s" repeatCount="indefinite"/>
        </rect>
    </>
  ),
  // 98. scale-warehouse (weight, measure, dimension)
  'scale-warehouse': (uid) => (
    <>
      <rect x="64" y="114" width="152" height="32" rx="8" fill="#334155"/>
        <rect x="96" y="54" width="88" height="58" rx="8" fill="#F59E0B" stroke="#B45309" strokeWidth="3">
          <animate attributeName="y" values="48;56;48" dur="2.4s" repeatCount="indefinite"/>
        </rect>
        <circle cx="140" cy="130" r="9" fill="#38BDF8"/>
    </>
  ),
  // 99. barcode-scan (barcode, serial, label)
  'barcode-scan': (uid) => (
    <>
      <rect x="58" y="42" width="164" height="96" rx="10" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="2.5"/>
        <rect x="78" y="58" width="8" height="64" fill="#1E293B"/>
        <rect x="92" y="58" width="4" height="64" fill="#1E293B"/>
        <rect x="102" y="58" width="12" height="64" fill="#1E293B"/>
        <rect x="120" y="58" width="5" height="64" fill="#1E293B"/>
        <rect x="132" y="58" width="10" height="64" fill="#1E293B"/>
        <rect x="150" y="58" width="4" height="64" fill="#1E293B"/>
        <rect x="162" y="58" width="12" height="64" fill="#1E293B"/>
        <rect x="182" y="58" width="6" height="64" fill="#1E293B"/>
        <line x1="66" y1="90" x2="214" y2="90" stroke="#EF4444" strokeWidth="3.5">
          <animate attributeName="y1" values="56;124;56" dur="2s" repeatCount="indefinite"/>
          <animate attributeName="y2" values="56;124;56" dur="2s" repeatCount="indefinite"/>
        </line>
    </>
  ),
  // 100. recycle-green (recycle, reusable, waste)
  'recycle-green': (uid) => (
    <>
      <g>
          <polygon points="140,38 192,126 88,126" fill="none" stroke="#10B981" strokeWidth="8" strokeLinejoin="round" strokeDasharray="60 18"/>
          <animateTransform attributeName="transform" type="rotate" from="0 140 94" to="360 140 94" dur="9s" repeatCount="indefinite"/>
        </g>
        <circle cx="140" cy="94" r="14" fill="#ECFDF5" stroke="#059669" strokeWidth="3"/>
    </>
  ),
  // 101. calendar-event (anniversary, celebrate, commemorate)
  'calendar-event': (uid) => (
    <>
      <circle cx="140" cy="90" r="10" fill="#F59E0B"/>
        <g strokeWidth="4.5" strokeLinecap="round">
          <line x1="140" y1="68" x2="140" y2="34" stroke="#EF4444"/>
          <line x1="140" y1="112" x2="140" y2="146" stroke="#3B82F6"/>
          <line x1="118" y1="90" x2="84" y2="90" stroke="#10B981"/>
          <line x1="162" y1="90" x2="196" y2="90" stroke="#8B5CF6"/>
          <line x1="124" y1="74" x2="100" y2="50" stroke="#F59E0B"/>
          <line x1="156" y1="106" x2="180" y2="130" stroke="#F59E0B"/>
          <line x1="156" y1="74" x2="180" y2="50" stroke="#EC4899"/>
          <line x1="124" y1="106" x2="100" y2="130" stroke="#EC4899"/>
          <animateTransform attributeName="transform" type="scale" values="0.85;1.08;0.85" dur="2s" repeatCount="indefinite" additive="sum"/>
        </g>
    </>
  ),
  // 102. ticket-pass (ticket, voucher, admission)
  'ticket-pass': (uid) => (
    <>
      <path d="M54 54 H226 V78 A12 12 0 0 0 226 102 V126 H54 V102 A12 12 0 0 0 54 78 Z" fill="#EFF6FF" stroke="#2563EB" strokeWidth="3.5" strokeLinejoin="round"/>
        <line x1="168" y1="56" x2="168" y2="124" stroke="#93C5FD" strokeWidth="3" strokeDasharray="6 5"/>
        <line x1="78" y1="80" x2="146" y2="80" stroke="#1E3A8A" strokeWidth="5" strokeLinecap="round"/>
        <line x1="78" y1="100" x2="128" y2="100" stroke="#60A5FA" strokeWidth="4" strokeLinecap="round"/>
        <circle cx="196" cy="90" r="10" fill="#10B981">
          <animate attributeName="r" values="8;11;8" dur="2s" repeatCount="indefinite"/>
        </circle>
    </>
  ),
  // 103. link-chain (supply chain, affiliate, connect)
  'link-chain': (uid) => (
    <>
      <rect x="44" y="72" width="66" height="36" rx="18" fill="none" stroke="#2563EB" strokeWidth="8"/>
        <rect x="107" y="72" width="66" height="36" rx="18" fill="none" stroke="#10B981" strokeWidth="8">
          <animate attributeName="stroke" values="#10B981;#38BDF8;#10B981" dur="2.2s" repeatCount="indefinite"/>
        </rect>
        <rect x="170" y="72" width="66" height="36" rx="18" fill="none" stroke="#2563EB" strokeWidth="8"/>
    </>
  ),
  // 104. flag-milestone (milestone, landmark, accomplish)
  'flag-milestone': (uid) => (
    <>
      <polygon points="48,148 124,62 200,148" fill="#CBD5E1"/>
        <polygon points="104,148 164,78 232,148" fill="#94A3B8"/>
        <line x1="124" y1="64" x2="124" y2="24" stroke="#1E293B" strokeWidth="4" strokeLinecap="round"/>
        <path d="M124 26 L166 36 L124 48 Z" fill="#EF4444">
          <animate attributeName="d" values="M124 26 L166 36 L124 48 Z; M124 26 L162 40 L124 48 Z; M124 26 L166 36 L124 48 Z" dur="1.8s" repeatCount="indefinite"/>
        </path>
    </>
  ),
};

export const VocabVisual: React.FC<VocabVisualProps> = ({
  archetype,
  word,
  meaning,
  theme = 'light',
  animated = true,
  speakOnClick = true,
  showCaption = true,
  className = '',
  size = 280,
}) => {
  const rawId = useId();
  const uid = rawId.replace(/:/g, '');
  const [isSpeaking, setIsSpeaking] = useState(false);

  const meta = VISUAL_ARCHETYPES_META[archetype] ?? VISUAL_ARCHETYPES_META['document-sign'];
  const renderGraphic = SVG_RENDERERS[archetype] ?? SVG_RENDERERS['document-sign'];
  const isDark = theme === 'dark';

  const ariaLabel = word
    ? `Minh họa trực quan cho từ ${word}${meaning ? `: ${meaning}` : ''} (${meta.labelVi})`
    : `Minh họa ${meta.labelVi}: ${meta.description}`;

  const handleSpeak = () => {
    if (!speakOnClick || !word || typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    try {
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(word);
      utter.lang = 'en-US';
      utter.rate = 0.92;
      utter.onstart = () => setIsSpeaking(true);
      utter.onend = () => setIsSpeaking(false);
      utter.onerror = () => setIsSpeaking(false);
      window.speechSynthesis.speak(utter);
    } catch {
      setIsSpeaking(false);
    }
  };

  return (
    <figure className={`inline-flex flex-col items-center ${className}`}>
      <div
        role={speakOnClick && word ? 'button' : undefined}
        tabIndex={speakOnClick && word ? 0 : undefined}
        onClick={handleSpeak}
        onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && handleSpeak()}
        title={speakOnClick && word ? `Bấm để nghe phát âm "${word}"` : meta.description}
        className={`relative w-full max-w-[300px] ${speakOnClick && word ? 'cursor-pointer' : ''}`}
      >
        <svg
          viewBox="0 0 280 180"
          width={size}
          style={{ height: "auto", maxWidth: "100%" }}
          role="img"
          aria-label={ariaLabel}
          className={`w-full rounded-2xl p-2 transition-all duration-300 hover:scale-[1.02] ${
            isDark
              ? 'bg-slate-900 ring-1 ring-slate-700/80'
              : 'bg-slate-50/90 ring-1 ring-slate-200/80'
          } ${isSpeaking ? 'ring-2 ring-blue-500' : ''} ${
            animated ? '' : '[&_animate]:hidden [&_animateTransform]:hidden'
          }`}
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

          <circle cx="24" cy="24" r="2" fill={isDark ? '#334155' : '#CBD5E1'} />
          <circle cx="256" cy="24" r="2" fill={isDark ? '#334155' : '#CBD5E1'} />
          <circle cx="24" cy="156" r="2" fill={isDark ? '#334155' : '#CBD5E1'} />
          <circle cx="256" cy="156" r="2" fill={isDark ? '#334155' : '#CBD5E1'} />

          {renderGraphic(uid)}
        </svg>

        {speakOnClick && word && (
          <span
            className={`pointer-events-none absolute right-2.5 top-2.5 rounded-full px-2 py-0.5 text-[10px] font-semibold ${
              isSpeaking
                ? 'bg-blue-600 text-white'
                : isDark
                  ? 'bg-slate-800/90 text-slate-300'
                  : 'bg-white/90 text-slate-600 shadow-sm'
            }`}
          >
            {isSpeaking ? 'Đang đọc...' : 'Nghe'}
          </span>
        )}
      </div>

      {showCaption && (
        <figcaption
          className={`mt-2 text-center text-xs ${
            isDark ? 'text-slate-400' : 'text-slate-500'
          }`}
        >
          <span className={`font-semibold ${isDark ? 'text-slate-200' : 'text-slate-700'}`}>
            {meta.labelVi}
          </span>
          {' · '}
          <span>{meta.group}</span>
        </figcaption>
      )}
    </figure>
  );
};

export default VocabVisual;
