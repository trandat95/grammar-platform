import { useEffect, useState } from "react";
import Link from "next/link";
import PublicSeoLayout from "../components/layout/PublicSeoLayout";
import SeoHead from "../components/seo/SeoHead";
import { buildBreadcrumbJsonLd, buildFaqJsonLd } from "../lib/seo/constants";

const FALLBACK_PLANS = [
  {
    code: "VIP_MONTHLY",
    name_vi: "VIP Tháng Linh Hoạt",
    billing_cycle: "monthly",
    price_vnd: 29000,
    compare_at_vnd: 39000,
    badge_text: "Linh hoạt theo tháng",
    is_recommended: false,
  },
  {
    code: "VIP_QUARTERLY",
    name_vi: "VIP 3 Tháng Bứt Phá",
    billing_cycle: "quarterly",
    price_vnd: 49000,
    compare_at_vnd: 87000,
    badge_text: "Tiết kiệm 44%",
    is_recommended: false,
  },
  {
    code: "VIP_YEARLY",
    name_vi: "VIP Năm Chuyên Sâu",
    billing_cycle: "yearly",
    price_vnd: 79000,
    compare_at_vnd: 348000,
    badge_text: "Phổ biến nhất",
    is_recommended: true,
  },
  {
    code: "VIP_LIFETIME",
    name_vi: "VIP Trọn Đời Toàn Diện",
    billing_cycle: "lifetime",
    price_vnd: 109000,
    compare_at_vnd: 499000,
    badge_text: "Sở hữu vĩnh viễn",
    is_recommended: false,
  },
];

function formatVnd(amount) {
  return `${Number(amount || 0).toLocaleString("vi-VN")}đ`;
}

function getPeriodLabel(cycle) {
  if (cycle === "monthly") return "/ tháng";
  if (cycle === "quarterly") return "/ 3 tháng";
  if (cycle === "yearly") return "/ 12 tháng";
  if (cycle === "lifetime") return "/ trọn đời";
  return "";
}

function normalizePlans(rawPlans) {
  const list = Array.isArray(rawPlans) && rawPlans.length > 0 ? rawPlans : FALLBACK_PLANS;
  return list.map((p) => {
    const priceVnd = Number(p.price_vnd || 0);
    const compareAtVnd = Number(p.compare_at_vnd || 0);
    const discountPct = compareAtVnd > priceVnd ? Math.round(((compareAtVnd - priceVnd) / compareAtVnd) * 100) : 0;
    const isYearly = p.billing_cycle === "yearly" || p.code === "VIP_YEARLY";
    const badge =
      p.badge_text ||
      (isYearly
        ? discountPct > 0
          ? `Tiết kiệm ${discountPct}% · Phổ biến nhất`
          : "Phổ biến nhất"
        : discountPct > 0
        ? `Tiết kiệm ${discountPct}%`
        : p.billing_cycle === "lifetime"
        ? "Sở hữu vĩnh viễn"
        : "Linh hoạt");

    return {
      code: p.code,
      name: p.name_vi || p.code,
      price: formatVnd(priceVnd),
      priceVnd,
      compareAt: compareAtVnd > priceVnd ? formatVnd(compareAtVnd) : null,
      period: getPeriodLabel(p.billing_cycle),
      badge,
      recommended: Boolean(p.is_recommended || isYearly),
    };
  });
}

const FAQS = [
  {
    question: "200 phút đầu dùng thử VIP miễn phí hoạt động như thế nào?",
    answer:
      "Ngay sau khi tạo tài khoản miễn phí (bằng Google 1 chạm hoặc Email), bạn tự động được nâng lên trải nghiệm đầy đủ tính năng VIP trong 200 phút học chủ động đầu tiên (tối đa 60 phút/ngày; khách chưa đăng nhập được dùng thử 45 phút). Hết 200 phút, tài khoản tự chuyển về gói Miễn phí mà không trừ bất kỳ khoản phí nào.",
  },
  {
    question: "Sau khi hết 200 phút trải nghiệm, gói Miễn phí được học những gì?",
    answer:
      "Tài khoản Miễn phí vẫn học trọn vẹn 53 bài lý thuyết ngữ pháp, tra từ điển 1 chạm, ôn từ vựng FSRS-4.5 (không trừ phút), làm bài Test chẩn đoán 30 câu, làm 4 câu đầu mỗi bài tập, 2 lượt Quiz/ngày và 2 đề thi TOEIC miễn phí.",
  },
  {
    question: "Thanh toán gói VIP bằng cách nào và mất bao lâu để kích hoạt?",
    answer:
      "Bạn thanh toán bằng chuyển khoản ngân hàng quét mã VietQR ngay trong ứng dụng. Hệ thống tự động đối soát và kích hoạt quyền lợi VIP chỉ sau vài giây. Nếu cần hỗ trợ, liên hệ support@grammarpro.io.vn.",
  },
  {
    question: "Gói VIP có tự động gia hạn hay trừ tiền thẻ không?",
    answer:
      "Không. GrammarPro sử dụng hình thức chuyển khoản VietQR một lần theo chu kỳ bạn chọn và hoàn toàn không tự động gia hạn hay lưu thông tin thẻ ngân hàng.",
  },
];

