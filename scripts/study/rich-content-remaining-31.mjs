/**
 * Phase 19 — Milestone M19.3: Handcrafted 5-Layer Rich Pedagogy for the Remaining 31 Lessons
 * Completes 100% coverage (53/53 lessons) across all 12 chapters of GrammarPro.
 */

export const HANDCRAFTED_REMAINING_31 = {
  // --- CHAPTER 1: REMAINING 6 TENSES ---
  TENSE_PRES_PERF_CONT: {
    mentalModelVi:
      "Thì Hiện tại hoàn thành tiếp diễn nhấn mạnh 'QUÁ TRÌNH LIÊN TỤC KHÔNG NGỪNG NGHỈ' từ quá khứ kéo dài tới tận giây phút hiện tại (và có thể vẫn còn tiếp diễn).",
    memoryHookVi: "Thấy 'for + khoảng thời gian / all morning / since + mốc' kèm ý nhấn mạnh sự liên tục (đang làm miệt mài) → have/has been + V-ing.",
    confusionMatrix: {
      title: "Hiện tại hoàn thành vs. Hiện tại hoàn thành tiếp diễn",
      leftHeader: "Hiện tại hoàn thành (have/has + V3)",
      rightHeader: "HTHT Tiếp diễn (have/has been + V-ing)",
      rows: [
        { criterion: "Trọng tâm", left: "Nhấn mạnh KẾT QUẢ / SỐ LƯỢNG đã xong.", right: "Nhấn mạnh QUÁ TRÌNH / THỜI LƯỢNG kéo dài." },
        { criterion: "Ví dụ công sở", left: "She has written 3 proposals today.", right: "She has been writing proposals all morning." },
      ],
    },
    workplaceExamples: [
      { en: "Our R&D team has been developing this AI engine for two years.", vi: "Đội R&D của chúng tôi đã liên tục phát triển bộ máy AI này suốt 2 năm qua.", highlight: "has been developing ... for two years" },
      { en: "Clients have been requesting a mobile dashboard since January.", vi: "Khách hàng đã liên tục yêu cầu bảng điều khiển di động từ tháng Một.", highlight: "have been requesting ... since January" },
    ],
    vietnameseTraps: [
      { wrong: "I have been knowing him for five years.", right: "I have known him for five years.", whyVi: "Động từ trạng thái ('know', 'own', 'believe') không chia tiếp diễn — phải lùi về Hiện tại hoàn thành." },
    ],
  },

  TENSE_PAST_CONT: {
    mentalModelVi:
      "Thì Quá khứ tiếp diễn là 'Đoạn phim đang chạy ở quá khứ': diễn tả hành động nền đang diễn ra tại 1 giờ cụ thể quá khứ hoặc đang diễn ra thì có việc khác xen ngang.",
    memoryHookVi: "While + S + was/were V-ing (hành động nền), S + V2/ed (hành động ngắn xen ngang).",
    confusionMatrix: {
      title: "Hành động nền (was/were V-ing) vs. Hành động xen ngang (V2/ed)",
      leftHeader: "Đang diễn ra (was/were + V-ing)",
      rightHeader: "Xen ngang bất ngờ (V2/ed)",
      rows: [
        { criterion: "Ví dụ 1", left: "We were reviewing the Q2 budget", right: "when the fire alarm went off." },
        { criterion: "Ví dụ 2", left: "At 9 A.M. yesterday, she was interviewing", right: "a senior developer candidate." },
      ],
    },
    workplaceExamples: [
      { en: "At 3 P.M. yesterday, the board was discussing the merger terms.", vi: "Lúc 3 giờ chiều hôm qua, ban giám đốc đang thảo luận các điều khoản sáp nhập.", highlight: "At 3 P.M. yesterday, ... was discussing" },
      { en: "The server crashed while we were uploading the annual backup.", vi: "Máy chủ gặp sự cố trong lúc chúng tôi đang tải bản sao lưu năm lên.", highlight: "crashed while ... were uploading" },
    ],
    vietnameseTraps: [
      { wrong: "When the director arrived, we discussed the contract.", right: "When the director arrived, we were discussing the contract.", whyVi: "Hành động đang diễn ra làm nền khi sếp bước vào cần chia Quá khứ tiếp diễn ('were discussing')." },
    ],
  },

  TENSE_PAST_PERF_CONT: {
    mentalModelVi:
      "Quá khứ hoàn thành tiếp diễn nhấn mạnh 'THỜI LƯỢNG KÉO DÀI LIÊN TỤC' của một việc TRƯỚC khi một sự việc quá khứ khác xảy ra.",
    memoryHookVi: "Thấy 'for + khoảng thời gian + before/when + S + V2/ed' → had been + V-ing.",
    confusionMatrix: {
      title: "Quá khứ hoàn thành vs. QKHT Tiếp diễn",
      leftHeader: "Quá khứ hoàn thành (had + V3)",
      rightHeader: "QKHT Tiếp diễn (had been + V-ing)",
      rows: [
        { criterion: "Mục đích", left: "Việc đã hoàn tất trước 1 mốc quá khứ.", right: "Nhấn mạnh đã làm liên tục bao lâu trước mốc quá khứ." },
        { criterion: "Ví dụ", left: "He had finished the report before 5 P.M.", right: "He had been working for 10 hours before he left." },
      ],
    },
    workplaceExamples: [
      { en: "The two firms had been negotiating for months before signing the deal.", vi: "Hai công ty đã đàm phán liên tục nhiều tháng trước khi ký thỏa thuận.", highlight: "had been negotiating for months before" },
    ],
    vietnameseTraps: [
      { wrong: "She was working here for 5 years before she got promoted.", right: "She had been working here for 5 years before she got promoted.", whyVi: "Có khoảng thời gian 'for 5 years' tính trước 1 mốc quá khứ phải dùng 'had been working'." },
    ],
  },

  TENSE_NEAR_FUT: {
    mentalModelVi:
      "Tương lai gần (be going to + V) dùng cho 'KẾ HOẠCH ĐÃ CÓ Ý ĐỊNH TỪ TRƯỚC' hoặc 'DỰ ĐOÁN CÓ BẰNG CHỨNG RÕ RÀNG' ngay trước mắt.",
    memoryHookVi: "Kế hoạch đã bàn trước / Bằng chứng sờ sờ trước mắt → am/is/are going to + V nguyên mẫu.",
    confusionMatrix: {
      title: "Will vs. Be going to",
      leftHeader: "Will + V (Quyết định tức thì / Cam kết)",
      rightHeader: "Be going to + V (Kế hoạch sẵn / Có bằng chứng)",
      rows: [
        { criterion: "Quyết định", left: "I'll send you the file right now. (vừa nghĩ ra)", right: "We are going to open a branch in Da Nang. (đã lên kế hoạch)" },
      ],
    },
    workplaceExamples: [
      { en: "Our company is going to launch a green logistics program next quarter.", vi: "Công ty chúng tôi dự định ra mắt chương trình kho vận xanh vào quý tới.", highlight: "is going to launch" },
    ],
    vietnameseTraps: [
      { wrong: "We going to upgrade the CRM system next month.", right: "We are going to upgrade the CRM system next month.", whyVi: "Quên động từ 'to be' (am/is/are) trước 'going to'." },
    ],
  },

  TENSE_FUT_CONT: {
    mentalModelVi:
      "Tương lai tiếp diễn mô tả hành động 'ĐANG DIỄN RA TẠI MỘT GIỜ CỤ THỂ TRONG TƯƠNG LAI' (rất hay dùng khi hẹn lịch họp hoặc lịch công tác).",
    memoryHookVi: "Thấy 'At [giờ] tomorrow / This time next week' → will be + V-ing.",
    confusionMatrix: {
      title: "Tương lai đơn vs. Tương lai tiếp diễn",
      leftHeader: "Tương lai đơn (will + V)",
      rightHeader: "Tương lai tiếp diễn (will be + V-ing)",
      rows: [
        { criterion: "Ví dụ hẹn lịch", left: "I will fly to Tokyo tomorrow.", right: "At 10 A.M. tomorrow, I will be flying to Tokyo." },
      ],
    },
    workplaceExamples: [
      { en: "This time next week, our team will be exhibiting at the Singapore Tech Expo.", vi: "Vào giờ này tuần tới, đội chúng tôi sẽ đang trưng bày tại Triển lãm Công nghệ Singapore.", highlight: "This time next week, ... will be exhibiting" },
    ],
    vietnameseTraps: [
      { wrong: "At 2 P.M. tomorrow, I will attend the board meeting.", right: "At 2 P.M. tomorrow, I will be attending the board meeting.", whyVi: "Có mốc giờ cụ thể trong tương lai ('At 2 P.M. tomorrow') nên dùng Tương lai tiếp diễn." },
    ],
  },

  TENSE_FUT_PERF_CONT: {
    mentalModelVi:
      "Tương lai hoàn thành tiếp diễn tính 'TỔNG THỜI LƯỢNG ĐÃ LÀM LIÊN TỤC' tính đến một cột mốc trong tương lai.",
    memoryHookVi: "Thấy 'By [mốc tương lai] + for [khoảng thời gian]' → will have been + V-ing.",
    confusionMatrix: {
      title: "Tương lai hoàn thành vs. TLHT Tiếp diễn",
      leftHeader: "TLHT (will have + V3)",
      rightHeader: "TLHT Tiếp diễn (will have been + V-ing)",
      rows: [
        { criterion: "Ví dụ", left: "By June, we will have built 3 plants.", right: "By June, she will have been leading the team for 10 years." },
      ],
    },
    workplaceExamples: [
      { en: "By December, Mr. Nam will have been serving as CFO for exactly ten years.", vi: "Tính đến tháng 12, ông Nam sẽ đã đảm nhiệm vị trí CFO liên tục đúng 10 năm.", highlight: "By December, ... will have been serving ... for" },
    ],
    vietnameseTraps: [
      { wrong: "By next year, I will work here for 5 years.", right: "By next year, I will have been working here for 5 years.", whyVi: "Kết hợp 'By + mốc tương lai' và 'for + khoảng thời gian' cần dùng 'will have been + V-ing'." },
    ],
  },

  // --- CHAPTER 2 ---
  SEQ_MAIN_SUB: {
    mentalModelVi:
      "Nguyên tắc phối hợp thì giữa Mệnh đề Chính và Mệnh đề Phụ: Nếu động từ chính ở Quá khứ (said, knew, thought), động từ ở mệnh đề phụ phải 'LÙI THÌ' về quá khứ tương ứng (trừ chân lý hiển nhiên).",
    memoryHookVi: "Mệnh đề chính Quá khứ → Mệnh đề phụ lùi thì (V1 → V2 | will → would | have → had).",
    confusionMatrix: {
      title: "Mệnh đề chính Hiện tại vs. Mệnh đề chính Quá khứ",
      leftHeader: "Chính Hiện tại (says / knows)",
      rightHeader: "Chính Quá khứ (said / knew)",
      rows: [
        { criterion: "Mệnh đề phụ", left: "Chia thì tự do theo nghĩa thực tế.", right: "Bắt buộc lùi thì tương ứng về quá khứ." },
        { criterion: "Ví dụ", left: "He says the deal will close soon.", right: "He said the deal would close soon." },
      ],
    },
    workplaceExamples: [
      { en: "The supplier confirmed that the shipment would arrive by Thursday.", vi: "Nhà cung cấp xác nhận rằng lô hàng sẽ đến trước thứ Năm.", highlight: "confirmed that ... would arrive" },
    ],
    vietnameseTraps: [
      { wrong: "She told me that she will send the invoice tomorrow.", right: "She told me that she would send the invoice the next day.", whyVi: "Động từ tường thuật 'told' ở quá khứ → phải lùi 'will' thành 'would'." },
    ],
  },

  // --- CHAPTER 3: REMAINING 5 CLAUSES ---
  CLAUSE_WISH: {
    mentalModelVi:
      "Câu ước (Wish / If only) luôn thể hiện điều 'TRÁI VỚI THỰC TẾ' nên động từ phía sau luôn phải lùi 1 bậc thì so với thời điểm đang ước.",
    memoryHookVi: "Ước Hiện tại → V2 / were | Ước Quá khứ → had + V3/ed | Ước Tương lai → would + V.",
    confusionMatrix: {
      title: "3 Mốc Thời Gian Sau Wish / If Only",
      leftHeader: "Ước cho Hiện tại",
      rightHeader: "Ước cho Quá khứ (Tiếc nuối)",
      rows: [
        { criterion: "Công thức", left: "S + wish + S + V2/ed (to be dùng 'were')", right: "S + wish + S + had + V3/ed" },
        { criterion: "Ví dụ", left: "I wish we had a larger conference room.", right: "I wish we had backed up the database earlier." },
      ],
    },
    workplaceExamples: [
      { en: "The manager wished the team had conducted market research before launching.", vi: "Người quản lý ước rằng đội ngũ đã nghiên cứu thị trường trước khi ra mắt.", highlight: "wished ... had conducted" },
    ],
    vietnameseTraps: [
      { wrong: "I wish I can speak Japanese fluently.", right: "I wish I could speak Japanese fluently.", whyVi: "Sau 'wish' chỉ ước muốn trái hiện tại phải lùi 'can' thành 'could'." },
    ],
  },

  CLAUSE_PURPOSE: {
    mentalModelVi:
      "Chỉ Mục đích ('để mà') chia 2 dạng gọn: Cụm từ đi với Động từ nguyên mẫu (in order to / so as to + V) và Mệnh đề đi với S + can/could/will/would + V (so that / in order that).",
    memoryHookVi: "to / in order to / so as to + V nguyên mẫu  ≠  so that / in order that + S + can/will/would + V.",
    confusionMatrix: {
      title: "Cụm từ Mục đích vs. Mệnh đề Mục đích",
      leftHeader: "Cụm từ (+ V nguyên mẫu)",
      rightHeader: "Mệnh đề (+ S + Modal + V)",
      rows: [
        { criterion: "Khẳng định", left: "in order to / so as to + V", right: "so that / in order that + S + can/will + V" },
        { criterion: "Phủ định", left: "in order NOT to / so as NOT to + V", right: "so that + S + won't / wouldn't + V" },
      ],
    },
    workplaceExamples: [
      { en: "We upgraded the servers in order to handle peak holiday traffic.", vi: "Chúng tôi nâng cấp máy chủ nhằm xử lý lưu lượng cao điểm mùa lễ.", highlight: "in order to handle" },
      { en: "Please submit the forms early so that HR can process payroll on time.", vi: "Vui lòng nộp biểu mẫu sớm để Nhân sự kịp xử lý bảng lương đúng hạn.", highlight: "so that HR can process" },
    ],
    vietnameseTraps: [
      { wrong: "He spoke slowly in order to everyone could understand.", right: "He spoke slowly so that everyone could understand.", whyVi: "Phía sau có mệnh đề 'everyone could understand' → phải dùng 'so that', không dùng 'in order to'." },
    ],
  },

  CLAUSE_RESULT: {
    mentalModelVi:
      "Chỉ Kết quả ('quá... đến nỗi mà') xoay quanh cặp đôi kinh điển 'so ... that' (đi với Tính/Trạng từ) và 'such ... that' (đi với Cụm Danh từ), cộng thêm 'too ... to' và 'enough ... to'.",
    memoryHookVi: "so + Adj/Adv + that  ≠  such + (a/an) + Adj + Noun + that | Adj + enough + to V  ≠  enough + Noun + to V.",
    confusionMatrix: {
      title: "So ... that vs. Such ... that",
      leftHeader: "So + Adj / Adv + that",
      rightHeader: "Such + (a/an) + Adj + Noun + that",
      rows: [
        { criterion: "Ví dụ công sở", left: "The deadline was so tight that we worked overtime.", right: "It was such a tight deadline that we worked overtime." },
      ],
    },
    workplaceExamples: [
      { en: "The campaign generated such strong demand that inventory sold out in two days.", vi: "Chiến dịch tạo ra nhu cầu mạnh đến nỗi hàng tồn kho bán hết trong 2 ngày.", highlight: "such strong demand that" },
    ],
    vietnameseTraps: [
      { wrong: "It was a so complex contract that we needed legal advice.", right: "It was such a complex contract that we needed legal advice.", whyVi: "Khi có Cụm danh từ ('a complex contract'), phải dùng 'such', không dùng 'so'." },
    ],
  },

  CLAUSE_AS_IF_TIME_RATHER: {
    mentalModelVi:
      "Cấu trúc giả định đặc biệt với 'It's high time', 'Would rather + S' và 'As if / As though': khi nói về điều chưa xảy ra ở hiện tại, động từ phía sau phải lùi về Quá khứ đơn (V2/ed).",
    memoryHookVi: "It's (high) time + S + V2/ed | S1 + would rather + S2 + V2/ed (hiện tại) / had V3 (quá khứ).",
    confusionMatrix: {
      title: "Would rather (1 chủ ngữ) vs. Would rather (2 chủ ngữ)",
      leftHeader: "Cùng 1 chủ ngữ (+ V nguyên mẫu)",
      rightHeader: "Khác chủ ngữ (+ S2 + V2/ed)",
      rows: [
        { criterion: "Ví dụ", left: "I would rather work remotely today.", right: "I would rather you sent the report today." },
      ],
    },
    workplaceExamples: [
      { en: "It is high time our company modernized its legacy billing software.", vi: "Đã đến lúc công ty chúng ta hiện đại hóa phần mềm thanh toán cũ.", highlight: "It is high time ... modernized" },
    ],
    vietnameseTraps: [
      { wrong: "It's time we review the annual security policy.", right: "It's time we reviewed the annual security policy.", whyVi: "Sau 'It's time + Chủ ngữ' phải chia Quá khứ giả định ('reviewed')." },
    ],
  },

  CLAUSE_NOUN: {
    mentalModelVi:
      "Mệnh đề Danh từ (bắt đầu bằng that, what, whether, how, why...) đóng vai trò như MỘT DANH TỪ LỚN làm Chủ ngữ hoặc Tân ngữ — và luôn giữ trật tự câu trần thuật (S + V), KHÔNG đảo ngữ như câu hỏi.",
    memoryHookVi: "What / That / Whether + S + V (KHÔNG đảo trợ động từ) + Động từ chính số ít (nếu làm Chủ ngữ).",
    confusionMatrix: {
      title: "Câu hỏi trực tiếp vs. Mệnh đề Danh từ",
      leftHeader: "Câu hỏi trực tiếp (Có đảo ngữ)",
      rightHeader: "Mệnh đề Danh từ (S + V xuôi)",
      rows: [
        { criterion: "Ví dụ", left: "When does the contract expire?", right: "Please check when the contract expires." },
      ],
    },
    workplaceExamples: [
      { en: "Whether the merger succeeds depends on regulatory approval.", vi: "Liệu thương vụ sáp nhập có thành công hay không phụ thuộc vào sự phê duyệt của cơ quan quản lý.", highlight: "Whether ... succeeds depends" },
    ],
    vietnameseTraps: [
      { wrong: "Could you tell me where is the accounting office?", right: "Could you tell me where the accounting office is?", whyVi: "Trong mệnh đề danh từ gián tiếp, không đảo 'is' lên trước chủ ngữ." },
    ],
  },

  // --- CHAPTER 4: QUANTIFIERS ---
  QUANT_SOME_ANY: {
    mentalModelVi:
      "'Some' dùng cho câu khẳng định và lời mời/đề nghị lịch sự; 'Any' dùng cho câu phủ định, câu hỏi và câu khẳng định mang nghĩa 'bất kỳ cái nào'.",
    memoryHookVi: "Khẳng định & Lời mời ('Would you like some...?') → Some | Phủ định & Câu hỏi → Any.",
    confusionMatrix: {
      title: "Some vs. Any trong giao tiếp công sở",
      leftHeader: "Some",
      rightHeader: "Any",
      rows: [
        { criterion: "Câu hỏi lịch sự", left: "Would you like some coffee?", right: "Do you have any questions?" },
        { criterion: "Nghĩa 'bất kỳ'", left: "Không dùng.", right: "Contact us if you have any concerns." },
      ],
    },
    workplaceExamples: [
      { en: "Please let me know if you encounter any technical issues.", vi: "Vui lòng cho tôi biết nếu bạn gặp bất kỳ sự cố kỹ thuật nào.", highlight: "if you encounter any" },
    ],
    vietnameseTraps: [
      { wrong: "We did not receive some feedback from the client.", right: "We did not receive any feedback from the client.", whyVi: "Trong câu phủ định ('did not'), phải dùng 'any' thay vì 'some'." },
    ],
  },

  QUANT_MOST: {
    mentalModelVi:
      "Bẫy kinh điển bậc nhất trong Part 5: 'Most' đi thẳng với Danh từ chung không mạo từ, còn 'Most of' bắt buộc có từ hạn định (the / these / our / us) phía sau.",
    memoryHookVi: "Most + Noun (không the)  ≠  Most of + the / my / these + Noun  ≠  Almost + all / every / no / any.",
    confusionMatrix: {
      title: "Most vs. Most of vs. Almost",
      leftHeader: "Most / Most of",
      rightHeader: "Almost (Trạng từ = gần như)",
      rows: [
        { criterion: "Cấu trúc đúng", left: "Most employees / Most of the employees", right: "Almost all employees (KHÔNG: Almost employees)" },
      ],
    },
    workplaceExamples: [
      { en: "Most of the attendees praised the keynote speaker's practical insights.", vi: "Phần lớn người tham dự khen ngợi những góc nhìn thực tiễn của diễn giả chính.", highlight: "Most of the attendees" },
    ],
    vietnameseTraps: [
      { wrong: "Almost employees prefer flexible working hours.", right: "Most employees (hoặc Almost all employees) prefer flexible working hours.", whyVi: "'Almost' là trạng từ không đứng trực tiếp trước danh từ — phải viết 'Most employees' hoặc 'Almost all employees'." },
    ],
  },

  QUANT_MUCH_MANY: {
    mentalModelVi:
      "Phân biệt theo Danh từ đếm được số nhiều (Many / A large number of) và Danh từ không đếm được (Much / A great deal of), còn 'A lot of' dùng được cho cả hai.",
    memoryHookVi: "Đếm được số nhiều → Many / A number of (+ V số nhiều) | Không đếm được → Much / A great deal of (+ V số ít).",
    confusionMatrix: {
      title: "A number of vs. The number of (Bẫy SVA 750+)",
      leftHeader: "A number of + N(s) (Nhiều...)",
      rightHeader: "The number of + N(s) (Con số...)",
      rows: [
        { criterion: "Chia động từ", left: "Động từ SỐ NHIỀU: A number of staff are absent.", right: "Động từ SỐ ÍT: The number of applicants is rising." },
      ],
    },
    workplaceExamples: [
      { en: "A large number of enterprise clients have renewed their annual subscriptions.", vi: "Một lượng lớn khách hàng doanh nghiệp đã gia hạn gói thuê bao năm.", highlight: "A large number of ... have renewed" },
    ],
    vietnameseTraps: [
      { wrong: "The number of online orders have doubled this quarter.", right: "The number of online orders has doubled this quarter.", whyVi: "'The number of' có chủ ngữ chính là 'The number' (số ít) → chia 'has doubled'." },
    ],
  },

  QUANT_FEW_LITTLE: {
    mentalModelVi:
      "Chỉ cần nhớ 2 trục: Đếm được dùng 'Few', Không đếm được dùng 'Little'; có chữ 'a' (a few / a little) mang nghĩa TÍCH CỰC (một vài, đủ dùng), không có 'a' mang nghĩa TIÊU CỰC (rất ít, hầu như không đủ).",
    memoryHookVi: "Đếm được: (a) few + N(s) | Không đếm được: (a) little + N(không đếm được) | Có 'a' = đủ dùng, Bỏ 'a' = thiếu hụt.",
    confusionMatrix: {
      title: "A few / Few vs. A little / Little",
      leftHeader: "Tích cực (Có 'a' = một ít, đủ)",
      rightHeader: "Tiêu cực (Không 'a' = rất ít, không đủ)",
      rows: [
        { criterion: "Đếm được", left: "We have a few spots left.", right: "Few candidates met the strict criteria." },
        { criterion: "Không đếm được", left: "We still have a little budget left.", right: "There is little time left before launch." },
      ],
    },
    workplaceExamples: [
      { en: "Only a few seats remain available for the executive workshop.", vi: "Chỉ còn một vài chỗ trống cho hội thảo điều hành.", highlight: "a few seats" },
    ],
    vietnameseTraps: [
      { wrong: "We have a few information about the new supplier.", right: "We have a little information about the new supplier.", whyVi: "'information' không đếm được nên phải dùng 'a little', không dùng 'a few'." },
    ],
  },

  // --- CHAPTER 5: STYLES ---
  STYLE_PATTERNS: {
    mentalModelVi:
      "Văn phong chuyên nghiệp giúp bạn biến đổi câu linh hoạt (ví dụ đổi giữa 'spend time V-ing' và 'It takes time to V', hoặc 'prefer A to B') mà vẫn giữ nguyên ý nghĩa gốc.",
    memoryHookVi: "S + spend + time + V-ing  =  It + takes + O + time + to V | Prefer + V-ing + to + V-ing.",
    confusionMatrix: {
      title: "Spend vs. Take (Thời gian / Chi phí)",
      leftHeader: "S (Người) + spend + time + V-ing",
      rightHeader: "It + takes + (O) + time + to V",
      rows: [
        { criterion: "Ví dụ chuẩn", left: "We spent two hours auditing the sheet.", right: "It took us two hours to audit the sheet." },
      ],
    },
    workplaceExamples: [
      { en: "It takes approximately three business days to verify international wire transfers.", vi: "Mất khoảng 3 ngày làm việc để xác minh giao dịch chuyển khoản quốc tế.", highlight: "It takes ... to verify" },
    ],
    vietnameseTraps: [
      { wrong: "We spent three days to prepare the annual report.", right: "We spent three days preparing the annual report.", whyVi: "Sau 'spend + thời gian' dùng V-ing ('preparing'), không dùng 'to V'." },
    ],
  },

  STYLE_VERB_NOUN_PAIRS: {
    mentalModelVi:
      "Trong văn phong thương mại trang trọng, người bản xứ thường thay động từ đơn bằng cụm Động từ + Danh từ (như 'make a decision' thay 'decide', 'conduct a review' thay 'review') để câu văn trang trọng và rõ nghĩa hơn.",
    memoryHookVi: "decide → make a decision | complain → file a complaint | inspect → conduct an inspection | attend → be in attendance.",
    confusionMatrix: {
      title: "Động từ thường vs. Cụm Danh từ Hóa Trang Trọng",
      leftHeader: "Động từ đơn",
      rightHeader: "Cụm Động từ + Danh từ (Collocation)",
      rows: [
        { criterion: "Đề xuất", left: "suggest / propose", right: "make a suggestion / submit a proposal" },
        { criterion: "Thỏa thuận", left: "agree", right: "reach an agreement" },
      ],
    },
    workplaceExamples: [
      { en: "The board will make a final decision regarding the acquisition tomorrow.", vi: "Ban giám đốc sẽ đưa ra quyết định cuối cùng về thương vụ mua lại vào ngày mai.", highlight: "make a final decision" },
    ],
    vietnameseTraps: [
      { wrong: "We need to do a decision before Friday.", right: "We need to make a decision before Friday.", whyVi: "Collocation chuẩn là 'make a decision', không dùng 'do a decision'." },
    ],
  },

  // --- CHAPTER 6: EMPHASIS ---
  EMPH_PRONUNCIATION: {
    mentalModelVi:
      "Nhấn mạnh trong phát âm sử dụng trọng âm câu (Sentence Stress) và trợ động từ 'do/does/did' đặt ngay trước động từ nguyên mẫu để khẳng định mạnh mẽ ý kiến trong cuộc họp.",
    memoryHookVi: "Khẳng định nhấn mạnh: S + do / does / did + V nguyên mẫu (Ví dụ: 'We DO appreciate your feedback!').",
    confusionMatrix: {
      title: "Câu khẳng định thường vs. Khẳng định nhấn mạnh",
      leftHeader: "Thường",
      rightHeader: "Nhấn mạnh (Do/Does/Did + V1)",
      rows: [
        { criterion: "Ví dụ", left: "We appreciate your prompt support.", right: "We do appreciate your prompt support." },
      ],
    },
    workplaceExamples: [
      { en: "We did notify all subscribers before the maintenance window began.", vi: "Chúng tôi thực sự đã thông báo cho mọi người đăng ký trước khi đợt bảo trì bắt đầu.", highlight: "did notify" },
    ],
    vietnameseTraps: [
      { wrong: "He did sent the revised invoice yesterday.", right: "He did send the revised invoice yesterday.", whyVi: "Sau trợ động từ nhấn mạnh 'did', động từ chính phải ở dạng nguyên mẫu ('send')." },
    ],
  },

  EMPH_WRITING: {
    mentalModelVi:
      "Câu Chẻ (Cleft Sentence: 'It is/was ... that ...') và Đảo ngữ trạng từ phủ định (Never, Seldom, Not only) là vũ khí tạo điểm nhấn học thuật cực mạnh trong văn viết và đề thi Band 850+.",
    memoryHookVi: "Câu chẻ: It is/was + [Thành phần nhấn mạnh] + that/who + ... | Đảo ngữ phủ định đầu câu: Not only / Never / Seldom + Trợ ĐT + S + V.",
    confusionMatrix: {
      title: "Câu thường vs. Câu Chẻ & Đảo ngữ Nhấn mạnh",
      leftHeader: "Câu thường",
      rightHeader: "Câu Nhấn mạnh (Band 850+)",
      rows: [
        { criterion: "Câu chẻ", left: "The UX upgrade boosted retention.", right: "It was the UX upgrade that boosted retention." },
        { criterion: "Đảo ngữ", left: "We have rarely seen such growth.", right: "Rarely have we seen such growth." },
      ],
    },
    workplaceExamples: [
      { en: "Not only did the new system cut costs, but it also improved accuracy.", vi: "Hệ thống mới không chỉ cắt giảm chi phí mà còn cải thiện độ chính xác.", highlight: "Not only did ... cut" },
    ],
    vietnameseTraps: [
      { wrong: "Not only the app is fast, but it is also intuitive.", right: "Not only is the app fast, but it is also intuitive.", whyVi: "Khi 'Not only' đứng đầu câu, bắt buộc đảo trợ động từ/to be ('is') lên trước chủ ngữ." },
    ],
  },

  // --- CHAPTER 7: REMAINING 2 POS ---
  POS_NUMERALS: {
    mentalModelVi:
      "Số đếm (cardinal) dùng đo số lượng, Số thứ tự (ordinal) dùng xếp hạng & ngày tháng; đặc biệt chú ý quy tắc danh từ ghép có dấu gạch ngang luôn để số ít ('a three-day conference').",
    memoryHookVi: "Cụm số có dấu gạch ngang làm tính từ trước Danh từ → KHÔNG thêm -s (a five-year plan, a 30-minute call).",
    confusionMatrix: {
      title: "Cụm số đứng độc lập vs. Cụm số làm tính từ ghép",
      leftHeader: "Đứng độc lập (Có -s)",
      rightHeader: "Làm tính từ trước Noun (Không -s)",
      rows: [
        { criterion: "Ví dụ", left: "The warranty lasts two years.", right: "It comes with a two-year warranty." },
      ],
    },
    workplaceExamples: [
      { en: "All new hires must complete a two-week orientation program.", vi: "Mọi nhân sự mới phải hoàn thành chương trình hội nhập kéo dài 2 tuần.", highlight: "a two-week orientation program" },
    ],
    vietnameseTraps: [
      { wrong: "We signed a three-years lease for the downtown office.", right: "We signed a three-year lease for the downtown office.", whyVi: "'three-year' là tính từ ghép đứng trước danh từ 'lease' nên không thêm -s." },
    ],
  },

  POS_ARTICLES: {
    mentalModelVi:
      "Mạo từ giúp xác định Danh từ đang nói tới là 'MỘT CÁI CHUNG CHUNG' (a/an) hay 'CÁI CỤ THỂ CẢ HAI ĐỀU BIẾT' (the) — và quy tắc sống còn: Danh từ đếm được số ít không bao giờ đứng trần một mình.",
    memoryHookVi: "A/An + Danh từ đếm được số ít (nhắc lần đầu; 'an' theo ÂM nguyên âm: an hour, a university) | The + Danh từ đã xác định / So sánh nhất / Duy nhất.",
    confusionMatrix: {
      title: "Chọn A vs. An theo ÂM ĐỌC (Bẫy hay lừa)",
      leftHeader: "Dùng 'A' (Bắt đầu bằng âm phụ âm)",
      rightHeader: "Dùng 'An' (Bắt đầu bằng âm nguyên âm)",
      rows: [
        { criterion: "Ví dụ bẫy", left: "a university (/juː/), a European firm, a one-time fee", right: "an hour (/aʊ/), an honest review, an MBA degree" },
      ],
    },
    workplaceExamples: [
      { en: "The committee hired an experienced auditor to review the annual ledger.", vi: "Ủy ban đã thuê một kiểm toán viên giàu kinh nghiệm để rà soát sổ cái năm.", highlight: "The committee ... an experienced auditor" },
    ],
    vietnameseTraps: [
      { wrong: "She graduated from an university in Singapore.", right: "She graduated from a university in Singapore.", whyVi: "'university' phát âm bắt đầu bằng phụ âm /j/ nên dùng 'a', không dùng 'an'." },
    ],
  },

  // --- CHAPTER 8: WORD STUDY ---
  WORD_FORMATIONS: {
    mentalModelVi:
      "Tiền tố (Prefix) đổi NGHĨA của từ (thường tạo nghĩa trái ngược như un-, in-, dis-, re-), còn Hậu tố (Suffix) đổi TỪ LOẠI (Danh/Động/Tính/Trạng) để lắp đúng vào khung câu.",
    memoryHookVi: "Tiền tố đổi NGHĨA (re- = làm lại, un-/dis- = phủ định) | Hậu tố đổi TỪ LOẠI (-ment/-tion = N, -ize/-ify = V, -able/-ive = Adj).",
    confusionMatrix: {
      title: "Tiền tố (Prefix) vs. Hậu tố (Suffix)",
      leftHeader: "Tiền tố (Đầu từ → Đổi nghĩa)",
      rightHeader: "Hậu tố (Cuối từ → Đổi từ loại)",
      rows: [
        { criterion: "Ví dụ", left: "approve → disapprove | locate → relocate", right: "expand (V) → expansion (N) → expansive (Adj)" },
      ],
    },
    workplaceExamples: [
      { en: "The team will reorganize the warehouse layout to minimize transit delays.", vi: "Đội ngũ sẽ tổ chức lại sơ đồ kho để giảm thiểu chậm trễ trung chuyển.", highlight: "reorganize ... minimize" },
    ],
    vietnameseTraps: [
      { wrong: "The current software is very uncompatible with our devices.", right: "The current software is incompatible with our devices.", whyVi: "Tiền tố phủ định chuẩn của 'compatible' là 'in-' ('incompatible'), không phải 'un-'." },
    ],
  },

  WORD_ACRONYMS: {
    mentalModelVi:
      "Từ viết tắt (Acronyms) trong email và tài liệu công sở giúp giao tiếp ngắn gọn, nhưng cần nắm đúng nghĩa và cách dùng mạo từ 'a/an' theo âm đọc của chữ cái đầu tiên.",
    memoryHookVi: "ASAP (sớm nhất có thể) | FYI (để bạn biết) | EOD (cuối ngày) | TBD (chưa chốt) | KPI / ROI / HR / CEO.",
    confusionMatrix: {
      title: "Từ viết tắt Công sở Thông dụng",
      leftHeader: "Viết tắt",
      rightHeader: "Nghĩa đầy đủ & Cách dùng",
      rows: [
        { criterion: "EOD / COB", left: "End of Day / Close of Business", right: "Please send the draft by EOD Friday." },
        { criterion: "TBD / TBA", left: "To Be Determined / To Be Announced", right: "The conference venue is currently TBD." },
      ],
    },
    workplaceExamples: [
      { en: "Please review the attached Q3 forecast and share your feedback by EOD.", vi: "Vui lòng xem bản dự báo Q3 đính kèm và phản hồi trước cuối ngày.", highlight: "by EOD" },
    ],
    vietnameseTraps: [
      { wrong: "He holds a MBA degree from a top business school.", right: "He holds an MBA degree from a top business school.", whyVi: "Chữ 'M' đọc là /em/ (âm nguyên âm) nên phải dùng mạo từ 'an MBA'." },
    ],
  },

  WORD_IDIOMS: {
    mentalModelVi:
      "Thành ngữ công sở (Business Idioms) không thể dịch từng chữ rời rạc mà phải hiểu theo cụm nghĩa bóng — rất hay xuất hiện trong hội thoại Part 3–4 và bài đọc email Part 7.",
    memoryHookVi: "on the same page (đồng thuận) | touch base (liên hệ cập nhật) | ahead of schedule (sớm tiến độ) | in the loop (nắm thông tin).",
    confusionMatrix: {
      title: "Nghĩa đen vs. Nghĩa bóng Công sở",
      leftHeader: "Thành ngữ",
      rightHeader: "Nghĩa thực tế trong công việc",
      rows: [
        { criterion: "touch base", left: "Chạm căn cứ (nghĩa đen)", right: "Liên hệ ngắn để cập nhật tiến độ" },
        { criterion: "get the ball rolling", left: "Làm bóng lăn (nghĩa đen)", right: "Bắt đầu triển khai dự án ngay" },
      ],
    },
    workplaceExamples: [
      { en: "Let us schedule a quick call to make sure everyone is on the same page.", vi: "Hãy hẹn một cuộc gọi nhanh để đảm bảo mọi người đều hiểu thống nhất.", highlight: "on the same page" },
    ],
    vietnameseTraps: [
      { wrong: "Please keep me on the loop regarding the vendor negotiation.", right: "Please keep me in the loop regarding the vendor negotiation.", whyVi: "Thành ngữ chuẩn là 'keep someone IN the loop', không dùng 'on'." },
    ],
  },

  // --- CHAPTER 9: REPORTED SPEECH ---
  REP_CHANGES: {
    mentalModelVi:
      "Khi tường thuật lại lời người khác nói trong quá khứ, bạn làm 3 bước tự động: Đổi Đại từ theo người nghe/nói → Lùi 1 bậc Thì → Đổi Trạng từ thời gian/nơi chốn (now → then, tomorrow → the next day).",
    memoryHookVi: "Lùi thì 1 nấc: V1 → V2 | V2 → had V3 | will → would | can → could | today → that day | here → there.",
    confusionMatrix: {
      title: "Trực tiếp vs. Gián tiếp (Chuyển đổi Trạng từ)",
      leftHeader: "Trực tiếp",
      rightHeader: "Gián tiếp",
      rows: [
        { criterion: "Thời gian", left: "tomorrow / yesterday / now", right: "the next day / the previous day / then" },
        { criterion: "Chỉ định", left: "this / these / here", right: "that / those / there" },
      ],
    },
    workplaceExamples: [
      { en: "The client mentioned that they had reviewed our proposal the previous day.", vi: "Khách hàng đề cập rằng họ đã xem bản đề xuất của chúng tôi vào ngày hôm trước.", highlight: "mentioned that ... had reviewed ... the previous day" },
    ],
    vietnameseTraps: [
      { wrong: "He said me that the shipment was delayed.", right: "He told me (hoặc He said to me) that the shipment was delayed.", whyVi: "'say' không đi trực tiếp với tân ngữ người ('say me' là sai) — phải dùng 'tell + O' hoặc 'say to + O'." },
    ],
  },

  REP_TYPES: {
    mentalModelVi:
      "Tường thuật câu hỏi và câu mệnh lệnh rất hay gặp trong biên bản họp: Câu hỏi Yes/No thêm 'if/whether', câu hỏi Wh- giữ nguyên từ để hỏi (và ĐƯA VỀ TRẬT TỰ S + V), còn mệnh lệnh dùng 'asked/told + O + (not) to V'.",
    memoryHookVi: "Câu hỏi Yes/No → asked if/whether + S + V | Mệnh lệnh → asked/told/advised + O + (not) to V.",
    confusionMatrix: {
      title: "Tường thuật Câu hỏi vs. Mệnh lệnh",
      leftHeader: "Câu hỏi (if/whether/Wh- + S + V)",
      rightHeader: "Mệnh lệnh (asked/told + O + to V)",
      rows: [
        { criterion: "Ví dụ", left: "She asked whether the report was ready.", right: "She asked us to submit the report by 5 P.M." },
      ],
    },
    workplaceExamples: [
      { en: "The IT lead advised employees not to click on unverified external links.", vi: "Trưởng bộ phận IT khuyên nhân viên không bấm vào các đường link ngoài chưa xác thực.", highlight: "advised employees not to click" },
    ],
    vietnameseTraps: [
      { wrong: "He asked me did I finish the presentation.", right: "He asked me if I had finished the presentation.", whyVi: "Không dùng đảo ngữ 'did I...' trong câu hỏi gián tiếp — dùng 'if/whether + S + V'." },
    ],
  },

  // --- CHAPTER 10: PASSIVE SPECIAL ---
  PASSIVE_SPECIAL: {
    mentalModelVi:
      "Bị động đặc biệt gồm 2 cấu trúc 'vàng' trong giao tiếp công sở: Thể Nhờ vả (have/get something DONE — thuê ai làm gì) và Bị động Tường thuật ('It is reported that...' / 'S is expected to V').",
    memoryHookVi: "Thuê/nhờ làm: have / get + [Vật] + V3/ed | Dự báo/Kỳ vọng: S + be expected / scheduled / required + to V.",
    confusionMatrix: {
      title: "Thể Nhờ vả Chủ động vs. Bị động",
      leftHeader: "Nhờ NGƯỜI làm (Chủ động)",
      rightHeader: "Thuê làm VẬT gì (Bị động)",
      rows: [
        { criterion: "Have", left: "have + Người + V nguyên mẫu", right: "have + Vật + V3/ed" },
        { criterion: "Get", left: "get + Người + to V", right: "get + Vật + V3/ed" },
      ],
    },
    workplaceExamples: [
      { en: "We need to have the office air conditioning serviced before summer.", vi: "Chúng ta cần thuê bảo trì hệ thống điều hòa văn phòng trước mùa hè.", highlight: "have ... serviced" },
      { en: "Revenue is expected to grow by 18% following the product expansion.", vi: "Doanh thu được kỳ vọng tăng 18% sau đợt mở rộng sản phẩm.", highlight: "is expected to grow" },
    ],
    vietnameseTraps: [
      { wrong: "I had the technician to fix my laptop.", right: "I had the technician fix my laptop (hoặc got the technician to fix).", whyVi: "Với 'have + người', dùng động từ nguyên mẫu không 'to' ('fix'); chỉ 'get + người' mới dùng 'to V'." },
    ],
  },

  // --- CHAPTER 11: SENTENCES ---
  SENT_CLASSIFICATION_KINDS: {
    mentalModelVi:
      "Câu trong tiếng Anh chia theo cấu trúc (Câu đơn, Câu ghép dùng FANBOYS, Câu phức dùng liên từ phụ thuộc) và theo mục đích (Trần thuật, Nghi vấn, Câu hỏi đuôi Tag Question, Mệnh lệnh).",
    memoryHookVi: "Câu hỏi đuôi (Tag Question): Vế trước Khẳng định → Đuôi Phủ định (và ngược lại) | Mệnh lệnh lịch sự: Please + V nguyên mẫu.",
    confusionMatrix: {
      title: "Câu Ghép (Compound) vs. Câu Phức (Complex)",
      leftHeader: "Câu Ghép (and, but, so, or, yet)",
      rightHeader: "Câu Phức (although, because, if, when)",
      rows: [
        { criterion: "Ví dụ", left: "The budget was approved, so we started.", right: "Because the budget was approved, we started." },
      ],
    },
    workplaceExamples: [
      { en: "The client has already signed the NDA, hasn't she?", vi: "Khách hàng đã ký thỏa thuận bảo mật rồi, đúng không?", highlight: "has already signed ..., hasn't she?" },
    ],
    vietnameseTraps: [
      { wrong: "The meeting starts at 9 A.M., isn't it?", right: "The meeting starts at 9 A.M., doesn't it?", whyVi: "Động từ thường 'starts' phải mượn trợ động từ 'doesn't' cho câu hỏi đuôi, không dùng 'isn't'." },
    ],
  },

  SENT_BASIC_PATTERNS: {
    mentalModelVi:
      "Mọi câu tiếng Anh dài đến mấy cũng chỉ xoay quanh 5 bộ khung xương cốt lõi (S-V, S-V-O, S-V-C, S-V-IO-DO, S-V-O-C). Nhìn ra đúng khung xương giúp bạn đọc hiểu Part 7 nhanh gấp đôi.",
    memoryHookVi: "Xác định trục S – V – O trước; mọi cụm giới từ (in, on, of, with, for...) chỉ là phần phụ bổ nghĩa.",
    confusionMatrix: {
      title: "Khung S-V-O vs. Khung S-V-O-C (Hay ra Part 5)",
      leftHeader: "S + V + O (Động từ thường)",
      rightHeader: "S + V + O + Adj/Noun (make/keep/find/consider)",
      rows: [
        { criterion: "Ví dụ", left: "HR reviewed the application carefully.", right: "HR found the application impressive." },
      ],
    },
    workplaceExamples: [
      { en: "The new automation tool made daily reporting effortless for the sales team.", vi: "Công cụ tự động hóa mới giúp việc báo cáo hằng ngày trở nên nhẹ nhàng cho đội kinh doanh.", highlight: "made [daily reporting] [effortless]" },
    ],
    vietnameseTraps: [
      { wrong: "We consider this proposal very importantly.", right: "We consider this proposal very important.", whyVi: "Khung S + consider + O + Adj (bổ ngữ cho tân ngữ phải là Tính từ 'important', không phải trạng từ)." },
    ],
  },

  // --- CHAPTER 12: PRACTICE TEST ---
  PRACTICE_SENTENCE_TRANSFORMATION: {
    mentalModelVi:
      "Viết lại câu giữ nguyên nghĩa là bài kiểm tra tổng hợp đỉnh cao nhất: buộc bạn vận dụng nhuần nhuyễn chuyển đổi Chủ động ↔ Bị động, Trực tiếp ↔ Gián tiếp, Điều kiện ↔ Đảo ngữ và Although ↔ Despite.",
    memoryHookVi: "3 bước giải nhanh: (1) Chốt nghĩa gốc & thì động từ → (2) Nhận diện cấu trúc đích → (3) Kiểm tra lại hòa hợp S–V và giới từ.",
    confusionMatrix: {
      title: "4 Cặp Chuyển Đổi Kinh Điển Nhất",
      leftHeader: "Câu Gốc",
      rightHeader: "Câu Viết Lại Tương Đương",
      rows: [
        { criterion: "Nhượng bộ", left: "Although it rained heavily...", right: "Despite the heavy rain..." },
        { criterion: "Thời gian", left: "I last met him 2 years ago.", right: "I haven't met him for 2 years." },
      ],
    },
    workplaceExamples: [
      { en: "It has been three months since our team last updated the pricing tier.", vi: "Đã 3 tháng kể từ lần cuối đội ngũ cập nhật bảng giá (= We haven't updated the pricing tier for three months).", highlight: "It has been ... since ... last updated" },
    ],
    vietnameseTraps: [
      { wrong: "It is two years since I didn't visit the Hanoi branch.", right: "It is two years since I last visited the Hanoi branch.", whyVi: "Sau 'since' trong cấu trúc 'It is [thời gian] since...' dùng Quá khứ đơn khẳng định ('last visited'), không dùng phủ định." },
    ],
  },
};
