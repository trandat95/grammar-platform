import React, { useState, useMemo } from "react";
import { getThemeTokens } from "../../lib/tokens/design-tokens";
import KitIcon from "../ui-2026/KitIcon";
import { questSfx } from "../../lib/audio/quest-sfx";

const WORKPLACE_PROMPTS = [
  {
    id: "sf_1",
    group: "Email Đối Tác",
    category: "Email Công Sở • Câu Điều Kiện Loại 1",
    scenarioVi: "Viết 1 câu lịch sự báo với khách hàng rằng: Nếu họ gửi bản hợp đồng đã ký trước thứ Sáu, chúng ta sẽ bắt đầu dự án vào thứ Hai.",
    requiredKeywords: ["if", "sign", "will"],
    forbiddenRegex: /\bif\b[^,]*\bwill\b/i,
    forbiddenHint: "Lỗi bẫy phổ biến: Không dùng 'will' bên trong mệnh đề 'If' (dùng Hiện tại đơn ở vế If).",
    minWords: 8,
    sampleEn: "If you send the signed contract by Friday, we will start the project on Monday.",
    grammarTip: "Cấu trúc Điều kiện loại 1: If + S + V(hiện tại đơn), S + will + V-bare.",
  },
  {
    id: "sf_2",
    group: "Email Đối Tác",
    category: "Mời Họp Trực Tuyến • Would like / Could",
    scenarioVi: "Viết 1 câu mời đối tác tham gia cuộc họp trực tuyến vào sáng mai để thảo luận về ngân sách.",
    requiredKeywords: ["meeting", "discuss"],
    minWords: 7,
    sampleEn: "We would like to invite you to an online meeting tomorrow morning to discuss the budget.",
    grammarTip: "Dùng 'would like to V' để thể hiện sự trang trọng khi mời họp.",
  },
  {
    id: "sf_3",
    group: "Email Đối Tác",
    category: "Xin Lỗi Sự Cố • Apologize for",
    scenarioVi: "Viết 1 câu xin lỗi khách hàng về sự chậm trễ giao hàng do thời tiết xấu.",
    requiredKeywords: ["apologize", "delay"],
    minWords: 7,
    sampleEn: "We sincerely apologize for the delivery delay caused by severe weather conditions.",
    grammarTip: "Cấu trúc chuẩn: apologize to [someone] for [noun / V-ing].",
  },
  {
    id: "sf_4",
    group: "Email Đối Tác",
    category: "Xác Nhận Đơn Hàng • Bị Động Hoàn Thành",
    scenarioVi: "Viết 1 câu xác nhận: Đơn hàng của quý khách đã được đóng gói và chuyển cho đơn vị vận chuyển.",
    requiredKeywords: ["order", "shipped"],
    minWords: 7,
    sampleEn: "Your order has been packed and shipped to the delivery provider.",
    grammarTip: "Hiện tại hoàn thành bị động: has/have been + V3/ed.",
  },
  {
    id: "sf_5",
    group: "Email Đối Tác",
    category: "Yêu Cầu Bổ Sung Thông Tin • Could you please",
    scenarioVi: "Viết 1 câu yêu cầu đối tác cung cấp thêm thông tin chi tiết về hóa đơn tháng trước.",
    requiredKeywords: ["provide", "details"],
    minWords: 7,
    sampleEn: "Could you please provide more details regarding the invoice from last month?",
    grammarTip: "Dùng 'Could you please + V-bare' để đưa ra yêu cầu lịch sự trong email.",
  },
  {
    id: "sf_6",
    group: "Email Đối Tác",
    category: "Thông Báo Thay Đổi Lịch • Reschedule",
    scenarioVi: "Viết 1 câu thông báo: Do có việc đột xuất, chúng tôi xin phép dời lịch cuộc họp sang chiều thứ Tư.",
    requiredKeywords: ["reschedule", "Wednesday"],
    minWords: 7,
    sampleEn: "Due to an unexpected conflict, we would like to reschedule the meeting to Wednesday afternoon.",
    grammarTip: "Cấu trúc 'reschedule X to Y' dùng rất phổ biến trong văn phòng.",
  },
  {
    id: "sf_7",
    group: "Email Đối Tác",
    category: "Gửi Kèm Tài Liệu • Enclosed / Attached",
    scenarioVi: "Viết 1 câu đính kèm: Chúng tôi xin gửi kèm bảng báo giá chi tiết cho các sản phẩm mới.",
    requiredKeywords: ["attached", "pricing"],
    minWords: 7,
    sampleEn: "Please find attached the detailed pricing list for our new product line.",
    grammarTip: "Công thức quen thuộc: Please find attached [document].",
  },
  {
    id: "sf_8",
    group: "Email Đối Tác",
    category: "Cảm Ơn Sự Hợp Tác • Appreciate",
    scenarioVi: "Viết 1 câu cảm ơn: Chúng tôi rất trân trọng sự hợp tác lâu dài và sự hỗ trợ nhiệt tình của quý công ty.",
    requiredKeywords: ["appreciate", "partnership"],
    minWords: 8,
    sampleEn: "We truly appreciate your long-term partnership and continuous support.",
    grammarTip: "Động từ 'appreciate' đi trực tiếp với tân ngữ danh từ (không cần thêm giới từ).",
  },
  {
    id: "sf_9",
    group: "Email Đối Tác",
    category: "Hỏi Thăm Phản Hồi • Follow up",
    scenarioVi: "Viết 1 câu theo dõi tiến độ: Tôi viết email này để hỏi thăm phản hồi về đề xuất hợp tác mà chúng tôi đã gửi tuần trước.",
    requiredKeywords: ["follow", "proposal"],
    minWords: 8,
    sampleEn: "I am writing to follow up on the business proposal we submitted last week.",
    grammarTip: "Cụm 'follow up on [something]' nghĩa là theo dõi/hỏi thăm tiến độ.",
  },
  {
    id: "sf_10",
    group: "Email Đối Tác",
    category: "Xác Nhận Đã Nhận Email • Acknowledge",
    scenarioVi: "Viết 1 câu xác nhận: Chúng tôi đã nhận được tài liệu của bạn và sẽ xem xét trong thời gian sớm nhất.",
    requiredKeywords: ["received", "review"],
    minWords: 8,
    sampleEn: "We have safely received your documents and will review them shortly.",
    grammarTip: "Dùng Hiện tại hoàn thành để nhấn mạnh hành động vừa hoàn tất và kết quả hiện tại.",
  },
  {
    id: "sf_11",
    group: "Email Đối Tác",
    category: "Đề Nghị Hỗ Trợ Thêm • Let me know",
    scenarioVi: "Viết 1 câu kết thư: Nếu bạn có bất kỳ câu hỏi nào khác, xin vui lòng cho tôi biết.",
    requiredKeywords: ["questions", "know"],
    minWords: 7,
    sampleEn: "If you have any further questions, please feel free to let me know.",
    grammarTip: "Câu điều kiện mở đầu kết hợp 'feel free to let me know'.",
  },
  {
    id: "sf_12",
    group: "Email Đối Tác",
    category: "Thông Báo Nghỉ Lễ • Out of office",
    scenarioVi: "Viết 1 câu thông báo vắng mặt: Tôi sẽ vắng mặt ở văn phòng từ thứ Hai đến thứ Tư tuần tới.",
    requiredKeywords: ["office", "next week"],
    minWords: 7,
    sampleEn: "I will be out of the office from Monday to Wednesday next week.",
    grammarTip: "Thì Tương lai đơn (will be) cho kế hoạch vắng mặt sắp tới.",
  },
  {
    id: "sf_13",
    group: "Email Đối Tác",
    category: "Chuyển Tiếp Liên Hệ • Forward to",
    scenarioVi: "Viết 1 câu chuyển tiếp: Tôi đã chuyển email của bạn đến bộ phận kỹ thuật để được hỗ trợ trực tiếp.",
    requiredKeywords: ["forward", "department"],
    minWords: 8,
    sampleEn: "I have forwarded your email to our technical department for further assistance.",
    grammarTip: "Cấu trúc forward X to Y cho việc điều phối công việc.",
  },
  {
    id: "sf_14",
    group: "Email Đối Tác",
    category: "Yêu Cầu Xác Nhận Lịch • Confirm attendance",
    scenarioVi: "Viết 1 câu yêu cầu: Vui lòng xác nhận sự tham gia của bạn trước 5 giờ chiều nay.",
    requiredKeywords: ["confirm", "before"],
    minWords: 7,
    sampleEn: "Please kindly confirm your attendance before 5 PM today.",
    grammarTip: "Trạng từ 'kindly' đứng trước động từ giúp câu mệnh lệnh trở nên lịch sự hơn.",
  },
  {
    id: "sf_15",
    group: "Email Đối Tác",
    category: "Giới Thiệu Nhân Sự Mới • Introduce",
    scenarioVi: "Viết 1 câu giới thiệu: Tôi xin giới thiệu ông Nam, người sẽ phụ trách tài khoản của bạn từ hôm nay.",
    requiredKeywords: ["introduce", "account"],
    minWords: 8,
    sampleEn: "Allow me to introduce Mr. Nam, who will manage your account starting today.",
    grammarTip: "Mệnh đề quan hệ bắt đầu bằng đại từ 'who' chỉ người.",
  },
  {
    id: "sf_16",
    group: "Email Đối Tác",
    category: "Yêu Cầu Phản Hồi Gấp • Urgent attention",
    scenarioVi: "Viết 1 câu lưu ý: Vấn đề này đòi hỏi sự chú ý gấp từ bộ phận quản lý của bạn.",
    requiredKeywords: ["urgent", "attention"],
    minWords: 7,
    sampleEn: "This matter requires urgent attention from your management team.",
    grammarTip: "Động từ 'require' đi thẳng với tân ngữ danh từ không cần giới từ.",
  },
  {
    id: "sf_17",
    group: "Email Đối Tác",
    category: "Đề Nghị Cập Nhật Thông Tin • Update records",
    scenarioVi: "Viết 1 câu đề nghị: Vui lòng cập nhật thông tin địa chỉ mới trong hệ thống của bạn.",
    requiredKeywords: ["update", "records"],
    minWords: 7,
    sampleEn: "Please update your records with our new corporate billing address.",
    grammarTip: "Cụm 'update records with [something]' rất chuẩn xác trong giao dịch.",
  },
  {
    id: "sf_18",
    group: "Email Đối Tác",
    category: "Thông Báo Bảo Trì Hệ Thống • System maintenance",
    scenarioVi: "Viết 1 câu thông báo: Hệ thống trực tuyến sẽ tạm ngừng hoạt động để bảo trì vào Chủ nhật này.",
    requiredKeywords: ["maintenance", "Sunday"],
    minWords: 8,
    sampleEn: "The online portal will undergo scheduled maintenance this Sunday.",
    grammarTip: "Cụm 'undergo maintenance' nghĩa là trải qua bảo trì.",
  },
  {
    id: "sf_19",
    group: "Email Đối Tác",
    category: "Xác Nhận Thanh Toán • Payment confirmation",
    scenarioVi: "Viết 1 câu thông báo: Chúng tôi xác nhận đã nhận được khoản thanh toán qua chuyển khoản ngân hàng.",
    requiredKeywords: ["payment", "received"],
    minWords: 7,
    sampleEn: "We are writing to confirm that your wire transfer payment has been received.",
    grammarTip: "Hiện tại hoàn thành bị động 'has been received' cho giao dịch tài chính.",
  },
  {
    id: "sf_20",
    group: "Email Đối Tác",
    category: "Đề Xuất Hợp Tác Lâu Dài • Look forward to",
    scenarioVi: "Viết 1 câu kết thư: Chúng tôi rất mong chờ có cơ hội hợp tác với quý công ty trong các dự án tương lai.",
    requiredKeywords: ["look forward to"],
    minWords: 7,
    sampleEn: "We look forward to cooperating with your company on future projects.",
    grammarTip: "Sau cụm 'look forward to' luôn đi với danh từ hoặc động từ thêm đuôi -ing.",
  },
  {
    id: "sf_21",
    group: "Báo Cáo Tiến Độ",
    category: "Báo Cáo Hoàn Thành • Thì Hiện Tại Hoàn Thành",
    scenarioVi: "Viết 1 câu báo cáo sếp rằng: Đội ngũ kỹ thuật đã hoàn thành việc kiểm tra hệ thống kể từ sáng nay.",
    requiredKeywords: ["have", "since"],
    minWords: 7,
    sampleEn: "The technical team has completed the system check since this morning.",
    grammarTip: "Hiện tại hoàn thành (have/has + V3/ed) kết hợp mốc thời gian 'since'.",
  },
  {
    id: "sf_22",
    group: "Báo Cáo Tiến Độ",
    category: "Cam Kết Mốc Thời Gian • Tương Lai Hoàn Thành",
    scenarioVi: "Viết 1 câu cam kết: Trước cuối tuần này, chúng tôi sẽ hoàn tất toàn bộ báo cáo tài chính.",
    requiredKeywords: ["by", "will"],
    minWords: 7,
    sampleEn: "By the end of this week, we will have completed the entire financial report.",
    grammarTip: "By + mốc tương lai + Tương lai hoàn thành (will have V3/ed).",
  },
  {
    id: "sf_23",
    group: "Báo Cáo Tiến Độ",
    category: "Phối Hợp Thời Gian • As soon as",
    scenarioVi: "Viết 1 câu thông báo: Ngay khi ban giám đốc phê duyệt kế hoạch, chúng ta sẽ triển khai chiến dịch.",
    requiredKeywords: ["as soon as", "will"],
    forbiddenRegex: /\bas soon as\b[^,]*\bwill\b/i,
    forbiddenHint: "Không dùng 'will' ngay sau 'as soon as'.",
    minWords: 8,
    sampleEn: "As soon as the board approves the plan, we will launch the campaign.",
    grammarTip: "Mệnh đề trạng ngữ chỉ thời gian dùng Hiện tại đơn thay Tương lai.",
  },
  {
    id: "sf_24",
    group: "Báo Cáo Tiến Độ",
    category: "Tiến Độ Đang Diễn Ra • Hiện Tại Tiếp Diễn",
    scenarioVi: "Viết 1 câu cập nhật: Các chuyên gia đang phân tích dữ liệu quý ba tại phòng họp số 3.",
    requiredKeywords: ["analyzing", "data"],
    minWords: 7,
    sampleEn: "The experts are currently analyzing the Q3 performance data in meeting room 3.",
    grammarTip: "Thì Hiện tại tiếp diễn (am/is/are + V-ing) diễn tả hành động đang diễn ra.",
  },
  {
    id: "sf_25",
    group: "Báo Cáo Tiến Độ",
    category: "Báo Cáo Chậm Trễ • Behind schedule",
    scenarioVi: "Viết 1 câu thừa nhận: Do vấn đề kỹ thuật bất ngờ, tiến độ dự án đang chậm hơn so với kế hoạch.",
    requiredKeywords: ["behind", "schedule"],
    minWords: 8,
    sampleEn: "Due to unforeseen technical glitches, our project is currently behind schedule.",
    grammarTip: "Cụm tính từ 'behind schedule' nghĩa là chậm tiến độ.",
  },
  {
    id: "sf_26",
    group: "Báo Cáo Tiến Độ",
    category: "Bắt Kịp Tiến Độ • Catch up",
    scenarioVi: "Viết 1 câu quyết tâm: Chúng tôi sẽ tăng ca vào cuối tuần này để bắt kịp tiến độ đã đề ra.",
    requiredKeywords: ["weekend", "catch up"],
    matchAnyKeyword: true,
    minWords: 8,
    sampleEn: "We will work overtime this weekend to catch up with the original schedule.",
    grammarTip: "Cụm phrasal verb 'catch up with' nghĩa là bắt kịp / đuổi kịp.",
  },
  {
    id: "sf_27",
    group: "Báo Cáo Tiến Độ",
    category: "Vượt Mức Kỳ Vọng • Exceed expectations",
    scenarioVi: "Viết 1 câu đánh giá: Kết quả doanh số tháng này đã vượt xa mọi kỳ vọng ban đầu của công ty.",
    requiredKeywords: ["exceeded", "expectations"],
    minWords: 7,
    sampleEn: "This month's sales figures have far exceeded our initial expectations.",
    grammarTip: "Thì Hiện tại hoàn thành nhấn mạnh kết quả vượt trội ở hiện tại.",
  },
  {
    id: "sf_28",
    group: "Báo Cáo Tiến Độ",
    category: "Phân Chia Công Việc • Delegate",
    scenarioVi: "Viết 1 câu chỉ đạo: Trưởng nhóm sẽ phân chia các nhiệm vụ cụ thể cho từng thành viên trong buổi họp sáng nay.",
    requiredKeywords: ["delegate", "tasks"],
    minWords: 8,
    sampleEn: "The team leader will delegate specific tasks to each member during this morning's meeting.",
    grammarTip: "Động từ 'delegate' đi với tân ngữ chỉ công việc và giới từ 'to'.",
  },
  {
    id: "sf_29",
    group: "Báo Cáo Tiến Độ",
    category: "Kiểm Tra Chất Lượng • Quality control",
    scenarioVi: "Viết 1 câu khẳng định: Tất cả sản phẩm mẫu đều phải trải qua quy trình kiểm tra chất lượng nghiêm ngặt.",
    requiredKeywords: ["quality", "inspection"],
    minWords: 8,
    sampleEn: "All prototype samples must undergo a rigorous quality inspection.",
    grammarTip: "Cụm 'rigorous quality inspection' nghĩa là kiểm tra chất lượng nghiêm ngặt.",
  },
  {
    id: "sf_30",
    group: "Báo Cáo Tiến Độ",
    category: "Đạt Cột Mốc Quan Trọng • Milestone",
    scenarioVi: "Viết 1 câu ăn mừng: Hôm nay chúng ta đã chính thức hoàn thành cột mốc quan trọng thứ hai của dự án.",
    requiredKeywords: ["milestone", "completed"],
    minWords: 8,
    sampleEn: "Today we have officially completed the second major milestone of the project.",
    grammarTip: "Danh từ 'milestone' chỉ cột mốc tiến độ quan trọng.",
  },
  {
    id: "sf_31",
    group: "Báo Cáo Tiến Độ",
    category: "Đánh Giá Rủi Ro • Risk assessment",
    scenarioVi: "Viết 1 câu đề xuất: Chúng ta cần thực hiện đánh giá rủi ro trước khi bắt đầu giai đoạn sản xuất hàng loạt.",
    requiredKeywords: ["assessment", "before"],
    minWords: 8,
    sampleEn: "We need to conduct a thorough risk assessment before starting mass production.",
    grammarTip: "Cụm 'conduct a risk assessment' nghĩa là thực hiện đánh giá rủi ro.",
  },
  {
    id: "sf_32",
    group: "Báo Cáo Tiến Độ",
    category: "Giải Quyết Điểm Nghẽn • Bottleneck",
    scenarioVi: "Viết 1 câu định hướng: Nhiệm vụ chính của chúng ta tuần này là loại bỏ điểm nghẽn trong chuỗi cung ứng.",
    requiredKeywords: ["bottleneck", "supply chain"],
    minWords: 8,
    sampleEn: "Our primary task this week is to eliminate the bottleneck in our supply chain.",
    grammarTip: "Danh từ 'bottleneck' chỉ điểm nghẽn / nút thắt cổ chai trong vận hành.",
  },
  {
    id: "sf_33",
    group: "Báo Cáo Tiến Độ",
    category: "Phê Duyệt Ngân Sách • Budget approval",
    scenarioVi: "Viết 1 câu thông báo: Chúng tôi đang chờ ban tài chính phê duyệt ngân sách bổ sung cho chiến dịch.",
    requiredKeywords: ["approval", "budget"],
    minWords: 8,
    sampleEn: "We are currently waiting for financial approval for the additional marketing budget.",
    grammarTip: "Cụm 'wait for [something]' cho hành động chờ đợi.",
  },
  {
    id: "sf_34",
    group: "Báo Cáo Tiến Độ",
    category: "Lập Kế Hoạch Dự Phòng • Contingency plan",
    scenarioVi: "Viết 1 câu phòng ngừa: Để đảm bảo an toàn, chúng ta nên chuẩn bị một kế hoạch dự phòng cho sự kiện.",
    requiredKeywords: ["contingency plan", "prepare"],
    matchAnyKeyword: true,
    minWords: 8,
    sampleEn: "To be safe, we should prepare a solid contingency plan for the outdoor event.",
    grammarTip: "Cụm 'contingency plan' nghĩa là phương án / kế hoạch dự phòng.",
  },
  {
    id: "sf_35",
    group: "Báo Cáo Tiến Độ",
    category: "Bàn Giao Dự Án • Project handover",
    scenarioVi: "Viết 1 câu thông báo: Buổi bàn giao dự án cho khách hàng sẽ diễn ra vào chiều thứ Sáu tới.",
    requiredKeywords: ["handover", "Friday"],
    minWords: 8,
    sampleEn: "The official project handover session to the client will take place next Friday.",
    grammarTip: "Cụm 'take place' nghĩa là diễn ra (không dùng thể bị động với take place).",
  },
  {
    id: "sf_36",
    group: "Báo Cáo Tiến Độ",
    category: "Đo Lường Hiệu Suất • KPIs",
    scenarioVi: "Viết 1 câu nhận định: Hiệu suất làm việc của toàn đội sẽ được đo lường dựa trên các chỉ số KPI mới.",
    requiredKeywords: ["performance", "measured"],
    minWords: 8,
    sampleEn: "The team's overall work performance will be measured against new KPIs.",
    grammarTip: "Thể bị động tương lai 'will be measured'.",
  },
  {
    id: "sf_37",
    group: "Báo Cáo Tiến Độ",
    category: "Họp Định Kỳ • Weekly status meeting",
    scenarioVi: "Viết 1 câu nhắc nhở: Hãy chuẩn bị báo cáo ngắn gọn cho cuộc họp cập nhật tiến độ định kỳ vào sáng mai.",
    requiredKeywords: ["report", "meeting"],
    minWords: 8,
    sampleEn: "Please prepare a concise report for tomorrow morning's weekly status meeting.",
    grammarTip: "Tính từ 'concise' nghĩa là ngắn gọn, súc tích.",
  },
  {
    id: "sf_38",
    group: "Báo Cáo Tiến Độ",
    category: "Đóng Góp Ý Kiến • Feedback integration",
    scenarioVi: "Viết 1 câu ghi nhận: Chúng tôi đã tích hợp tất cả các ý kiến đóng góp của khách hàng vào bản thiết kế nâng cấp.",
    requiredKeywords: ["feedback", "integrated"],
    minWords: 8,
    sampleEn: "We have successfully integrated all client feedback into the upgraded product design.",
    grammarTip: "Hiện tại hoàn thành 'have successfully integrated'.",
  },
  {
    id: "sf_39",
    group: "Báo Cáo Tiến Độ",
    category: "Tối Ưu Hóa Nguồn Lực • Resource optimization",
    scenarioVi: "Viết 1 câu đề xuất: Việc tối ưu hóa nguồn lực nhân sự sẽ giúp chúng ta giảm đáng kể chi phí vận hành.",
    requiredKeywords: ["optimization", "reduce"],
    minWords: 8,
    sampleEn: "Proper staff resource optimization will help us significantly reduce operational costs.",
    grammarTip: "Danh từ 'optimization' nghĩa là sự tối ưu hóa.",
  },
  {
    id: "sf_40",
    group: "Báo Cáo Tiến Độ",
    category: "Tổng Kết Dự Án • Project review",
    scenarioVi: "Viết 1 câu kết luận: Buổi tổng kết dự án sẽ giúp chúng ta rút ra những bài học kinh nghiệm quý giá cho tương lai.",
    requiredKeywords: ["review", "lessons"],
    minWords: 8,
    sampleEn: "The project review meeting will help us extract valuable lessons for future endeavors.",
    grammarTip: "Cụm 'extract lessons' nghĩa là rút ra bài học kinh nghiệm.",
  },
  {
    id: "sf_41",
    group: "Đàm Phán & Chiến Lược",
    category: "Nhượng Bộ • Despite / Although",
    scenarioVi: "Viết 1 câu chuyên nghiệp: Mặc dù ngân sách bị cắt giảm, bộ phận marketing vẫn đạt được mục tiêu doanh số.",
    requiredKeywords: ["despite", "although"],
    matchAnyKeyword: true,
    minWords: 8,
    sampleEn: "Despite the budget cut, the marketing department still achieved its sales target.",
    grammarTip: "Despite + Cụm danh từ hoặc Although + Mệnh đề.",
  },
  {
    id: "sf_42",
    group: "Đàm Phán & Chiến Lược",
    category: "Mệnh Đề Sở Hữu • Whose + Noun",
    scenarioVi: "Viết 1 câu giới thiệu: Chúng tôi hợp tác với một công ty logistics có mạng lưới kho bãi phủ sóng toàn quốc.",
    requiredKeywords: ["whose"],
    minWords: 7,
    sampleEn: "We partnered with a logistics company whose warehouse network covers the entire country.",
    grammarTip: "Đại từ quan hệ 'whose' chỉ sự sở hữu.",
  },
  {
    id: "sf_43",
    group: "Đàm Phán & Chiến Lược",
    category: "So Sánh Hiệu Suất • Much / Significantly + So sánh hơn",
    scenarioVi: "Viết 1 câu nhận định: Phần mềm mới giúp quy trình xử lý đơn hàng nhanh hơn đáng kể so với hệ thống cũ.",
    requiredKeywords: ["than"],
    minWords: 7,
    sampleEn: "The new software makes order processing significantly faster than the old system.",
    grammarTip: "Trạng từ nhấn mạnh mức độ so sánh hơn.",
  },
  {
    id: "sf_44",
    group: "Đàm Phán & Chiến Lược",
    category: "Đề Xuất Giá Cả • Competitive pricing",
    scenarioVi: "Viết 1 câu chào giá: Chúng tôi tự tin cung cấp mức giá cạnh tranh nhất trên thị trường hiện nay.",
    requiredKeywords: ["competitive", "pricing"],
    minWords: 7,
    sampleEn: "We are confident in offering the most competitive pricing in the current market.",
    grammarTip: "Cụm 'competitive pricing' nghĩa là giá cả cạnh tranh.",
  },
  {
    id: "sf_45",
    group: "Đàm Phán & Chiến Lược",
    category: "Điều Khoản Thanh Toán • Net 30 terms",
    scenarioVi: "Viết 1 câu đàm phán: Công ty chúng tôi đề xuất áp dụng điều khoản thanh toán trong vòng 30 ngày kể từ ngày xuất hóa đơn.",
    requiredKeywords: ["payment", "terms"],
    minWords: 8,
    sampleEn: "Our company proposes applying standard Net 30 payment terms from the invoice date.",
    grammarTip: "Cụm 'payment terms' nghĩa là điều khoản thanh toán.",
  },
  {
    id: "sf_46",
    group: "Đàm Phán & Chiến Lược",
    category: "Chiết Khấu Thương Mại • Volume discount",
    scenarioVi: "Viết 1 câu ưu đãi: Nếu quý khách đặt hàng với số lượng lớn, chúng tôi sẽ áp dụng chính sách chiết khấu thương mại hấp dẫn.",
    requiredKeywords: ["discount", "quantity"],
    minWords: 8,
    sampleEn: "If you place an order in large quantities, we will offer an attractive volume discount.",
    grammarTip: "Câu điều kiện loại 1 với ưu đãi số lượng.",
  },
  {
    id: "sf_47",
    group: "Đàm Phán & Chiến Lược",
    category: "Ký Kết Thỏa Thuận • Reach an agreement",
    scenarioVi: "Viết 1 câu tổng kết: Sau nhiều giờ đàm phán căng thẳng, hai bên cuối cùng đã đạt được thỏa thuận hợp tác.",
    requiredKeywords: ["agreement", "reached"],
    minWords: 8,
    sampleEn: "After hours of intense negotiation, both parties finally reached a mutually beneficial agreement.",
    grammarTip: "Cụm 'reach an agreement' nghĩa là đạt được thỏa thuận.",
  },
  {
    id: "sf_48",
    group: "Đàm Phán & Chiến Lược",
    category: "Đầu Tư Chiến Lược • Strategic investment",
    scenarioVi: "Viết 1 câu nhận định: Việc mở rộng sang thị trường châu Á là một khoản đầu tư chiến lược mang tính quyết định.",
    requiredKeywords: ["strategic", "investment"],
    minWords: 8,
    sampleEn: "Expanding into the Asian market represents a crucial strategic investment for our future.",
    grammarTip: "Cụm 'strategic investment' nghĩa là đầu tư chiến lược.",
  },
  {
    id: "sf_49",
    group: "Đàm Phán & Chiến Lược",
    category: "Dự Báo Tài Chính • Financial forecast",
    scenarioVi: "Viết 1 câu phân tích: Dựa trên báo cáo mới nhất, dự báo tài chính quý tới cho thấy tín hiệu cực kỳ khả quan.",
    requiredKeywords: ["forecast", "positive"],
    minWords: 8,
    sampleEn: "Based on the latest report, next quarter's financial forecast shows highly positive signals.",
    grammarTip: "Danh từ 'forecast' nghĩa là bản dự báo.",
  },
  {
    id: "sf_50",
    group: "Đàm Phán & Chiến Lược",
    category: "Lợi Thế Cạnh Tranh • Competitive advantage",
    scenarioVi: "Viết 1 câu khẳng định: Công nghệ độc quyền chính là lợi thế cạnh tranh lớn nhất của chúng ta trước các đối thủ.",
    requiredKeywords: ["advantage", "competitors"],
    minWords: 8,
    sampleEn: "Our proprietary technology remains our greatest competitive advantage over key market rivals.",
    grammarTip: "Cụm 'competitive advantage' nghĩa là lợi thế cạnh tranh.",
  },
  {
    id: "sf_51",
    group: "Đàm Phán & Chiến Lược",
    category: "Phân Tích Thị Trường • Market research",
    scenarioVi: "Viết 1 câu định hướng: Chúng ta cần thực hiện nghiên cứu thị trường kỹ lưỡng trước khi tung ra dòng sản phẩm mới.",
    requiredKeywords: ["research", "before"],
    minWords: 8,
    sampleEn: "We need to conduct thorough market research before launching our new product line.",
    grammarTip: "Cụm 'conduct market research' nghĩa là thực hiện nghiên cứu thị trường.",
  },
  {
    id: "sf_52",
    group: "Đàm Phán & Chiến Lược",
    category: "Quản Trị Rủi Ro Tài Chính • Financial risk management",
    scenarioVi: "Viết 1 câu khuyến nghị: Quản trị rủi ro tài chính chặt chẽ là chìa khóa để bảo vệ lợi nhuận cổ đông.",
    requiredKeywords: ["management", "protect"],
    minWords: 8,
    sampleEn: "Strict financial risk management is key to protecting shareholder value and long-term profits.",
    grammarTip: "Cấu trúc 'is key to [V-ing]' rất hay dùng trong văn phong kinh doanh.",
  },
  {
    id: "sf_53",
    group: "Đàm Phán & Chiến Lược",
    category: "Tăng Trưởng Doanh Thu • Revenue growth",
    scenarioVi: "Viết 1 câu báo cáo: Mục tiêu cốt lõi của chúng ta trong năm nay là đạt mức tăng trưởng doanh thu 25%.",
    requiredKeywords: ["revenue", "growth"],
    minWords: 8,
    sampleEn: "Our core corporate objective this year is to achieve a steady 25% revenue growth.",
    grammarTip: "Cụm 'revenue growth' nghĩa là tăng trưởng doanh thu.",
  },
  {
    id: "sf_54",
    group: "Đàm Phán & Chiến Lược",
    category: "Cắt Giảm Chi Phí • Cost reduction",
    scenarioVi: "Viết 1 câu giải pháp: Chiến lược cắt giảm chi phí hiệu quả đã giúp công ty vượt qua giai đoạn kinh tế khó khăn.",
    requiredKeywords: ["cost", "reduction"],
    minWords: 8,
    sampleEn: "An effective cost reduction strategy helped the company navigate through economic hardships.",
    grammarTip: "Cụm 'cost reduction' nghĩa là cắt giảm chi phí.",
  },
  {
    id: "sf_55",
    group: "Đàm Phán & Chiến Lược",
    category: "Phát Triển Bền Vững • Sustainable development",
    scenarioVi: "Viết 1 câu cam kết: Tập đoàn chúng tôi luôn đặt mục tiêu phát triển bền vững lên hàng đầu trong mọi hoạt động kinh doanh.",
    requiredKeywords: ["sustainable", "development"],
    minWords: 8,
    sampleEn: "Our corporation always prioritizes sustainable development across all business operations.",
    grammarTip: "Cụm 'sustainable development' nghĩa là phát triển bền vững.",
  },
  {
    id: "sf_56",
    group: "Đàm Phán & Chiến Lược",
    category: "Mở Rộng Thị Trường • Market expansion",
    scenarioVi: "Viết 1 câu kế hoạch: Kế hoạch mở rộng thị trường sang khu vực Đông Nam Á sẽ bắt đầu vào quý tới.",
    requiredKeywords: ["expansion", "market"],
    minWords: 8,
    sampleEn: "The strategic market expansion plan into Southeast Asia will commence next quarter.",
    grammarTip: "Cụm 'market expansion' nghĩa là mở rộng thị trường.",
  },
  {
    id: "sf_57",
    group: "Đàm Phán & Chiến Lược",
    category: "Chính Sách Giá • Pricing policy",
    scenarioVi: "Viết 1 câu giải thích: Ban quản lý đã quyết định điều chỉnh chính sách giá để phù hợp hơn với sức mua của thị trường.",
    requiredKeywords: ["pricing", "policy"],
    minWords: 8,
    sampleEn: "Management has decided to adjust our pricing policy to better match current market demand.",
    grammarTip: "Cụm 'pricing policy' nghĩa là chính sách giá.",
  },
  {
    id: "sf_58",
    group: "Đàm Phán & Chiến Lược",
    category: "Cổ Tăng Trưởng • Dividend payout",
    scenarioVi: "Viết 1 câu thông báo tài chính: Đại hội đồng cổ đông đã phê duyệt mức chi trả cổ tức 15% cho năm tài chính vừa qua.",
    requiredKeywords: ["dividend", "approved"],
    minWords: 8,
    sampleEn: "The annual general meeting approved a 15% dividend payout for the past fiscal year.",
    grammarTip: "Cụm 'dividend payout' nghĩa là chi trả cổ tức.",
  },
  {
    id: "sf_59",
    group: "Đàm Phán & Chiến Lược",
    category: "Hợp Tác Chiến Lược • Strategic alliance",
    scenarioVi: "Viết 1 câu công bố: Chúng tôi vừa thiết lập một liên minh chiến lược với tập đoàn công nghệ hàng đầu thế giới.",
    requiredKeywords: ["strategic alliance", "formed"],
    matchAnyKeyword: true,
    minWords: 8,
    sampleEn: "We have successfully formed a strategic alliance with a global technology leader.",
    grammarTip: "Cụm 'strategic alliance' nghĩa là liên minh chiến lược.",
  },
  {
    id: "sf_60",
    group: "Đàm Phán & Chiến Lược",
    category: "Đánh Giá Đối Thủ • Competitor analysis",
    scenarioVi: "Viết 1 câu phân tích: Báo cáo phân tích đối thủ cạnh tranh cho thấy họ đang chuẩn bị ra mắt sản phẩm thay thế.",
    requiredKeywords: ["competitor", "analysis"],
    minWords: 8,
    sampleEn: "Our latest competitor analysis indicates that they are preparing to launch a substitute product.",
    grammarTip: "Cụm 'competitor analysis' nghĩa là phân tích đối thủ cạnh tranh.",
  },
  {
    id: "sf_61",
    group: "Nhân Sự & Đào Tạo",
    category: "Thông Báo Tuyển Dụng • Mệnh Đề Quan Hệ",
    scenarioVi: "Viết 1 câu mô tả công việc: Chúng tôi đang tìm kiếm những ứng viên có kinh nghiệm quản lý dự án tối thiểu 3 năm.",
    requiredKeywords: ["candidates", "experience"],
    minWords: 8,
    sampleEn: "We are currently looking for candidates who possess at least three years of project management experience.",
    grammarTip: "Mệnh đề quan hệ 'who possess' bổ nghĩa cho 'candidates'.",
  },
  {
    id: "sf_62",
    group: "Nhân Sự & Đào Tạo",
    category: "Mời Phỏng Vấn • Interview invitation",
    scenarioVi: "Viết 1 câu gửi ứng viên: Chúng tôi rất vui mừng mời bạn tham gia buổi phỏng vấn trực tiếp vào thứ Năm tới.",
    requiredKeywords: ["interview", "pleased"],
    minWords: 8,
    sampleEn: "We are very pleased to invite you to an in-person interview this coming Thursday.",
    grammarTip: "Cấu trúc 'be pleased to V' dùng khi thông báo tin vui cho ứng viên.",
  },
  {
    id: "sf_63",
    group: "Nhân Sự & Đào Tạo",
    category: "Thử Việc • Probationary period",
    scenarioVi: "Viết 1 câu thông báo hợp đồng: Nhân sự mới sẽ phải trải qua thời gian thử việc kéo dài hai tháng.",
    requiredKeywords: ["probationary", "months"],
    minWords: 7,
    sampleEn: "All new hires are required to complete a two-month probationary period successfully.",
    grammarTip: "Cụm 'probationary period' nghĩa là thời gian thử việc.",
  },
  {
    id: "sf_64",
    group: "Nhân Sự & Đào Tạo",
    category: "Đào Tạo Hội Nhập • Onboarding program",
    scenarioVi: "Viết 1 câu giới thiệu: Chương trình đào tạo hội nhập sẽ giúp nhân viên mới nhanh chóng làm quen với văn hóa công ty.",
    requiredKeywords: ["onboarding", "program"],
    minWords: 8,
    sampleEn: "Our structured onboarding program helps new employees quickly adapt to the company culture.",
    grammarTip: "Cụm 'onboarding program' nghĩa là chương trình đào tạo hội nhập nhân sự mới.",
  },
  {
    id: "sf_65",
    group: "Nhân Sự & Đào Tạo",
    category: "Đánh Giá Năng Lực • Performance review",
    scenarioVi: "Viết 1 câu thông báo: Kỳ đánh giá hiệu suất làm việc định kỳ sẽ diễn ra vào cuối tháng này.",
    requiredKeywords: ["performance", "review"],
    minWords: 7,
    sampleEn: "The annual performance review cycle will take place at the end of this month.",
    grammarTip: "Cụm 'performance review' nghĩa là đánh giá hiệu suất làm việc.",
  },
  {
    id: "sf_66",
    group: "Nhân Sự & Đào Tạo",
    category: "Thăng Chức • Promotion announcement",
    scenarioVi: "Viết 1 câu chúc mừng: Ban giám đốc rất tự hào thông báo quyết định thăng chức cho Trưởng phòng Kinh doanh.",
    requiredKeywords: ["promotion", "announce"],
    minWords: 8,
    sampleEn: "Management is proud to announce the promotion of our senior sales manager.",
    grammarTip: "Danh từ 'promotion' chỉ việc thăng chức / thăng cấp.",
  },
  {
    id: "sf_67",
    group: "Nhân Sự & Đào Tạo",
    category: "Phúc Lợi Nhân Sự • Employee benefits",
    scenarioVi: "Viết 1 câu giới thiệu: Công ty chúng tôi cung cấp gói phúc lợi toàn diện bao gồm bảo hiểm y tế cao cấp.",
    requiredKeywords: ["benefits", "insurance"],
    minWords: 8,
    sampleEn: "Our corporation offers a comprehensive employee benefits package including premium health insurance.",
    grammarTip: "Cụm 'employee benefits package' nghĩa là gói phúc lợi nhân viên.",
  },
  {
    id: "sf_68",
    group: "Nhân Sự & Đào Tạo",
    category: "Đào Tạo Kỹ Năng Mềm • Soft skills training",
    scenarioVi: "Viết 1 câu thông báo: Buổi hội thảo đào tạo kỹ năng đàm phán sẽ được tổ chức vào chiều thứ Sáu.",
    requiredKeywords: ["training", "workshop"],
    minWords: 8,
    sampleEn: "A special soft skills training workshop will be conducted for all customer service staff.",
    grammarTip: "Thể bị động với 'conducted'.",
  },
  {
    id: "sf_69",
    group: "Nhân Sự & Đào Tạo",
    category: "Chính Sách Nghỉ Phép • Paid leave policy",
    scenarioVi: "Viết 1 câu giải thích: Nhân viên chính sách có quyền nghỉ phép có lương 15 ngày mỗi năm.",
    requiredKeywords: ["leave", "days"],
    minWords: 7,
    sampleEn: "Full-time employees are entitled to fifteen days of paid annual leave per year.",
    grammarTip: "Cụm 'be entitled to [something]' nghĩa là được hưởng quyền lợi gì.",
  },
  {
    id: "sf_70",
    group: "Nhân Sự & Đào Tạo",
    category: "Giải Quyết Khiếu Nại • Conflict resolution",
    scenarioVi: "Viết 1 câu định hướng: Bộ phận nhân sự đóng vai trò cốt lõi trong việc giải quyết xung đột nội bộ.",
    requiredKeywords: ["resolution", "internal"],
    minWords: 8,
    sampleEn: "The human resources department plays a key role in effective workplace conflict resolution.",
    grammarTip: "Cụm 'conflict resolution' nghĩa là giải quyết xung đột.",
  },
  {
    id: "sf_71",
    group: "Nhân Sự & Đào Tạo",
    category: "Tuyển Dụng Nội Bộ • Internal recruitment",
    scenarioVi: "Viết 1 câu thông báo: Chúng tôi khuyến khích các ứng viên nội bộ nộp hồ sơ ứng tuyển cho vị trí quản lý.",
    requiredKeywords: ["internal", "candidates"],
    minWords: 8,
    sampleEn: "We strongly encourage qualified internal candidates to apply for this managerial vacancy.",
    grammarTip: "Cụm 'internal candidates' chỉ ứng viên nội bộ.",
  },
  {
    id: "sf_72",
    group: "Nhân Sự & Đào Tạo",
    category: "Môi Trường Làm Việc • Work environment",
    scenarioVi: "Viết 1 câu khẳng định: Chúng tôi luôn cam kết xây dựng một môi trường làm việc đa dạng và hòa nhập.",
    requiredKeywords: ["environment", "inclusive"],
    minWords: 8,
    sampleEn: "We are fully committed to fostering a diverse and inclusive professional work environment.",
    grammarTip: "Cấu trúc 'be committed to [V-ing]' rất hay gặp trong văn bản doanh nghiệp.",
  },
  {
    id: "sf_73",
    group: "Nhân Sự & Đào Tạo",
    category: "Phát Triển Sự Nghiệp • Career development",
    scenarioVi: "Viết 1 câu cam kết: Công ty tạo mọi điều kiện thuận lợi cho sự phát triển sự nghiệp lâu dài của nhân viên.",
    requiredKeywords: ["career", "development"],
    minWords: 8,
    sampleEn: "Our company provides ample opportunities for long-term employee career development.",
    grammarTip: "Cụm 'career development' nghĩa là phát triển sự nghiệp.",
  },
  {
    id: "sf_74",
    group: "Nhân Sự & Đào Tạo",
    category: "Đội Ngũ Lãnh Đạo • Leadership team",
    scenarioVi: "Viết 1 câu giới thiệu: Đội ngũ lãnh đạo của chúng tôi quy tụ nhiều chuyên gia giàu kinh nghiệm trong ngành.",
    requiredKeywords: ["leadership", "industry"],
    minWords: 8,
    sampleEn: "Our executive leadership team brings together decades of extensive industry experience.",
    grammarTip: "Cụm 'leadership team' chỉ đội ngũ lãnh đạo.",
  },
  {
    id: "sf_75",
    group: "Nhân Sự & Đào Tạo",
    category: "Giao Lưu Văn Hóa • Team building",
    scenarioVi: "Viết 1 câu thông báo: Sự kiện dã ngoại gắn kết tập thể (team building) quý này sẽ diễn ra ở bãi biển.",
    requiredKeywords: ["team building", "quarter"],
    matchAnyKeyword: true,
    minWords: 8,
    sampleEn: "This quarter's company team building event will be held at a seaside resort.",
    grammarTip: "Thể bị động tương lai 'will be held'.",
  },
  {
    id: "sf_76",
    group: "Nhân Sự & Đào Tạo",
    category: "Chính Sách Làm Việc Từ Xa • Remote work policy",
    scenarioVi: "Viết 1 câu thông báo: Công ty chính thức áp dụng chính sách làm việc linh hoạt từ xa hai ngày mỗi tuần.",
    requiredKeywords: ["remote work", "policy"],
    matchAnyKeyword: true,
    minWords: 8,
    sampleEn: "The management officially approved a hybrid remote work policy starting next month.",
    grammarTip: "Cụm 'remote work policy' nghĩa là chính sách làm việc từ xa.",
  },
  {
    id: "sf_77",
    group: "Nhân Sự & Đào Tạo",
    category: "Hướng Dẫn An Toàn • Safety guidelines",
    scenarioVi: "Viết 1 câu nhắc nhở: Tất cả nhân viên nhà máy phải tuân thủ tuyệt đối các hướng dẫn an toàn lao động.",
    requiredKeywords: ["safety", "guidelines"],
    minWords: 8,
    sampleEn: "All factory staff members must strictly adhere to our operational safety guidelines.",
    grammarTip: "Động từ 'adhere to' đi với danh từ chỉ quy định/hướng dẫn.",
  },
  {
    id: "sf_78",
    group: "Nhân Sự & Đào Tạo",
    category: "Khảo Sát Mức Độ Hài Lòng • Employee satisfaction",
    scenarioVi: "Viết 1 câu đề nghị: Vui lòng dành 5 phút hoàn thành khảo sát mức độ hài lòng của nhân viên trong tuần này.",
    requiredKeywords: ["satisfaction", "survey"],
    minWords: 8,
    sampleEn: "Please take five minutes to complete the annual employee satisfaction survey.",
    grammarTip: "Cụm 'employee satisfaction survey' nghĩa là khảo sát sự hài lòng của nhân viên.",
  },
  {
    id: "sf_79",
    group: "Nhân Sự & Đào Tạo",
    category: "Khen Thưởng Nổi Bật • Outstanding contribution",
    scenarioVi: "Viết 1 câu vinh danh: Chúng tôi xin tuyên dương những đóng góp xuất sắc của nhóm dự án trong tháng qua.",
    requiredKeywords: ["outstanding", "contribution"],
    minWords: 8,
    sampleEn: "We would like to recognize the outstanding contribution of the core project team.",
    grammarTip: "Cụm 'outstanding contribution' chỉ đóng góp xuất sắc.",
  },
  {
    id: "sf_80",
    group: "Nhân Sự & Đào Tạo",
    category: "Kế Hoạch Kế Thừa • Succession planning",
    scenarioVi: "Viết 1 câu chiến lược: Hoạt động lập kế hoạch kế thừa lãnh đạo đang được triển khai khẩn trương ở các phòng ban.",
    requiredKeywords: ["succession planning", "departments"],
    matchAnyKeyword: true,
    minWords: 8,
    sampleEn: "Effective leadership succession planning is currently underway across all key departments.",
    grammarTip: "Cụm 'succession planning' nghĩa là lập kế hoạch nhân sự kế thừa.",
  },
  {
    id: "sf_81",
    group: "Vận Hành & Thông Báo",
    category: "Thông Báo Vận Hành • Câu Bị Động",
    scenarioVi: "Viết 1 câu thông báo: Tất cả đơn hàng quốc tế sẽ được giao trong vòng 3 ngày làm việc.",
    requiredKeywords: ["will", "be"],
    minWords: 7,
    sampleEn: "All international orders will be delivered within three business days.",
    grammarTip: "Câu Bị động tương lai: S + will + be + V3/ed.",
  },
  {
    id: "sf_82",
    group: "Vận Hành & Thông Báo",
    category: "Quy Định Nội Bộ • Bắt Buộc (Must / Required)",
    scenarioVi: "Viết 1 câu quy định: Tất cả nhân viên tham dự hội thảo an toàn phải ký tên vào danh sách.",
    requiredKeywords: ["employees", "must"],
    minWords: 7,
    sampleEn: "All employees attending the safety workshop must sign the attendance sheet.",
    grammarTip: "Rút gọn mệnh đề quan hệ chủ động (V-ing) ngay sau danh từ.",
  },
  {
    id: "sf_83",
    group: "Vận Hành & Thông Báo",
    category: "Bảo Mật Dữ Liệu • Data confidentiality",
    scenarioVi: "Viết 1 câu cảnh báo: Việc bảo mật thông tin khách hàng là nghĩa vụ pháp lý tối cao của mọi nhân viên.",
    requiredKeywords: ["confidentiality", "client"],
    minWords: 8,
    sampleEn: "Maintaining strict client data confidentiality is a paramount legal obligation for everyone.",
    grammarTip: "Cụm 'data confidentiality' nghĩa là bảo mật dữ liệu.",
  },
  {
    id: "sf_84",
    group: "Vận Hành & Thông Báo",
    category: "Hỗ Trợ Kỹ Thuật • IT Helpdesk",
    scenarioVi: "Viết 1 câu hướng dẫn: Nếu bạn gặp sự cố kết nối mạng, vui lòng liên hệ bộ phận hỗ trợ kỹ thuật IT.",
    requiredKeywords: ["connection", "support"],
    minWords: 8,
    sampleEn: "If you experience any network connection issues, please contact the IT helpdesk immediately.",
    grammarTip: "Câu điều kiện loại 1 với sự cố kỹ thuật.",
  },
  {
    id: "sf_85",
    group: "Vận Hành & Thông Báo",
    category: "Nâng Cấp Phần Mềm • Software upgrade",
    scenarioVi: "Viết 1 câu thông báo: Phần mềm quản lý nội bộ sẽ được nâng cấp phiên bản mới vào cuối tuần này.",
    requiredKeywords: ["software", "upgrade"],
    minWords: 8,
    sampleEn: "Our internal enterprise management software will undergo a major upgrade this weekend.",
    grammarTip: "Thì Tương lai đơn với hệ thống CNTT.",
  },
  {
    id: "sf_86",
    group: "Vận Hành & Thông Báo",
    category: "Sao Lưu Dữ Liệu • Data backup",
    scenarioVi: "Viết 1 câu nhắc nhở: Hãy đảm bảo rằng tất cả dữ liệu quan trọng đã được sao lưu trước khi tắt máy.",
    requiredKeywords: ["backup", "important"],
    minWords: 8,
    sampleEn: "Please ensure that all important working files have been properly backed up.",
    grammarTip: "Hiện tại hoàn thành bị động 'have been properly backed up'.",
  },
  {
    id: "sf_87",
    group: "Vận Hành & Thông Báo",
    category: "Cơ Sở Vật Chất • Facility management",
    scenarioVi: "Viết 1 câu thông báo: Mọi yêu cầu sửa chữa cơ sở vật chất văn phòng xin vui lòng gửi về bộ phận hành chính.",
    requiredKeywords: ["facility", "repair"],
    minWords: 8,
    sampleEn: "Any office facility repair requests should be submitted directly to the administration desk.",
    grammarTip: "Động từ khuyết thiếu 'should be submitted'.",
  },
  {
    id: "sf_88",
    group: "Vận Hành & Thông Báo",
    category: "Quy Trình Khẩn Cấp • Emergency protocol",
    scenarioVi: "Viết 1 câu hướng dẫn: Trong trường hợp xảy ra hỏa hoạn, tất cả nhân viên phải tuân thủ nghiêm ngặt quy trình sơ tán.",
    requiredKeywords: ["emergency", "evacuation"],
    minWords: 8,
    sampleEn: "In the event of a fire, all personnel must strictly follow the building evacuation protocol.",
    grammarTip: "Cụm 'evacuation protocol' nghĩa là quy trình sơ tán khẩn cấp.",
  },
  {
    id: "sf_89",
    group: "Vận Hành & Thông Báo",
    category: "Quản Lý Chuỗi Cung Ứng • Supply chain logistics",
    scenarioVi: "Viết 1 câu đánh giá: Việc cải tiến logistics chuỗi cung ứng giúp chúng ta tiết kiệm 15% chi phí kho vận.",
    requiredKeywords: ["supply chain", "logistics"],
    matchAnyKeyword: true,
    minWords: 8,
    sampleEn: "Optimizing our supply chain logistics helps us save fifteen percent in warehousing costs.",
    grammarTip: "Cấu trúc 'help + O + V-bare' rất thông dụng.",
  },
  {
    id: "sf_90",
    group: "Vận Hành & Thông Báo",
    category: "Kiểm Định Thiết Bị • Equipment calibration",
    scenarioVi: "Viết 1 câu kỹ thuật: Các thiết bị đo lường trong nhà máy phải được kiểm định độ chính xác mỗi tháng một lần.",
    requiredKeywords: ["equipment", "calibration"],
    minWords: 8,
    sampleEn: "All factory measurement equipment must undergo professional calibration once every month.",
    grammarTip: "Cụm 'equipment calibration' nghĩa là kiểm định thiết bị.",
  },
  {
    id: "sf_91",
    group: "Vận Hành & Thông Báo",
    category: "Quản Lý Kho Hàng • Inventory management",
    scenarioVi: "Viết 1 câu tối ưu: Hệ thống quản lý kho hàng tự động giúp hạn chế tối đa tình trạng thất thoát hàng hóa.",
    requiredKeywords: ["inventory", "management"],
    minWords: 8,
    sampleEn: "Automated inventory management systems help minimize stock discrepancies and material loss.",
    grammarTip: "Cụm 'inventory management' nghĩa là quản lý kho hàng.",
  },
  {
    id: "sf_92",
    group: "Vận Hành & Thông Báo",
    category: "Bảo Trì Định Kỳ • Routine maintenance",
    scenarioVi: "Viết 1 câu thông báo: Dây chuyền sản xuất số 2 sẽ tạm dừng hoạt động để bảo trì định kỳ vào sáng mai.",
    requiredKeywords: ["maintenance", "production"],
    minWords: 8,
    sampleEn: "Production line number two will halt operations for routine maintenance tomorrow morning.",
    grammarTip: "Cụm 'routine maintenance' nghĩa là bảo trì định kỳ.",
  },
  {
    id: "sf_93",
    group: "Vận Hành & Thông Báo",
    category: "Xử Lý Sự Cố Mạng • Network outage",
    scenarioVi: "Viết 1 câu thông báo: Đội ngũ IT đang khẩn trương khắc phục sự cố gián đoạn mạng toàn hệ thống.",
    requiredKeywords: ["network", "outage"],
    minWords: 8,
    sampleEn: "Our IT specialists are working around the clock to resolve the unexpected network outage.",
    grammarTip: "Thì Hiện tại tiếp diễn 'are working'.",
  },
  {
    id: "sf_94",
    group: "Vận Hành & Thông Báo",
    category: "Cấp Phép Phần Mềm • Software license",
    scenarioVi: "Viết 1 câu hành chính: Bộ phận IT đã gia hạn thành công giấy phép sử dụng phần mềm đồ họa cho toàn bộ designer.",
    requiredKeywords: ["software", "license"],
    minWords: 8,
    sampleEn: "The IT department has successfully renewed the professional software licenses for all designers.",
    grammarTip: "Hiện tại hoàn thành 'has successfully renewed'.",
  },
  {
    id: "sf_95",
    group: "Vận Hành & Thông Báo",
    category: "Kiểm Tra An Ninh Mạng • Cybersecurity audit",
    scenarioVi: "Viết 1 câu cam kết: Cuộc kiểm tra an ninh mạng toàn diện sẽ được tiến hành vào cuối tuần này để bảo vệ dữ liệu.",
    requiredKeywords: ["cybersecurity", "audit"],
    minWords: 8,
    sampleEn: "A comprehensive cybersecurity audit will be conducted this weekend to protect sensitive files.",
    grammarTip: "Cụm 'cybersecurity audit' nghĩa là kiểm tra an ninh mạng.",
  },
  {
    id: "sf_96",
    group: "Vận Hành & Thông Báo",
    category: "Tài Nguyên Máy Chủ • Server resources",
    scenarioVi: "Viết 1 câu đề xuất: Do lượng truy cập tăng vọt, chúng ta cần nâng cấp tài nguyên máy chủ ngay lập tức.",
    requiredKeywords: ["server", "upgrade"],
    minWords: 8,
    sampleEn: "Due to a sudden traffic surge, we need to upgrade our cloud server resources immediately.",
    grammarTip: "Cụm 'server resources' chỉ tài nguyên máy chủ.",
  },
  {
    id: "sf_97",
    group: "Vận Hành & Thông Báo",
    category: "Chính Sách In Ấn • Printing policy",
    scenarioVi: "Viết 1 câu tiết kiệm: Để bảo vệ môi trường, xin vui lòng tuân thủ chính sách hạn chế in ấn tài liệu giấy.",
    requiredKeywords: ["printing", "paper"],
    minWords: 8,
    sampleEn: "To protect the environment, please strictly adhere to our paperless office printing policy.",
    grammarTip: "Cụm 'paperless office' nghĩa là văn phòng không giấy tờ.",
  },
  {
    id: "sf_98",
    group: "Vận Hành & Thông Báo",
    category: "Phòng Cháy Chữa Cháy • Fire safety drill",
    scenarioVi: "Viết 1 câu thông báo: Buổi diễn tập phòng cháy chữa cháy định kỳ sẽ diễn ra vào lúc 9 giờ sáng thứ Ba.",
    requiredKeywords: ["fire", "drill"],
    minWords: 8,
    sampleEn: "The mandatory annual fire safety drill is scheduled for 9 AM next Tuesday.",
    grammarTip: "Cụm 'fire safety drill' nghĩa là diễn tập phòng cháy chữa cháy.",
  },
  {
    id: "sf_99",
    group: "Vận Hành & Thông Báo",
    category: "Xử Lý Phế Liệu • Waste management",
    scenarioVi: "Viết 1 câu quy định: Hoạt động phân loại và xử lý phế liệu nhà máy phải tuân thủ nghiêm ngặt tiêu chuẩn môi trường.",
    requiredKeywords: ["waste", "environmental"],
    minWords: 8,
    sampleEn: "Factory waste management procedures must strictly comply with national environmental standards.",
    grammarTip: "Cấu trúc 'comply with' đi với danh từ chỉ tiêu chuẩn.",
  },
  {
    id: "sf_100",
    group: "Vận Hành & Thông Báo",
    category: "Tự Động Hóa Quy Trình • Process automation",
    scenarioVi: "Viết 1 câu định hướng: Việc đẩy mạnh tự động hóa quy trình nghiệp vụ sẽ là ưu tiên hàng đầu của chúng ta trong năm tới.",
    requiredKeywords: ["automation", "priority"],
    minWords: 8,
    sampleEn: "Accelerating business process automation will remain our top operational priority next year.",
    grammarTip: "Cụm 'process automation' nghĩa là tự động hóa quy trình.",
  },
];