export default function BangGiaPage({ initialPlans = FALLBACK_PLANS }) {
  const [plans, setPlans] = useState(() => normalizePlans(initialPlans));

  useEffect(() => {
    let active = true;
    fetch("/api/monetization/overview")
      .then((res) => (res.ok ? res.json() : null))
      .then((json) => {
        if (active && json?.success && Array.isArray(json.plans) && json.plans.length > 0) {
          setPlans(normalizePlans(json.plans));
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const lowestPlan = plans.reduce(
    (min, p) => (p.priceVnd > 0 && (!min || p.priceVnd < min.priceVnd) ? p : min),
    null
  );
  const lowestPriceText = lowestPlan ? lowestPlan.price : "29.000đ";

  const breadcrumbs = [{ name: "Bảng giá", path: "/bang-gia" }];
  const jsonLd = [buildBreadcrumbJsonLd(breadcrumbs), buildFaqJsonLd(FAQS)].filter(Boolean);

  return (
    <PublicSeoLayout breadcrumbs={breadcrumbs}>
      <SeoHead
        title="Bảng giá & Gói VIP (200 phút đầu 0đ) | GrammarPro"
        description={`200 phút học chủ động đầu tiên sau khi tạo tài khoản được dùng đủ VIP miễn phí. Gói VIP từ ${lowestPriceText}, thanh toán VietQR tự kích hoạt, không tự gia hạn.`}
        path="/bang-gia"
        jsonLd={jsonLd}
      />

      <div style={{ display: "flex", flexDirection: "column", gap: "2rem" }}>
        <header style={{ textAlign: "center", maxWidth: "760px", margin: "0 auto" }}>
          <span style={badgeStyle}>200 PHÚT ĐẦU DÙNG ĐỦ VIP · KHÔNG CẦN TRẢ TRƯỚC</span>
          <h1 style={h1Style}>200 phút đầu dùng đủ tính năng VIP — Nâng cấp khi cần</h1>
          <p style={leadStyle}>
            Ngay sau khi tạo tài khoản miễn phí, bạn được nâng lên trải nghiệm <strong>200 phút học chủ động đầu tiên đầy đủ tính năng VIP</strong> (tối đa 60 phút/ngày; khách chưa đăng nhập dùng thử 45 phút). Hết 200 phút, bạn vẫn tiếp tục học theo cơ chế tài khoản Miễn phí. <strong>Ôn từ sắp quên FSRS-4.5, đọc 53 bài ngữ pháp &amp; tra từ không bị trừ phút.</strong>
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
          {plans.map((plan) => (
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
                {plan.compareAt && (
                  <div style={{ fontSize: "0.85rem", textDecoration: "line-through", color: "var(--ds-text-secondary)" }}>
                    {plan.compareAt}
                  </div>
                )}
                <div style={{ display: "flex", alignItems: "baseline", gap: "0.3rem", marginTop: "0.15rem" }}>
                  <span style={{ fontSize: "1.65rem", fontWeight: 800, color: "var(--ds-accent)" }}>{plan.price}</span>
                  <span style={{ fontSize: "0.85rem", color: "var(--ds-text-secondary)" }}>{plan.period}</span>
                </div>
              </div>

              <Link
                href={`/?view=vip&selectedPlan=${encodeURIComponent(plan.code)}`}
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
                  ["53 Bài Lý thuyết Ngữ pháp, Sơ đồ & Từ điển 1 chạm", "Không trừ phút", "Mở 100% miễn phí", "Không giới hạn"],
                  ["Bài tập Ngữ pháp (2.939 câu) & Quiz hàng ngày", "Mở khóa đầy đủ", "4 câu/bài · 2 Quiz/ngày", "Không giới hạn"],
                  ["Lời giải chi tiết 3 cấp độ & Sentence X-Ray", "Đầy đủ cả 3 cấp độ", "Cơ bản & Sơ cấp", "Đầy đủ + Bẫy đề thi"],
                  ["20 Đề Mô phỏng TOEIC & Nghe chép chính tả", "Mở khóa trải nghiệm", "2 Đề mẫu · 1 Bộ nghe", "Toàn bộ 20 đề & 540 đoạn nghe"],
                  ["1.000 Từ TOEIC Flashcards FSRS-4.5", "Không trừ phút", "Các chủ đề nền tảng", "Trọn bộ 1.000 từ + Câu sinh đôi"],
                  ["AI Study Coach (Gia sư giải thích)", "15 lượt trải nghiệm", "3 lượt / phiên", "Không giới hạn"],
                  ["Xuất báo cáo tiến độ & Phân tích 12 chuyên đề", "Đầy đủ", "Xem tổng quan", "Đầy đủ + Xuất báo cáo"],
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

export async function getStaticProps() {
  let initialPlans = FALLBACK_PLANS;
  try {
    const { getAdminClient } = await import("../lib/supabase/server");
    const serverClient = getAdminClient();
    if (serverClient) {
      const { data } = await serverClient
        .from("subscription_plans")
        .select("code, name_vi, billing_cycle, price_vnd, compare_at_vnd, badge_text, is_recommended, sort_order")
        .eq("is_active", true)
        .order("sort_order", { ascending: true });
      if (Array.isArray(data) && data.length > 0) {
        initialPlans = data;
      }
    }
  } catch {
    // Safe fallback during offline build
  }
  return {
    props: { initialPlans },
    revalidate: 300,
  };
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
