import Link from "next/link";
import PublicSeoLayout from "../components/layout/PublicSeoLayout";
import SeoHead from "../components/seo/SeoHead";
import { buildBreadcrumbJsonLd } from "../lib/seo/constants";
import { SITE_OWNER } from "../lib/legal/site-owner";

export default function DieuKhoanPage() {
  const breadcrumbs = [{ name: "Điều khoản sử dụng", path: "/dieu-khoan" }];

  return (
    <PublicSeoLayout breadcrumbs={breadcrumbs}>
      <SeoHead
        title="Điều khoản sử dụng | GrammarPro.io.vn"
        description="Quy định sử dụng nền tảng tự học tiếng Anh GrammarPro.io.vn, tài khoản người dùng, gói VIP VietQR và quyền sở hữu trí tuệ."
        path="/dieu-khoan"
        jsonLd={buildBreadcrumbJsonLd(breadcrumbs)}
      />

      <article style={cardStyle}>
        <span style={badgeStyle}>PHÁP LÝ</span>
        <h1 style={h1Style}>Điều khoản sử dụng</h1>
        <p style={metaStyle}>Cập nhật lần cuối: 02/12/2026</p>

        <section style={sectionStyle}>
          <h2 style={h2Style}>1. Phạm vi dịch vụ</h2>
          <p style={bodyStyle}>
            GrammarPro.io.vn cung cấp nền tảng tự học Ngữ pháp Tiếng Anh và luyện thi trực tuyến. Khi truy cập hoặc tạo tài khoản trên hệ thống, bạn đồng ý tuân thủ các điều khoản dưới đây.
          </p>
        </section>

        <section style={sectionStyle}>
          <h2 style={h2Style}>2. Tài khoản & Sử dụng hợp lệ</h2>
          <ul style={listStyle}>
            <li>Mỗi tài khoản chỉ dành cho mục đích học tập cá nhân; không chia sẻ tài khoản thương mại hoặc sử dụng công cụ tự động cào dữ liệu (scraping) làm ảnh hưởng tới hệ thống.</li>
            <li>Hệ thống áp dụng cơ chế bảo vệ công bằng (chống gian lận XP/bảng xếp hạng và giới hạn tần suất gọi API) nhằm duy trì môi trường học tập ổn định cho mọi người dùng.</li>
          </ul>
        </section>

        <section style={sectionStyle}>
          <h2 style={h2Style}>3. Gói VIP & Thanh toán</h2>
          <ul style={listStyle}>
            <li>Các gói VIP được thanh toán một lần theo chu kỳ hiển thị rõ tại trang <Link href="/bang-gia" style={{ color: "var(--ds-accent)", fontWeight: 600 }}>Bảng giá</Link> thông qua chuyển khoản VietQR tự động.</li>
            <li>GrammarPro <strong>không tự động gia hạn</strong>. Quyền lợi VIP tự động hết hiệu lực khi kết thúc thời hạn gói đã mua.</li>
            <li>Trong trường hợp phát sinh lỗi kỹ thuật khiến gói không kích hoạt đúng sau khi chuyển khoản thành công, vui lòng liên hệ <Link href="/lien-he" style={{ color: "var(--ds-accent)", fontWeight: 600 }}>hỗ trợ</Link> để được kích hoạt thủ công hoặc hoàn tiền trong vòng 3 ngày làm việc.</li>
          </ul>
        </section>

        <section style={sectionStyle}>
          <h2 style={h2Style}>4. Quyền sở hữu trí tuệ</h2>
          <p style={bodyStyle}>
            Giao diện, mã nguồn, sơ đồ trực quan hóa, lời giải sư phạm biên soạn riêng, hệ thống thẻ từ vựng và các thuật toán chẩn đoán thuộc quyền sở hữu của GrammarPro. Nghiêm cấm sao chép hàng loạt nhằm mục đích thương mại khi chưa có sự đồng ý bằng văn bản.
          </p>
        </section>

        <section id="minh-bach-ai" style={sectionStyle}>
          <h2 style={h2Style}>5. Minh bạch nội dung do AI tạo lập &amp; Miễn trừ trách nhiệm</h2>
          <ul style={listStyle}>
            <li>
              <strong>Nguồn gốc nội dung AI:</strong> Toàn bộ bài học ngữ pháp, câu hỏi luyện tập, đề thi mô phỏng, lời giải chi tiết, câu ví dụ từ vựng, bài viết hướng dẫn và âm thanh luyện nghe trên {SITE_OWNER.brandName} được <strong>tạo lập bởi hệ thống trí tuệ nhân tạo (AI-Generated Educational Content)</strong> và định dạng sư phạm cho mục đích tự học cá nhân.
            </li>
            <li>
              <strong>Độc lập với tổ chức khảo thí:</strong> {SITE_OWNER.brandName} là nền tảng phần mềm tự học độc lập, không liên kết, không đại diện và không sử dụng đề thi chính thức của bất kỳ tổ chức khảo thí quốc tế nào.
            </li>
            <li>
              <strong>Cơ chế tiếp nhận báo lỗi &amp; hiệu đính:</strong> Dù hệ thống đã áp dụng quy trình kiểm tra tự động, nội dung do AI tạo lập vẫn có thể phát sinh sai sót học thuật hoặc diễn đạt chưa tối ưu. Người học có thể gửi góp ý/báo lỗi trực tiếp qua email <strong>{SITE_OWNER.email}</strong> hoặc SĐT/Zalo <strong>{SITE_OWNER.phoneDisplay}</strong> để đội ngũ rà soát và hiệu đính kịp thời.
            </li>
          </ul>
        </section>

        <section id="ban-quyen" style={sectionStyle}>
          <h2 style={h2Style}>6. Tuyên bố nhãn hiệu độc lập &amp; Cơ chế Thông báo – Gỡ bỏ (24–48 giờ)</h2>
          <ul style={listStyle}>
            <li>
              <strong>Tuyên bố nhãn hiệu (Trademark Disclaimer):</strong> Mọi tên kỳ thi chuẩn hóa (như TOEIC) hoặc nhãn hiệu thương mại được nhắc tới trên website thuộc quyền sở hữu của chủ sở hữu hợp pháp tương ứng. Việc đề cập chỉ nhằm mục đích mô tả mục tiêu tự luyện tập; {SITE_OWNER.brandName} không liên kết, không được tài trợ hay chứng thực bởi bất kỳ tổ chức khảo thí nào.
            </li>
            <li>
              <strong>Cơ chế Thông báo &amp; Gỡ bỏ (Notice &amp; Takedown):</strong> {SITE_OWNER.brandName} tôn trọng tuyệt đối quyền sở hữu trí tuệ. Nếu bất kỳ cá nhân hoặc tổ chức nào cho rằng nội dung nào trên nền tảng có dấu hiệu trùng lặp hoặc xâm phạm quyền sở hữu trí tuệ hợp pháp, vui lòng gửi thông báo kèm đường dẫn (URL) và tài liệu chứng minh về email <strong>{SITE_OWNER.email}</strong> (tiêu đề: <em>[Yêu cầu bản quyền]</em>). Chủ sở hữu website ({SITE_OWNER.ownerName}) cam kết tiếp nhận và <strong>tạm ẩn hoặc gỡ bỏ nội dung liên quan trong vòng 24 – 48 giờ</strong> để xác minh và xử lý thiện chí.
            </li>
          </ul>
        </section>

        <section id="gioi-han-trach-nhiem" style={sectionStyle}>
          <h2 style={h2Style}>7. Miễn trừ cam kết điểm số &amp; Giới hạn trách nhiệm pháp lý</h2>
          <ul style={listStyle}>
            <li>
              <strong>Không cam kết điểm thi thật:</strong> Điểm thi thử, điểm chẩn đoán AI và lộ trình gợi ý trên {SITE_OWNER.brandName} chỉ mang tính chất tham khảo phục vụ tự ôn luyện, không phải cam kết hay bảo đảm cho kết quả kỳ thi chứng chỉ thực tế.
            </li>
            <li>
              <strong>Giới hạn mức bồi thường tối đa:</strong> Trong phạm vi tối đa pháp luật Việt Nam cho phép, tổng trách nhiệm tài chính của chủ sở hữu website đối với mọi khiếu nại phát sinh từ việc sử dụng dịch vụ (nếu có) <strong>không vượt quá tổng số tiền gói VIP thực tế người dùng đã thanh toán</strong> cho chu kỳ gần nhất.
            </li>
            <li>
              <strong>Sự kiện bất khả kháng:</strong> Chủ sở hữu website được miễn trừ trách nhiệm đối với các gián đoạn dịch vụ phát sinh do sự kiện bất khả kháng, bao gồm nhưng không giới hạn ở: sự cố đường truyền Internet, bảo trì hoặc gián đoạn từ ngân hàng trung gian thanh toán VietQR, nhà cung cấp hạ tầng máy chủ đám mây bên thứ ba hoặc thiên tai.
            </li>
          </ul>
        </section>

        <section id="do-tuoi" style={sectionStyle}>
          <h2 style={h2Style}>8. Độ tuổi người dùng &amp; Luật áp dụng</h2>
          <ul style={listStyle}>
            <li>
              <strong>Người dùng dưới 16 tuổi:</strong> Theo quy định pháp luật về bảo vệ dữ liệu cá nhân, người dùng dưới 16 tuổi chỉ được đăng ký tài khoản và thực hiện thanh toán gói VIP khi có sự đồng ý và giám sát của cha, mẹ hoặc người giám hộ hợp pháp.
            </li>
            <li>
              <strong>Luật áp dụng:</strong> Các điều khoản này được điều chỉnh và giải thích theo pháp luật nước Cộng hòa Xã hội Chủ nghĩa Việt Nam. Mọi tranh chấp (nếu có) sẽ được ưu tiên giải quyết thông qua thương lượng thiện chí trước khi đưa ra cơ quan có thẩm quyền tại Việt Nam.
            </li>
          </ul>
        </section>
      </article>
    </PublicSeoLayout>
  );
}

