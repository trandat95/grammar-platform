import Link from "next/link";
import PublicSeoLayout from "../components/layout/PublicSeoLayout";
import SeoHead from "../components/seo/SeoHead";
import { buildBreadcrumbJsonLd, buildFaqJsonLd } from "../lib/seo/constants";

const PLANS = [
  {
    code: "VIP_MONTHLY",
    name: "VIP Tháng Linh Hoạt",
    price: "99.000đ",
    compareAt: "129.000đ",
    period: "/ tháng",
    badge: "Linh hoạt theo tháng",
    recommended: false,
  },
  {
    code: "VIP_QUARTERLY",
    name: "VIP 3 Tháng Bứt Phá",
    price: "249.000đ",
    compareAt: "297.000đ",
    period: "/ 3 tháng",
    badge: "Tiết kiệm 16%",
    recommended: false,
  },
  {
    code: "VIP_YEARLY",
    name: "VIP Năm Chuyên Sâu",
    price: "699.000đ",
    compareAt: "1.188.000đ",
    period: "/ 12 tháng",
    badge: "Tiết kiệm 41% · Phổ biến nhất",
    recommended: true,
  },
  {
    code: "VIP_LIFETIME",
    name: "VIP Trọn Đời Toàn Diện",
    price: "1.990.000đ",
    compareAt: "2.990.000đ",
    period: "/ trọn đời",
    badge: "Sở hữu vĩnh viễn",
    recommended: false,
  },
];

const FAQS = [
  {
    question: "Học miễn phí trên GrammarPro được dùng những tính năng nào?",
    answer:
      "Bản Miễn phí cho phép học trọn vẹn 12 chuyên đề ngữ pháp cơ bản, làm bài chẩn đoán trình độ, luyện thẻ từ vựng FSRS-4.5, xem giải thích cơ bản và lưu tiến độ đa thiết bị.",
  },
  {
    question: "Thanh toán gói VIP bằng cách nào và mất bao lâu để kích hoạt?",
    answer:
      "Bạn thanh toán bằng chuyển khoản ngân hàng quét mã VietQR tự động ngay trong ứng dụng. Hệ thống tự động đối soát và kích hoạt quyền lợi VIP chỉ sau vài giây.",
  },
  {
    question: "Gói VIP có tự động gia hạn hay trừ tiền thẻ không?",
    answer:
      "Không. GrammarPro sử dụng hình thức chuyển khoản VietQR một lần theo chu kỳ bạn chọn và hoàn toàn không tự động gia hạn hay lưu thông tin thẻ ngân hàng.",
  },
];

