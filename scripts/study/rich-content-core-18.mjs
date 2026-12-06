/**
 * Phase 19 — Milestone M19.2: Handcrafted 5-Layer Rich Pedagogy for Core Grammar Lessons
 * Covers the top high-frequency TOEIC & SEO lessons beyond the 6 Chapter 1 tenses in M19.1:
 *   TENSE_FUT_PERF, SEQ_TIME_CLAUSES, CLAUSE_CONDITION, CLAUSE_CONCESSION, CLAUSE_REASON,
 *   CLAUSE_RELATIVE, POS_NOUNS, POS_PRONOUNS, POS_ADJECTIVES, POS_ADVERBS,
 *   POS_COMPARISON, POS_VERBS, POS_PREPOSITIONS, POS_CONJUNCTIONS, PASSIVE_RULES, WORD_FORMS.
 */

export const HANDCRAFTED_CORE_M19_2 = {
  TENSE_FUT_PERF: {
    mentalModelVi:
      "Thì Tương lai hoàn thành là 'Cột mốc hoàn tất trong tương lai': đứng ở một thời điểm tương lai nhìn ngược lại và khẳng định việc đó ĐÃ XONG trước mốc ấy.",
    memoryHookVi: "Thấy 'By + mốc tương lai' (by next Friday, by the end of Q4, by 2028) → will have + V3/ed.",
    confusionMatrix: {
      title: "Tương lai đơn vs. Tương lai hoàn thành",
      leftHeader: "Tương lai đơn (will + V)",
      rightHeader: "Tương lai hoàn thành (will have + V3/ed)",
      rows: [
        {
          criterion: "Trọng tâm",
          left: "Hành động sẽ xảy ra tại một thời điểm tương lai.",
          right: "Hành động sẽ HOÀN TẤT TRƯỚC một mốc tương lai.",
        },
        {
          criterion: "Dấu hiệu vàng",
          left: "tomorrow, next week, on Friday, soon",
          right: "by tomorrow, by next week, by the time + S + V1",
        },
        {
          criterion: "Ví dụ công sở",
          left: "We will submit the report on Friday.",
          right: "We will have submitted the report by Friday noon.",
        },
      ],
    },
    workplaceExamples: [
      {
        en: "By the end of this quarter, the team will have onboarded 50 enterprise clients.",
        vi: "Tính đến cuối quý này, đội ngũ sẽ đã triển khai xong cho 50 khách hàng doanh nghiệp.",
        highlight: "By the end of this quarter, ... will have onboarded",
      },
      {
        en: "By the time the CEO arrives, we will have finalized the presentation slides.",
        vi: "Vào lúc CEO đến, chúng tôi sẽ đã chốt xong bộ slide thuyết trình.",
        highlight: "By the time ... arrives, ... will have finalized",
      },
    ],
    vietnameseTraps: [
      {
        wrong: "By next month, the construction will complete the new wing.",
        right: "By next month, the construction team will have completed the new wing.",
        whyVi: "Có 'By + mốc tương lai' phải ưu tiên chia Tương lai hoàn thành ('will have completed') thay vì Tương lai đơn.",
      },
    ],
  },

  SEQ_TIME_CLAUSES: {
    mentalModelVi:
      "Trong câu có mệnh đề thời gian (when, while, before, after, as soon as, until), hai vế phải 'khớp trục thời gian': Quá khứ đi với Quá khứ, Hiện tại/Tương lai đi với Hiện tại.",
    memoryHookVi: "Quy tắc sắt: Sau 'when / as soon as / before / until' chỉ tương lai → dùng HIỆN TẠI ĐƠN (V1), cấm tuyệt đối dùng 'will'.",
    confusionMatrix: {
      title: "Phối hợp thì ở trục Tương lai vs. Trục Quá khứ",
      leftHeader: "Trục Tương lai",
      rightHeader: "Trục Quá khứ",
      rows: [
        {
          criterion: "Công thức chuẩn",
          left: "S + will V + when/as soon as + S + V1",
          right: "S + had V3 + before/by the time + S + V2",
        },
        {
          criterion: "Ví dụ thực tế",
          left: "We will ship the order as soon as payment clears.",
          right: "We had shipped the order before the storm hit.",
        },
      ],
    },
    workplaceExamples: [
      {
        en: "Please archive the invoices once the audit is complete.",
        vi: "Vui lòng lưu trữ hóa đơn ngay khi đợt kiểm toán hoàn tất.",
        highlight: "once ... is complete",
      },
      {
        en: "While the technician was upgrading the server, employees worked offline.",
        vi: "Trong khi kỹ thuật viên đang nâng cấp máy chủ, nhân viên làm việc ngoại tuyến.",
        highlight: "While ... was upgrading, ... worked",
      },
    ],
    vietnameseTraps: [
      {
        wrong: "We cannot launch the campaign until the legal team will approve it.",
        right: "We cannot launch the campaign until the legal team approves it.",
        whyVi: "Sau 'until' chỉ tương lai phải dùng Hiện tại đơn ('approves'), không dịch 'sẽ phê duyệt' thành 'will approve'.",
      },
    ],
  },

  CLAUSE_CONDITION: {
    mentalModelVi:
      "Câu Điều kiện chia 3 nấc thực tế: Loại 1 (Có thật ở hiện tại/tương lai), Loại 2 (Giả định trái hiện tại), Loại 3 (Tiếc nuối trái quá khứ) — và đặc sản đề thi điểm cao là Đảo ngữ bỏ If.",
    memoryHookVi: "Loại 1: If + V1, will V (Đảo: Should + S + V) | Loại 2: If + V2/were, would V (Đảo: Were + S...) | Loại 3: If + had V3, would have V3 (Đảo: Had + S + V3).",
    confusionMatrix: {
      title: "3 Loại Điều kiện & Dạng Đảo ngữ Ăn Điểm 850+",
      leftHeader: "Dạng có If",
      rightHeader: "Dạng Đảo ngữ (Bỏ If)",
      rows: [
        {
          criterion: "Loại 1 (Có thật)",
          left: "If you need assistance, please call ext. 402.",
          right: "Should you need assistance, please call ext. 402.",
        },
        {
          criterion: "Loại 2 (Trái HT)",
          left: "If we were in your position, we would accept.",
          right: "Were we in your position, we would accept.",
        },
        {
          criterion: "Loại 3 (Trái QK)",
          left: "If they had applied earlier, they would have won.",
          right: "Had they applied earlier, they would have won.",
        },
      ],
    },
    workplaceExamples: [
      {
        en: "Should you require any further clarification, please contact our HR desk.",
        vi: "Nếu bạn cần làm rõ thêm bất kỳ thông tin nào, vui lòng liên hệ bộ phận Nhân sự.",
        highlight: "Should you require",
      },
      {
        en: "Had the vendor delivered on time, we would not have missed the launch.",
        vi: "Giá như nhà cung cấp giao đúng hẹn, chúng ta đã không lỡ buổi ra mắt.",
        highlight: "Had ... delivered, ... would not have missed",
      },
    ],
    vietnameseTraps: [
      {
        wrong: "If the client will sign today, we offer a 10% discount.",
        right: "If the client signs today, we will offer a 10% discount.",
        whyVi: "Đặt nhầm 'will' vào mệnh đề If. Luôn nhớ: Mệnh đề If dùng V1, mệnh đề chính mới dùng 'will'.",
      },
    ],
  },

  CLAUSE_CONCESSION: {
    mentalModelVi:
      "Nhượng bộ diễn tả 2 vế trái ngược nhau ('Mặc dù... nhưng...'). Chìa khóa ăn điểm 100% là nhìn ngay sau chỗ trống: có Cụm danh từ/V-ing → Giới từ; có Chủ ngữ + Động từ → Liên từ.",
    memoryHookVi: "Although / Even though / Though + S + V  ≠  Despite / In spite of + Noun / V-ing (KHÔNG BAO GIỜ dùng 'Although ... but ...').",
    confusionMatrix: {
      title: "Although / Even though vs. Despite / In spite of",
      leftHeader: "Liên từ (+ Mệnh đề S + V)",
      rightHeader: "Giới từ (+ Cụm danh từ / V-ing)",
      rows: [
        {
          criterion: "Từ khóa",
          left: "Although, Though, Even though",
          right: "Despite, In spite of",
        },
        {
          criterion: "Ví dụ đối chiếu",
          left: "Although the budget was tight, the event succeeded.",
          right: "Despite the tight budget, the event succeeded.",
        },
      ],
    },
    workplaceExamples: [
      {
        en: "Despite facing supply chain delays, the factory met its annual quota.",
        vi: "Mặc dù đối mặt với sự chậm trễ chuỗi cung ứng, nhà máy vẫn đạt chỉ tiêu năm.",
        highlight: "Despite facing",
      },
      {
        en: "Even though the software is expensive, it cuts manual work in half.",
        vi: "Mặc dù phần mềm đắt, nó cắt giảm một nửa khối lượng việc thủ công.",
        highlight: "Even though ... is",
      },
    ],
    vietnameseTraps: [
      {
        wrong: "Although the traffic was heavy, but he arrived on time.",
        right: "Although the traffic was heavy, he arrived on time.",
        whyVi: "Bẫy dịch từng từ từ tiếng Việt ('Mặc dù... nhưng...'): Trong tiếng Anh, đã có 'Although' thì CẤM dùng 'but'.",
      },
      {
        wrong: "Despite of the rain, the outdoor exhibition remained open.",
        right: "Despite the rain, the outdoor exhibition remained open.",
        whyVi: "'Despite' KHÔNG đi kèm 'of'. Chỉ có 'In spite of' mới có 'of'.",
      },
    ],
  },

  CLAUSE_REASON: {
    mentalModelVi:
      "Giống hệt nguyên tắc của Nhượng bộ: Chỉ lý do cũng chia làm 2 phe rõ rệt — Phe Liên từ đi với Mệnh đề (S + V) và Phe Giới từ đi với Cụm danh từ / V-ing.",
    memoryHookVi: "Because / Since / As / Now that + S + V  ≠  Because of / Due to / Owing to / Thanks to + Noun / V-ing.",
    confusionMatrix: {
      title: "Because / Since vs. Because of / Due to",
      leftHeader: "Liên từ (+ S + V)",
      rightHeader: "Giới từ (+ Cụm danh từ / V-ing)",
      rows: [
        {
          criterion: "Từ khóa",
          left: "Because, Since, As, Now that",
          right: "Because of, Due to, Owing to, On account of",
        },
        {
          criterion: "Ví dụ công sở",
          left: "The flight was delayed because visibility was poor.",
          right: "The flight was delayed due to poor visibility.",
        },
      ],
    },
    workplaceExamples: [
      {
        en: "Owing to rising raw material costs, we must adjust our retail prices.",
        vi: "Do chi phí nguyên liệu thô tăng cao, chúng tôi buộc phải điều chỉnh giá bán lẻ.",
        highlight: "Owing to rising raw material costs",
      },
      {
        en: "Since the conference room is booked, let us move to the lounge.",
        vi: "Vì phòng họp đã được đặt trước, chúng ta hãy chuyển sang khu vực sảnh.",
        highlight: "Since ... is booked",
      },
    ],
    vietnameseTraps: [
      {
        wrong: "Because the server outage, all online orders were paused.",
        right: "Because of the server outage, all online orders were paused.",
        whyVi: "'the server outage' là Cụm danh từ (không có động từ chia thì), phải dùng 'Because of' hoặc 'Due to'.",
      },
    ],
  },

  CLAUSE_RELATIVE: {
    mentalModelVi:
      "Mệnh đề Quan hệ giống như 'Nhãn dán giải thích thêm' đứng ngay sau một Danh từ. Chọn đại từ nào phụ thuộc vào 2 câu hỏi: Danh từ trước là Người hay Vật? Và sau chỗ trống thiếu Chủ ngữ, Tân ngữ hay Sở hữu?",
    memoryHookVi: "Người + who + V | Vật + which | Danh từ + whose + Danh từ (sở hữu) | Sau dấu phẩy CẤM dùng 'that'.",
    confusionMatrix: {
      title: "Chọn nhanh Đại từ Quan hệ & Rút gọn",
      leftHeader: "Dạng đầy đủ",
      rightHeader: "Dạng rút gọn (Hay ra Part 5–6)",
      rows: [
        {
          criterion: "Chủ động",
          left: "Employees who attend the seminar...",
          right: "Employees attending the seminar... (V-ing)",
        },
        {
          criterion: "Bị động",
          left: "The report which was submitted yesterday...",
          right: "The report submitted yesterday... (V3/ed)",
        },
        {
          criterion: "Sở hữu",
          left: "A firm whose headquarters are in Seoul...",
          right: "Luôn giữ nguyên 'whose + Noun' (không rút gọn).",
        },
      ],
    },
    workplaceExamples: [
      {
        en: "We are looking for a designer whose portfolio demonstrates strong UX skills.",
        vi: "Chúng tôi đang tìm một nhà thiết kế có hồ sơ năng lực thể hiện kỹ năng UX vững.",
        highlight: "whose portfolio",
      },
      {
        en: "All parcels delivered after 5 P.M. will be processed the next morning.",
        vi: "Mọi bưu kiện được giao sau 5 giờ chiều sẽ được xử lý vào sáng hôm sau.",
        highlight: "delivered after 5 P.M.",
      },
    ],
    vietnameseTraps: [
      {
        wrong: "Mr. Park, that manages the Busan branch, is retiring next month.",
        right: "Mr. Park, who manages the Busan branch, is retiring next month.",
        whyVi: "Trong mệnh đề quan hệ không xác định (có dấu phẩy), TUYỆT ĐỐI không dùng 'that'.",
      },
    ],
  },

  POS_NOUNS: {
    mentalModelVi:
      "Danh từ là 'Nhân vật chính' làm Chủ ngữ hoặc Tân ngữ trong câu. Trong bài thi, 90% câu Danh từ được giải trong 5 giây bằng cách nhìn từ đứng NGAY TRƯỚC chỗ trống (mạo từ, tính từ sở hữu, giới từ) và kiểm tra hòa hợp S–V.",
    memoryHookVi: "Sau a/an/the, my/his/their, tính từ, hoặc giới từ → chọn Danh từ (-tion, -ment, -ity, -ance, -er/-or). Gạch bỏ cụm 'of + N' để chia động từ theo Danh từ đầu cụm.",
    confusionMatrix: {
      title: "Bẫy Danh từ Chỉ Người vs. Chỉ Vật/Hành Động",
      leftHeader: "Danh từ Chỉ Người (-er/-or/-ant/-ee)",
      rightHeader: "Danh từ Chỉ Vật/Quá Trình (-tion/-ment)",
      rows: [
        {
          criterion: "Ứng tuyển",
          left: "applicant (ứng viên)",
          right: "application (đơn ứng tuyển)",
        },
        {
          criterion: "Đại diện",
          left: "representative (người đại diện)",
          right: "representation (sự đại diện)",
        },
        {
          criterion: "Khách hàng/Người dùng",
          left: "subscriber (người đăng ký)",
          right: "subscription (gói đăng ký)",
        },
      ],
    },
    workplaceExamples: [
      {
        en: "The expansion of our regional warehouses requires additional funding.",
        vi: "Việc mở rộng các kho hàng khu vực đòi hỏi thêm nguồn vốn.",
        highlight: "The expansion ... requires",
      },
      {
        en: "Every applicant must submit a portfolio prior to the interview.",
        vi: "Mỗi ứng viên phải nộp hồ sơ năng lực trước buổi phỏng vấn.",
        highlight: "Every applicant",
      },
    ],
    vietnameseTraps: [
      {
        wrong: "We received many useful informations from the client survey.",
        right: "We received a lot of useful information from the client survey.",
        whyVi: "'information', 'equipment', 'advice', 'furniture' là danh từ KHÔNG đếm được → không thêm -s và không dùng 'many'.",
      },
    ],
  },

  POS_PRONOUNS: {
    mentalModelVi:
      "Đại từ thay thế cho Danh từ để tránh lặp từ. Chỉ cần xác định vị trí chỗ trống trong câu (Làm Chủ ngữ? Tân ngữ? Đứng trước Danh từ? Hay tự tác động lên chính mình?) là chọn trúng ngay 100%.",
    memoryHookVi: "Trước V → Chủ ngữ (he/they) | Sau V/giới từ → Tân ngữ (him/them) | Trước Noun → Tính từ sở hữu (his/their) | Chủ ngữ = Tân ngữ → Phản thân (himself/themselves).",
    confusionMatrix: {
      title: "Tính từ sở hữu vs. Đại từ sở hữu vs. Phản thân",
      leftHeader: "Trước Danh từ (his / their / our)",
      rightHeader: "Đứng độc lập (his / theirs / themselves)",
      rows: [
        {
          criterion: "Cách dùng",
          left: "Bắt buộc có Danh từ theo sau: 'their proposal'.",
          right: "Không có Danh từ sau: 'theirs' (= their proposal) hoặc 'by themselves'.",
        },
        {
          criterion: "Ví dụ công sở",
          left: "Please review our updated safety guidelines.",
          right: "Your budget is tighter than ours.",
        },
      ],
    },
    workplaceExamples: [
      {
        en: "The director introduced herself before presenting the annual roadmap.",
        vi: "Nữ giám đốc tự giới thiệu bản thân trước khi trình bày lộ trình năm.",
        highlight: "introduced herself",
      },
      {
        en: "Employees are responsible for renewing their own security badges.",
        vi: "Nhân viên tự chịu trách nhiệm gia hạn thẻ an ninh của chính mình.",
        highlight: "their own",
      },
    ],
    vietnameseTraps: [
      {
        wrong: "The manager asked me and he to prepare the slides.",
        right: "The manager asked him and me to prepare the slides.",
        whyVi: "Sau động từ 'asked' phải dùng đại từ Tân ngữ ('him and me'), không dùng đại từ chủ ngữ 'he'.",
      },
    ],
  },

  POS_ADJECTIVES: {
    mentalModelVi:
      "Tính từ là 'Áo khoác mô tả' cho Danh từ. Nó chỉ đứng ở 2 chỗ chính: ngay TRƯỚC Danh từ (Adj + N) hoặc ngay SAU Động từ nối (be, remain, seem, become, keep/make + O + Adj).",
    memoryHookVi: "Gặp be / remain / seem / become / keep + O + ___ → chọn TÍNH TỪ (nhớ bẫy tính từ đuôi -ly: costly, timely, friendly, likely).",
    confusionMatrix: {
      title: "Tính từ đuôi -ing vs. Tính từ đuôi -ed",
      leftHeader: "Đuôi -ing (Gây ra tính chất/cảm xúc)",
      rightHeader: "Đuôi -ed (Chịu tác động/Cảm thấy)",
      rows: [
        {
          criterion: "Ví dụ 1",
          left: "a satisfying result (kết quả làm hài lòng)",
          right: "a satisfied customer (khách hàng cảm thấy hài lòng)",
        },
        {
          criterion: "Ví dụ 2",
          left: "a demanding schedule (lịch trình đòi hỏi cao)",
          right: "an experienced analyst (nhà phân tích giàu kinh nghiệm)",
        },
      ],
    },
    workplaceExamples: [
      {
        en: "Clear communication keeps all stakeholders informed and aligned.",
        vi: "Giao tiếp rõ ràng giúp mọi bên liên quan luôn nắm thông tin và đồng thuận.",
        highlight: "keeps ... informed",
      },
      {
        en: "We appreciate your timely response to our urgent invoice inquiry.",
        vi: "Chúng tôi đánh giá cao phản hồi kịp thời của bạn cho yêu cầu hóa đơn khẩn.",
        highlight: "timely response",
      },
    ],
    vietnameseTraps: [
      {
        wrong: "The new workflow system looks very efficiently.",
        right: "The new workflow system looks very efficient.",
        whyVi: "'look' (trông có vẻ) là Động từ nối (Linking Verb) → theo sau phải là Tính từ ('efficient'), không dùng trạng từ '-ly'.",
      },
    ],
  },

  POS_ADVERBS: {
    mentalModelVi:
      "Trạng từ là 'Gia vị bổ nghĩa' cho mọi thứ TRỪ Danh từ: nó bổ nghĩa cho Động từ thường, Tính từ, Phân từ (V-ing/V3) hoặc cả câu khi đứng đầu câu trước dấu phẩy.",
    memoryHookVi: "Giữa Trợ động từ & Động từ chính (will / have / be + ___ + V3/V-ing) → 95% điền TRẠNG TỪ (-ly). Cẩn thận cặp bẫy: hard ≠ hardly, late ≠ lately, high ≠ highly.",
    confusionMatrix: {
      title: "Cặp Trạng từ Đổi Nghĩa Khi Thêm -ly (Bẫy 750+)",
      leftHeader: "Không -ly",
      rightHeader: "Có -ly (Nghĩa khác hẳn)",
      rows: [
        {
          criterion: "hard / hardly",
          left: "work hard (làm việc chăm chỉ)",
          right: "hardly ever (hầu như không bao giờ)",
        },
        {
          criterion: "late / lately",
          left: "arrive late (đến muộn)",
          right: "lately = recently (gần đây)",
        },
        {
          criterion: "high / highly",
          left: "fly high (bay cao — vật lý)",
          right: "highly recommended (rất được khuyên dùng)",
        },
      ],
    },
    workplaceExamples: [
      {
        en: "The new policy has significantly reduced administrative processing times.",
        vi: "Chính sách mới đã giảm đáng kể thời gian xử lý hành chính.",
        highlight: "has significantly reduced",
      },
      {
        en: "Surprisingly, online sales outperformed physical stores in Q2.",
        vi: "Đáng ngạc nhiên là doanh số trực tuyến đã vượt qua cửa hàng vật lý trong Q2.",
        highlight: "Surprisingly,",
      },
    ],
    vietnameseTraps: [
      {
        wrong: "She speaks English very fluent in client meetings.",
        right: "She speaks English very fluently in client meetings.",
        whyVi: "Bổ nghĩa cho động từ thường 'speaks' phải dùng Trạng từ ('fluently'), không dùng tính từ 'fluent'.",
      },
    ],
  },

  POS_COMPARISON: {
    mentalModelVi:
      "So sánh giúp đặt 2 hay nhiều đối tượng lên bàn cân: So sánh hơn đi với 'than', So sánh nhất đi với 'the ... in/of', và để nhấn mạnh mức độ hơn thì dùng 'much / far / significantly' (KHÔNG dùng 'very').",
    memoryHookVi: "Nhấn mạnh so sánh hơn: much / far / even / significantly + more Adj / Adj-er (CẤM: very more / very better).",
    confusionMatrix: {
      title: "Từ Nhấn Mạnh So Sánh Hơn (Bẫy hay ra thi)",
      leftHeader: "Dùng ĐÚNG với So sánh hơn",
      rightHeader: "Dùng SAI với So sánh hơn",
      rows: [
        {
          criterion: "Từ nhấn mạnh",
          left: "much, far, a lot, significantly, slightly",
          right: "very, so, too, quite",
        },
        {
          criterion: "Ví dụ chuẩn",
          left: "This model is significantly faster than the old one.",
          right: "SAI: This model is very faster than the old one.",
        },
      ],
    },
    workplaceExamples: [
      {
        en: "Our cloud platform is far more reliable than legacy on-premise servers.",
        vi: "Nền tảng đám mây của chúng tôi ổn định hơn nhiều so với máy chủ cũ tại chỗ.",
        highlight: "far more reliable than",
      },
      {
        en: "The earlier you register for the summit, the greater the discount you receive.",
        vi: "Bạn đăng ký hội nghị càng sớm, mức chiết khấu bạn nhận được càng lớn.",
        highlight: "The earlier ..., the greater ...",
      },
    ],
    vietnameseTraps: [
      {
        wrong: "This proposal is more better than the previous draft.",
        right: "This proposal is much better than the previous draft.",
        whyVi: "Lỗi so sánh kép thừa từ: 'better' đã là so sánh hơn, không thêm 'more' phía trước.",
      },
    ],
  },

  POS_VERBS: {
    mentalModelVi:
      "Mỗi mệnh đề chỉ có ĐÚNG 1 Động từ chia thì chính (Finite Verb). Nếu câu đã có động từ chính rồi, động từ thứ 2 bắt buộc phải biến hình thành To-V, V-ing hoặc Phân từ (V3/ed).",
    memoryHookVi: "Sau Giới từ (in, on, of, by, for, without) → 100% V-ing | Sau Động từ chỉ mục đích/kế hoạch (decide, plan, agree, expect, fail) → To-V.",
    confusionMatrix: {
      title: "Nhóm Động từ theo sau bởi To-V vs. V-ing",
      leftHeader: "Theo sau là To-V (Hướng tới tương lai)",
      rightHeader: "Theo sau là V-ing (Hành động/Kinh nghiệm)",
      rows: [
        {
          criterion: "Động từ vàng",
          left: "agree, decide, expect, plan, refuse, afford, offer",
          right: "avoid, consider, enjoy, finish, postpone, recommend, suggest",
        },
        {
          criterion: "Ví dụ công sở",
          left: "We agreed to extend the contract by 6 months.",
          right: "The board considered postponing the product launch.",
        },
      ],
    },
    workplaceExamples: [
      {
        en: "We look forward to welcoming you at the annual leadership forum.",
        vi: "Chúng tôi mong đợi được chào đón bạn tại diễn đàn lãnh đạo thường niên.",
        highlight: "look forward to welcoming",
      },
      {
        en: "The committee decided to allocate more resources to R&D.",
        vi: "Ủy ban đã quyết định phân bổ thêm nguồn lực cho mảng R&D.",
        highlight: "decided to allocate",
      },
    ],
    vietnameseTraps: [
      {
        wrong: "I look forward to hear from you soon.",
        right: "I look forward to hearing from you soon.",
        whyVi: "'to' trong 'look forward to' là Giới từ (không phải To-V), nên bắt buộc đi với V-ing ('hearing').",
      },
    ],
  },

  POS_PREPOSITIONS: {
    mentalModelVi:
      "Giới từ là 'Keo dán' nối Danh từ/V-ing vào câu để chỉ thời gian, nơi chốn hoặc mối quan hệ. Trong đề thi, hãy nắm chắc các cặp giới từ hay bị nhầm nghĩa (by vs. until, during vs. while, within vs. throughout).",
    memoryHookVi: "by + mốc = TRƯỚC hạn chót (nộp 1 lần) | until + mốc = KÉO DÀI liên tục đến mốc đó | within + khoảng = TRONG VÒNG (within 5 days).",
    confusionMatrix: {
      title: "Cặp Giới từ Thời gian Kinh Điển (By vs. Until)",
      leftHeader: "By (Hạn chót — 1 hành động hoàn tất)",
      rightHeader: "Until (Kéo dài liên tục đến mốc)",
      rows: [
        {
          criterion: "Ví dụ chuẩn",
          left: "Submit your expense form by Friday.",
          right: "The office will remain open until 8 P.M.",
        },
        {
          criterion: "Trong khoảng",
          left: "within 3 business days (trong vòng 3 ngày)",
          right: "throughout the year (xuyên suốt cả năm)",
        },
      ],
    },
    workplaceExamples: [
      {
        en: "All reimbursement requests must be submitted by the end of the month.",
        vi: "Mọi yêu cầu hoàn ứng phải được nộp trước cuối tháng.",
        highlight: "by the end of the month",
      },
      {
        en: "The customer service hotline operates throughout the holiday season.",
        vi: "Đường dây nóng chăm sóc khách hàng hoạt động xuyên suốt mùa lễ.",
        highlight: "throughout the holiday season",
      },
    ],
    vietnameseTraps: [
      {
        wrong: "Please send me the revised contract until 5 P.M. today.",
        right: "Please send me the revised contract by 5 P.M. today.",
        whyVi: "Gửi hợp đồng là hành động hoàn tất 1 lần trước hạn chót → dùng 'by', không dùng 'until'.",
      },
    ],
  },

  POS_CONJUNCTIONS: {
    mentalModelVi:
      "Liên từ là 'Cầu nối' ghép 2 mệnh đề hoặc 2 thành phần song song. Đặc sản ăn điểm nhanh nhất là Liên từ Tương quan (bắt cặp cố định) và Trạng từ liên kết đứng sau dấu chấm/chấm phẩy.",
    memoryHookVi: "Bắt cặp 1 giây: both...and | either...or | neither...nor | not only...but also | whether...or.",
    confusionMatrix: {
      title: "Liên từ Kết hợp vs. Trạng từ Liên kết (Dấu câu)",
      leftHeader: "Liên từ (but, so, although)",
      rightHeader: "Trạng từ liên kết (however, therefore, moreover)",
      rows: [
        {
          criterion: "Dấu câu chuẩn",
          left: "Mệnh đề 1, but/so Mệnh đề 2.",
          right: "Mệnh đề 1. However, Mệnh đề 2. (hoặc ; however,)",
        },
        {
          criterion: "Ví dụ công sở",
          left: "The price was high, so we negotiated a discount.",
          right: "The price was high; therefore, we negotiated a discount.",
        },
      ],
    },
    workplaceExamples: [
      {
        en: "Neither the marketing lead nor the sales agents were notified of the change.",
        vi: "Cả trưởng nhóm marketing lẫn các nhân viên kinh doanh đều không được báo về sự thay đổi.",
        highlight: "Neither ... nor ... were",
      },
      {
        en: "The prototype passed all stress tests; however, mass production is delayed.",
        vi: "Bản mẫu đã vượt qua mọi bài kiểm tra sức bền; tuy nhiên, sản xuất hàng loạt bị lùi lại.",
        highlight: "; however,",
      },
    ],
    vietnameseTraps: [
      {
        wrong: "Both the manager or the assistant will attend the expo.",
        right: "Both the manager and the assistant will attend the expo.",
        whyVi: "'Both' luôn bắt cặp cố định với 'and', không đi với 'or'.",
      },
    ],
  },

  PASSIVE_RULES: {
    mentalModelVi:
      "Câu Bị động dùng khi Chủ ngữ CHỊU tác động của hành động (be + V3/ed). Mẹo giải Part 5 trong 3 giây: nhìn ngay sau chỗ trống — nếu là ngoại động từ mà KHÔNG có Tân ngữ danh từ phía sau (thường gặp giới từ by/in/at/to hoặc hết câu) → 95% là Bị động.",
    memoryHookVi: "Ngoại động từ + KHÔNG có Tân ngữ phía sau → chia BỊ ĐỘNG (be + V3/ed). Có Tân ngữ danh từ phía sau → chia CHỦ ĐỘNG.",
    confusionMatrix: {
      title: "Nhận diện Chủ động vs. Bị động trong 3 giây",
      leftHeader: "Chủ động (Có Tân ngữ phía sau)",
      rightHeader: "Bị động (Không có Tân ngữ / Gặp giới từ)",
      rows: [
        {
          criterion: "Ví dụ 1",
          left: "The team will review [the proposal] tomorrow.",
          right: "The proposal will be reviewed [by the team].",
        },
        {
          criterion: "Ví dụ 2",
          left: "HR has updated [the employee handbook].",
          right: "The employee handbook has been updated [recently].",
        },
      ],
    },
    workplaceExamples: [
      {
        en: "All confidential files must be stored on the encrypted company server.",
        vi: "Mọi tệp tin bảo mật phải được lưu trữ trên máy chủ mã hóa của công ty.",
        highlight: "must be stored on",
      },
      {
        en: "The quarterly financial audit is being conducted by an external firm.",
        vi: "Đợt kiểm toán tài chính hàng quý đang được thực hiện bởi một công ty bên ngoài.",
        highlight: "is being conducted by",
      },
    ],
    vietnameseTraps: [
      {
        wrong: "The new branch will open by the regional director next Monday.",
        right: "The new branch will be opened by the regional director next Monday.",
        whyVi: "Có 'by the regional director' chỉ tác nhân thực hiện → bắt buộc chia Bị động ('will be opened').",
      },
    ],
  },

  WORD_FORMS: {
    mentalModelVi:
      "Dạng bài Word Forms (Từ loại) chiếm tới 25–30% câu hỏi Part 5 và là phần dễ ăn điểm tối đa nhất. Bạn không cần dịch hết câu — chỉ cần nhìn 2 từ liền trước và liền sau chỗ trống để chốt đúng khung vị trí.",
    memoryHookVi: "Khung vàng: [Mạo từ / Sở hữu] + [Trạng từ] + [Tính từ] + [DANH TỪ CHÍNH].",
    confusionMatrix: {
      title: "Bộ 4 Hậu tố Nhận Diện Nhanh (1 Giây)",
      leftHeader: "Từ loại",
      rightHeader: "Hậu tố đặc trưng hay ra thi",
      rows: [
        {
          criterion: "Danh từ (N)",
          left: "Sau a/an/the, tính từ, giới từ",
          right: "-tion, -sion, -ment, -ity, -ance/-ence, -ship, -er/-or",
        },
        {
          criterion: "Tính từ (Adj)",
          left: "Trước N, sau be/remain/seem",
          right: "-able/-ible, -ive, -ous, -al, -ful, -ic, -ent/-ant",
        },
        {
          criterion: "Trạng từ (Adv)",
          left: "Trước Adj/V3, sau V thường, đầu câu",
          right: "-ly (significantly, efficiently, promptly)",
        },
      ],
    },
    workplaceExamples: [
      {
        en: "Our company offers a highly competitive compensation package.",
        vi: "Công ty chúng tôi cung cấp gói đãi ngộ có tính cạnh tranh cao.",
        highlight: "a [highly] [competitive] [compensation package]",
      },
      {
        en: "The technician successfully resolved the network configuration issue.",
        vi: "Kỹ thuật viên đã giải quyết thành công sự cố cấu hình mạng.",
        highlight: "successfully resolved",
      },
    ],
    vietnameseTraps: [
      {
        wrong: "We need to make a quickly decision before the deadline.",
        right: "We need to make a quick decision before the deadline.",
        whyVi: "Giữa mạo từ 'a' và danh từ 'decision' phải là Tính từ ('quick'), không dùng trạng từ 'quickly'.",
      },
    ],
  },
};