const cardStyle = {
  backgroundColor: "var(--ds-card)",
  border: "1px solid var(--ds-card-border)",
  borderRadius: "var(--ds-radius-xl, 16px)",
  padding: "2rem 1.75rem",
  boxShadow: "var(--ds-shadow-sm)",
};

const badgeStyle = {
  display: "inline-block",
  padding: "0.25rem 0.7rem",
  borderRadius: "9999px",
  backgroundColor: "var(--ds-accent-bg)",
  border: "1px solid var(--ds-accent-border)",
  color: "var(--ds-accent)",
  fontSize: "0.75rem",
  fontWeight: 700,
  marginBottom: "0.75rem",
};

const h1Style = { margin: "0 0 0.4rem", fontSize: "clamp(1.6rem, 3vw, 2.1rem)", fontWeight: 800, color: "var(--ds-text-heading)" };
const metaStyle = { margin: "0 0 1.5rem", fontSize: "0.85rem", color: "var(--ds-text-secondary)" };
const sectionStyle = { marginBottom: "1.5rem" };
const h2Style = { margin: "0 0 0.5rem", fontSize: "1.15rem", fontWeight: 800, color: "var(--ds-text-heading)" };
const bodyStyle = { margin: 0, fontSize: "0.95rem", lineHeight: 1.7, color: "var(--ds-text-secondary)" };
const listStyle = { margin: 0, paddingLeft: "1.25rem", display: "flex", flexDirection: "column", gap: "0.5rem", fontSize: "0.95rem", lineHeight: 1.7, color: "var(--ds-text-secondary)" };