export default function BangGiaPage() {
  const breadcrumbs = [{ name: "Bảng giá", path: "/bang-gia" }];
  const jsonLd = [buildBreadcrumbJsonLd(breadcrumbs), buildFaqJsonLd(FAQS)].filter(Boolean);

  return (
    <PublicSeoLayout breadcrumbs={breadcrumbs}>
      <SeoHead
        title="Bảng giá & Gói VIP — Học Ngữ pháp & Luyện thi TOEIC | GrammarPro"
        description="Học miễn phí 12 chuyên đề Ngữ pháp Tiếng Anh và nâng cấp gói VIP linh hoạt từ 99.000đ/tháng. Thanh toán VietQR tự kích hoạt trong vài giây, không tự gia hạn."
        path="/bang-gia"
        jsonLd={jsonLd}
      />

      <div style={{ display: "flex", flexDirection: "column", gap: "2rem" }}>
        <header style={{ textAlign: "center", maxWidth: "760px", margin: "0 auto" }}>
          <span style={badgeStyle}>200 PHÚT ĐẦU DÙNG ĐỦ VIP · KHÔNG CẦN TRẢ TRƯỚC</span>
          <h1 style={h1Style}>200 phút đầu dùng đủ tính năng VIP — Nâng cấp khi cần</h1>
          <p style={leadStyle}>
            Mọi học viên đều có <strong>200 phút học chủ động đầu tiên</strong> dùng đủ tính năng VIP (tối đa 60 phút/ngày; chưa đăng nhập dùng thử 45 phút). <strong>Ôn từ sắp quên FSRS-4.5, đọc 53 bài ngữ pháp & tra từ không bị trừ phút.</strong> Mua gói sớm được <strong>bảo lưu toàn bộ phút dư</strong>, thanh toán VietQR tự kích hoạt, không tự gia hạn.
          </p>
        </header>

        <section
          aria-label="Danh sách gói VIP"
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
            gap: "1rem",
          }}
        >
          {PLANS.map((plan) => (
            <div
              key={plan.code}
              style={{
                backgroundColor: "var(--ds-card)",
                border: plan.recommended
                  ? "2px solid var(--ds-accent)"
                  : "1px solid var(--ds-card-border)",
                borderRadius: "var(--ds-radius-xl, 16px)",
                padding: "1.5rem 1.25rem",
                display: "flex",
                flexDirection: "column",
                justifyContent: "space-between",
                gap: "1rem",
                boxShadow: plan.recommended ? "var(--ds-shadow-md)" : "var(--ds-shadow-sm)",
              }}
            >
              <div>
                <span style={badgeStyle}>{plan.badge}</span>
                <h2 style={{ margin: "0.25rem 0 0.75rem", fontSize: "1.1rem", fontWeight: 800, color: "var(--ds-text-heading)" }}>
                  {plan.name}
                </h2>
                <div style={{ fontSize: "0.85rem", textDecoration: "line-through", color: "var(--ds-text-secondary)" }}>
                  {plan.compareAt}
                </div>
                <div style={{ display: "flex", alignItems: "baseline", gap: "0.3rem", marginTop: "0.15rem" }}>
                  <span style={{ fontSize: "1.65rem", fontWeight: 800, color: "var(--ds-accent)" }}>{plan.price}</span>
                  <span style={{ fontSize: "0.85rem", color: "var(--ds-text-secondary)" }}>{plan.period}</span>
                </div>
              </div>

              <Link
                href="/?view=vip"
                className="ds-focusable"
                style={plan.recommended ? primaryCtaStyle : secondaryCtaStyle}
              >
                Chọn gói trong ứng dụng
              </Link>
            </div>
          ))}
        </section>

        <section style={cardStyle}>
          <h2 style={h2Style}>So sánh 200 phút đầu, Miễn phí và Gói VIP</h2>
          <div style={{ overflowX: "auto" }}>
            <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "0.9rem" }}>
              <thead>
                <tr style={{ borderBottom: "1px solid var(--ds-border)", textAlign: "left" }}>
                  <th style={thStyle}>Tính năng</th>
                  <th style={thStyle}>200 phút đầu (0đ)</th>
                  <th style={thStyle}>Miễn phí sau đó</th>
                  <th style={thStyle}>Gói VIP</th>
                </tr>
              </thead>
              <tbody>
                {[
                  ["Thời gian học chủ động mỗi ngày", "Tối đa 60 phút", "Tối đa 20 phút", "Không giới hạn"],
                  ["53 Bài Ngữ pháp, Sơ đồ & Ôn tập FSRS-4.5", "Không trừ phút", "Không trừ phút", "Không giới hạn"],
                  ["Lời giải chi tiết 3 cấp độ & Sentence X-Ray", "Đầy đủ", "Cơ bản & Sơ cấp", "Đầy đủ"],
                  ["Error DNA & Ma trận 4 góc phần tư", "Đầy đủ", "Xem tổng quan", "Đầy đủ + Câu sinh đôi"],
                  ["20 Đề Mô phỏng TOEIC & Dictation", "Mở khóa trải nghiệm", "Chế độ cơ bản", "Toàn bộ 20 đề"],
                  ["AI Study Coach", "15 lượt trải nghiệm", "Giới hạn cơ bản", "Không giới hạn"],
                  ["Xuất báo cáo PDF & Email tuần", "—", "—", "Đầy đủ"],
                ].map(([feature, trialVal, freeVal, vipVal]) => (
                  <tr key={feature} style={{ borderBottom: "1px solid var(--ds-border)" }}>
                    <td style={tdStyle}>{feature}</td>
                    <td style={{ ...tdStyle, fontWeight: 600, color: "var(--ds-text-heading)" }}>{trialVal}</td>
                    <td style={{ ...tdStyle, color: "var(--ds-text-secondary)" }}>{freeVal}</td>
                    <td style={{ ...tdStyle, fontWeight: 700, color: "var(--ds-accent)" }}>{vipVal}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p style={{ margin: "1rem 0 0", fontSize: "0.82rem", color: "var(--ds-text-secondary)", lineHeight: 1.6 }}>
            * Chỉ tính phút khi bạn đang làm bài tập, luyện đề hoặc dùng X-Ray nâng cao. Ôn tập FSRS-4.5, đọc lý thuyết và tra từ điển không trừ phút. Mua gói VIP khi chưa dùng hết 200 phút sẽ giữ nguyên số phút còn lại.
          </p>
        </section>

        <section style={cardStyle}>
          <h2 style={h2Style}>Câu hỏi thường gặp</h2>
          <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
            {FAQS.map((faq) => (
              <div key={faq.question}>
                <h3 style={{ margin: "0 0 0.35rem", fontSize: "1rem", fontWeight: 700, color: "var(--ds-text-heading)" }}>
                  {faq.question}
                </h3>
                <p style={{ margin: 0, fontSize: "0.9rem", lineHeight: 1.65, color: "var(--ds-text-secondary)" }}>
                  {faq.answer}
                </p>
              </div>
            ))}
          </div>
        </section>
      </div>
    </PublicSeoLayout>
  );
}

const cardStyle = {
  backgroundColor: "var(--ds-card)",
  border: "1px solid var(--ds-card-border)",
  borderRadius: "var(--ds-radius-xl, 16px)",
  padding: "1.75rem",
  boxShadow: "var(--ds-shadow-sm)",
};

const badgeStyle = {
  display: "inline-block",
  padding: "0.25rem 0.65rem",
  borderRadius: "9999px",
  backgroundColor: "var(--ds-accent-bg)",
  border: "1px solid var(--ds-accent-border)",
  color: "var(--ds-accent)",
  fontSize: "0.75rem",
  fontWeight: 700,
  marginBottom: "0.5rem",
};

const h1Style = {
  margin: "0 0 0.75rem",
  fontSize: "clamp(1.6rem, 3vw, 2.15rem)",
  fontWeight: 800,
  color: "var(--ds-text-heading)",
  lineHeight: 1.25,
};

const h2Style = {
  margin: "0 0 1rem",
  fontSize: "1.25rem",
  fontWeight: 800,
  color: "var(--ds-text-heading)",
};

const leadStyle = {
  margin: 0,
  fontSize: "1rem",
  lineHeight: 1.65,
  color: "var(--ds-text-secondary)",
};

const thStyle = { padding: "0.75rem 0.75rem", fontWeight: 700, color: "var(--ds-text-heading)" };
const tdStyle = { padding: "0.75rem 0.75rem", lineHeight: 1.5 };

const primaryCtaStyle = {
  display: "inline-flex",
  alignItems: "center",
  justifyContent: "center",
  minHeight: "44px",
  padding: "0.6rem 1rem",
  borderRadius: "var(--ds-radius-lg, 12px)",
  backgroundColor: "var(--ds-btn-primary)",
  color: "var(--ds-text-on-accent)",
  fontWeight: 700,
  fontSize: "0.875rem",
  textDecoration: "none",
};

const secondaryCtaStyle = {
  display: "inline-flex",
  alignItems: "center",
  justifyContent: "center",
  minHeight: "44px",
  padding: "0.6rem 1rem",
  borderRadius: "var(--ds-radius-lg, 12px)",
  backgroundColor: "var(--ds-bg-elevated)",
  border: "1px solid var(--ds-border)",
  color: "var(--ds-text)",
  fontWeight: 600,
  fontSize: "0.875rem",
  textDecoration: "none",
};