const GROUPS = ["Tất cả", "Email Đối Tác", "Báo Cáo Tiến Độ", "Đàm Phán & Chiến Lược", "Nhân Sự & Đào Tạo", "Vận Hành & Thông Báo"];

/**
 * Milestone M14.4 + Polish: Sentence Forge Studio (100 Workplace Scenarios + Anti-Trap Grammar Rubric)
 */
export default function SentenceForgeStudio({
  isLight = false,
  hasVipAccess = false,
  onRequireVip,
  onAwardXp,
}) {
  const T = getThemeTokens(isLight);
  const [selectedGroup, setSelectedGroup] = useState("Tất cả");
  const [promptIdx, setPromptIdx] = useState(0);
  const [userSentence, setUserSentence] = useState("");
  const [evaluation, setEvaluation] = useState(null);

  const visiblePrompts = useMemo(() => {
    if (selectedGroup === "Tất cả") return WORKPLACE_PROMPTS;
    return WORKPLACE_PROMPTS.filter((p) => p.group === selectedGroup);
  }, [selectedGroup]);

  const current = visiblePrompts[promptIdx % Math.max(1, visiblePrompts.length)] || WORKPLACE_PROMPTS[0];

  const handleEvaluate = (e) => {
    e.preventDefault();
    const raw = userSentence.trim();
    if (!raw) return;
    questSfx.playTap();

    const words = raw.split(/\s+/).filter(Boolean);
    const low = raw.toLowerCase();
    const startsCapital = /^[A-Z]/.test(raw);
    const endsPunct = /[.!?]$/.test(raw);

    const matchedKeywords = current.matchAnyKeyword
      ? current.requiredKeywords.some((kw) => new RegExp(`\\b${kw}`, "i").test(low))
      : current.requiredKeywords.every((kw) => new RegExp(`\\b${kw}`, "i").test(low));

    const hitForbiddenTrap = current.forbiddenRegex ? current.forbiddenRegex.test(raw) : false;
    const lengthOk = words.length >= current.minWords;

    let score = 40;
    if (matchedKeywords) score += 35;
    if (lengthOk) score += 15;
    if (startsCapital && endsPunct) score += 10;
    if (hitForbiddenTrap) score = Math.max(45, score - 30);

    const passed = score >= 80 && !hitForbiddenTrap;
    if (passed) {
      questSfx.playComplete();
      if (typeof onAwardXp === "function") {
        onAwardXp(20, current.id);
      }
    } else {
      questSfx.playWrong();
    }

    setEvaluation({
      score,
      passed,
      matchedKeywords,
      hitForbiddenTrap,
      lengthOk,
      mechanicsOk: startsCapital && endsPunct,
    });
  };

  const handleNextPrompt = () => {
    if (!hasVipAccess && promptIdx >= 4) {
      if (typeof onRequireVip === "function") {
        onRequireVip({
          title: "Mở khóa trọn bộ 100 Tình huống Sentence Forge (VIP)",
          description: "Luyện đặt 100 câu thương mại, viết email đối tác, báo cáo tiến độ và nhận chấm bẫy ngữ pháp tự động.",
        });
      }
      return;
    }
    questSfx.playTap();
    setPromptIdx((i) => (i + 1) % visiblePrompts.length);
    setUserSentence("");
    setEvaluation(null);
  };

  return (
    <div
      style={{
        backgroundColor: T.card,
        border: `1.5px solid ${T.accentBorder}`,
        borderRadius: "16px",
        padding: "1.35rem 1.45rem",
        marginBottom: "1.5rem",
        boxShadow: T.shadow,
        display: "flex",
        flexDirection: "column",
        gap: "0.95rem",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: "0.5rem" }}>
        <span
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: "0.35rem",
            padding: "0.22rem 0.65rem",
            borderRadius: "999px",
            backgroundColor: T.accentBg,
            border: `1px solid ${T.accentBorder}`,
            color: T.accent,
            fontSize: "0.74rem",
            fontWeight: 800,
          }}
        >
          <KitIcon name="edit" size={13} />
          <span>SENTENCE FORGE · 100 TÌNH HUỐNG VIẾT CÔNG SỞ</span>
        </span>
        <span style={{ fontSize: "0.76rem", fontWeight: 700, color: T.textSecondary }}>
          Tình huống {(promptIdx % visiblePrompts.length) + 1} / {visiblePrompts.length} • {current.category}
        </span>
      </div>

      {/* Category Filter Pills */}
      <div style={{ display: "flex", flexWrap: "wrap", gap: "0.35rem" }}>
        {GROUPS.map((grp) => {
          const active = selectedGroup === grp;
          return (
            <button
              key={grp}
              type="button"
              onClick={() => {
                setSelectedGroup(grp);
                setPromptIdx(0);
                setUserSentence("");
                setEvaluation(null);
              }}
              className="ds-focusable"
              style={{
                padding: "0.28rem 0.7rem",
                borderRadius: "999px",
                border: `1px solid ${active ? T.accentBorder : T.border}`,
                backgroundColor: active ? T.accentBg : T.bgElevated,
                color: active ? T.accent : T.textSecondary,
                fontSize: "0.74rem",
                fontWeight: active ? 800 : 600,
                cursor: "pointer",
              }}
            >
              {grp}
            </button>
          );
        })}
      </div>

      <div
        style={{
          padding: "0.95rem 1.1rem",
          borderRadius: "12px",
          backgroundColor: T.bgElevated,
          border: `1px solid ${T.border}`,
          fontSize: "0.95rem",
          fontWeight: 700,
          color: T.textHeading,
          lineHeight: 1.55,
        }}
      >
        {current.scenarioVi}
      </div>

      <div style={{ display: "flex", alignItems: "center", gap: "0.45rem", flexWrap: "wrap" }}>
        <span style={{ fontSize: "0.75rem", fontWeight: 700, color: T.textMuted }}>Từ khóa cấu trúc gợi ý:</span>
        {current.requiredKeywords.map((kw) => (
          <span
            key={kw}
            style={{
              padding: "0.18rem 0.55rem",
              borderRadius: "6px",
              backgroundColor: T.card,
              border: `1px solid ${T.border}`,
              color: T.accent,
              fontSize: "0.78rem",
              fontWeight: 800,
            }}
          >
            {kw}
          </span>
        ))}
      </div>

      <form onSubmit={handleEvaluate} style={{ display: "flex", flexDirection: "column", gap: "0.65rem" }}>
        <textarea
          rows={2}
          value={userSentence}
          onChange={(e) => {
            setUserSentence(e.target.value);
            if (evaluation) setEvaluation(null);
          }}
          placeholder="Nhập câu tiếng Anh hoàn chỉnh của bạn (viết hoa đầu câu và có dấu chấm cuối câu)..."
          className="ds-focusable"
          style={{
            width: "100%",
            padding: "0.75rem 0.9rem",
            borderRadius: "10px",
            border: `1.5px solid ${T.border}`,
            backgroundColor: T.bgElevated,
            color: T.text,
            fontSize: "0.94rem",
            lineHeight: 1.5,
            resize: "vertical",
          }}
        />
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "0.5rem" }}>
          <span style={{ fontSize: "0.76rem", color: T.textMuted }}>
            {current.grammarTip}
          </span>
          <button
            type="submit"
            disabled={!userSentence.trim()}
            className="ds-focusable"
            style={{
              minHeight: "42px",
              padding: "0.5rem 1.25rem",
              borderRadius: "9px",
              border: "none",
              backgroundColor: "var(--ds-btn-primary)",
              color: "var(--ds-text-on-accent)",
              fontSize: "0.85rem",
              fontWeight: 800,
              cursor: userSentence.trim() ? "pointer" : "not-allowed",
            }}
          >
            Chấm cấu trúc câu (+20 XP)
          </button>
        </div>
      </form>

      {evaluation && (
        <div
          style={{
            padding: "0.95rem 1.1rem",
            borderRadius: "12px",
            backgroundColor: evaluation.passed ? T.successBg : T.warningBg,
            border: `1px solid ${evaluation.passed ? T.successBorder : T.warningBorder}`,
            display: "flex",
            flexDirection: "column",
            gap: "0.5rem",
          }}
        >
          <div style={{ fontSize: "0.92rem", fontWeight: 800, color: evaluation.passed ? T.success : T.warning }}>
            Điểm cấu trúc: {evaluation.score}/100 — {evaluation.passed ? "Đạt chuẩn giao tiếp công sở! (+20 XP)" : "Cần chỉnh sửa lại cấu trúc câu"}
          </div>
          {evaluation.hitForbiddenTrap && current.forbiddenHint && (
            <div style={{ fontSize: "0.82rem", fontWeight: 700, color: T.danger }}>
              ⚠️ {current.forbiddenHint}
            </div>
          )}
          <div style={{ fontSize: "0.84rem", color: T.text }}>
            <strong>Câu mẫu chuẩn bản xứ:</strong> “{current.sampleEn}”
          </div>
          <div style={{ display: "flex", justifyContent: "flex-end" }}>
            <button
              type="button"
              onClick={handleNextPrompt}
              className="ds-focusable"
              style={{
                minHeight: "40px",
                padding: "0.45rem 1.15rem",
                borderRadius: "9px",
                border: "none",
                backgroundColor: "var(--ds-btn-primary)",
                color: "var(--ds-text-on-accent)",
                fontSize: "0.83rem",
                fontWeight: 800,
                cursor: "pointer",
              }}
            >
              Tình huống tiếp theo →
            </button>
          </div>
        </div>
      )}
    </div>
  );
}