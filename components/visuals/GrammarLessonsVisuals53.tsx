import React, { useId } from 'react';

/**
 * ============================================================================
 * GRAMMARPRO.IO.VN — 53 ANIMATED SVG DIAGRAMS FOR ALL 53 GRAMMAR LESSONS
 * ============================================================================
 * Complete lesson-level visual library for /ngu-phap/[slug] (12 topics, 53 lessons).
 * - Zero external dependencies, collision-free gradients via React useId()
 * - Light & Dark theme support + smart Vietnamese slug/title auto-resolver
 */

export type GrammarLessonVisualId =
  | 'g01-sv'
  | 'g02-svo'
  | 'g03-svc'
  | 'g04-svoo'
  | 'g05-svoc'
  | 'g06-present-simple-cont'
  | 'g07-past-simple-cont'
  | 'g08-present-perfect'
  | 'g09-past-perfect'
  | 'g10-future-simple-near'
  | 'g11-future-perfect-cont'
  | 'g12-nouns'
  | 'g13-pronouns'
  | 'g14-adjectives'
  | 'g15-adverbs'
  | 'g16-modals'
  | 'g17-articles-determiners'
  | 'g18-sva-basic'
  | 'g19-sva-indefinite'
  | 'g20-sva-correlative'
  | 'g21-sva-number-amount'
  | 'g22-passive-basic'
  | 'g23-passive-modal'
  | 'g24-passive-reporting'
  | 'g25-causative'
  | 'g26-rel-pronouns'
  | 'g27-rel-defining'
  | 'g28-rel-prep'
  | 'g29-rel-reduced'
  | 'g30-cond-01'
  | 'g31-cond-2'
  | 'g32-cond-3'
  | 'g33-cond-mixed'
  | 'g34-cond-inversion'
  | 'g35-comp-equal'
  | 'g36-comp-comparative'
  | 'g37-comp-superlative'
  | 'g38-comp-double'
  | 'g39-gerund'
  | 'g40-infinitive'
  | 'g41-both-meaning'
  | 'g42-participle-clauses'
  | 'g43-conj-coordinating'
  | 'g44-conj-subordinating'
  | 'g45-prep-time-place'
  | 'g46-conj-vs-prep-trap'
  | 'g47-reported-statements'
  | 'g48-reported-questions'
  | 'g49-subjunctive'
  | 'g50-wish-if-only'
  | 'g51-phrasal-verbs'
  | 'g52-business-idioms'
  | 'g53-inversion-cleft';

export interface GrammarLessonMeta {
  id: GrammarLessonVisualId;
  topicNum: number;
  topic: string;
  slug: string;
  title: string;
  formula: string;
  keywords: string[];
}

export const GRAMMAR_LESSONS_META: Record<GrammarLessonVisualId, GrammarLessonMeta> = {
  'g01-sv': {
    id: 'g01-sv',
    topicNum: 1,
    topic: "1. Các mẫu câu cơ bản",
    slug: 'mau-cau-s-v',
    title: "Mẫu câu S + V (Nội động từ)",
    formula: "S + V (intransitive)",
    keywords: ["noi dong tu", "intransitive", "s v"],
  },
  'g02-svo': {
    id: 'g02-svo',
    topicNum: 1,
    topic: "1. Các mẫu câu cơ bản",
    slug: 'mau-cau-s-v-o',
    title: "Mẫu câu S + V + O (Ngoại động từ)",
    formula: "S + V (transitive) + O",
    keywords: ["ngoai dong tu", "transitive", "s v o", "cac mau cau co ban"],
  },
  'g03-svc': {
    id: 'g03-svc',
    topicNum: 1,
    topic: "1. Các mẫu câu cơ bản",
    slug: 'mau-cau-s-v-c',
    title: "Mẫu câu S + Linking V + C",
    formula: "S = C (be, seem, become, look + Adj/N)",
    keywords: ["linking verb", "bo ngu", "s v c", "dong tu noi"],
  },
  'g04-svoo': {
    id: 'g04-svoo',
    topicNum: 1,
    topic: "1. Các mẫu câu cơ bản",
    slug: 'mau-cau-s-v-o-o',
    title: "Mẫu câu 2 Tân ngữ (S + V + O1 + O2)",
    formula: "S + give/send + O(người) + O(vật)",
    keywords: ["hai tan ngu", "s v o o", "tan ngu gian tiep"],
  },
  'g05-svoc': {
    id: 'g05-svoc',
    topicNum: 1,
    topic: "1. Các mẫu câu cơ bản",
    slug: 'mau-cau-s-v-o-c',
    title: "Mẫu câu S + V + O + C (Make/Keep/Find)",
    formula: "S + make/keep/find + O + Adj/N",
    keywords: ["s v o c", "make", "keep", "find", "consider"],
  },
  'g06-present-simple-cont': {
    id: 'g06-present-simple-cont',
    topicNum: 2,
    topic: "2. 12 Thì trong tiếng Anh",
    slug: 'hien-tai-don-va-hien-tai-tiep-dien',
    title: "Hiện tại đơn & Hiện tại tiếp diễn",
    formula: "V(s/es) [thói quen] vs am/is/are + V-ing [đang]",
    keywords: ["hien tai don", "hien tai tiep dien", "present simple", "present continuous"],
  },
  'g07-past-simple-cont': {
    id: 'g07-past-simple-cont',
    topicNum: 2,
    topic: "2. 12 Thì trong tiếng Anh",
    slug: 'qua-khu-don-va-qua-khu-tiep-dien',
    title: "Quá khứ đơn & Quá khứ tiếp diễn",
    formula: "While S + was/were V-ing, S + V2/ed",
    keywords: ["qua khu don", "qua khu tiep dien", "past simple", "past continuous"],
  },
  'g08-present-perfect': {
    id: 'g08-present-perfect',
    topicNum: 2,
    topic: "2. 12 Thì trong tiếng Anh",
    slug: 'hien-tai-hoan-thanh',
    title: "Hiện tại hoàn thành (Present Perfect)",
    formula: "S + have/has + V3/ed (since / for / already)",
    keywords: ["hien tai hoan thanh", "present perfect", "since", "for"],
  },
  'g09-past-perfect': {
    id: 'g09-past-perfect',
    topicNum: 2,
    topic: "2. 12 Thì trong tiếng Anh",
    slug: 'qua-khu-hoan-thanh',
    title: "Quá khứ hoàn thành (Past Perfect)",
    formula: "Before S + V2, S + had + V3/ed",
    keywords: ["qua khu hoan thanh", "past perfect", "had v3", "before", "after"],
  },
  'g10-future-simple-near': {
    id: 'g10-future-simple-near',
    topicNum: 2,
    topic: "2. 12 Thì trong tiếng Anh",
    slug: 'tuong-lai-don-va-tuong-lai-gan',
    title: "Tương lai đơn & Tương lai gần",
    formula: "will + V0 (tức thời) vs be going to + V0 (kế hoạch)",
    keywords: ["tuong lai don", "tuong lai gan", "future simple", "be going to"],
  },
  'g11-future-perfect-cont': {
    id: 'g11-future-perfect-cont',
    topicNum: 2,
    topic: "2. 12 Thì trong tiếng Anh",
    slug: 'tuong-lai-hoan-thanh',
    title: "Tương lai hoàn thành (By + thời điểm)",
    formula: "By [mốc tương lai], S + will have + V3/ed",
    keywords: ["tuong lai hoan thanh", "future perfect", "will have v3", "by the time"],
  },
  'g12-nouns': {
    id: 'g12-nouns',
    topicNum: 3,
    topic: "3. Từ loại (Word Forms)",
    slug: 'danh-tu-nouns',
    title: "Danh từ & Đuôi danh từ TOEIC",
    formula: "-tion, -ment, -ness, -ity, -er/-or (sau a/an/the/Adj)",
    keywords: ["danh tu", "noun", "duoi danh tu", "dem duoc"],
  },
  'g13-pronouns': {
    id: 'g13-pronouns',
    topicNum: 3,
    topic: "3. Từ loại (Word Forms)",
    slug: 'dai-tu-pronouns',
    title: "Đại từ (Nhân xưng, Sở hữu, Phản thân)",
    formula: "S (he) | O (him) | Poss (his + N) | Self (himself)",
    keywords: ["dai tu", "pronoun", "so huu", "phan than", "myself", "themselves"],
  },
  'g14-adjectives': {
    id: 'g14-adjectives',
    topicNum: 3,
    topic: "3. Từ loại (Word Forms)",
    slug: 'tinh-tu-adjectives',
    title: "Tính từ & Phân từ (-ing vs -ed)",
    formula: "-ful, -able, -ive, -al | V-ing (vật) vs V-ed (người)",
    keywords: ["tinh tu", "adjective", "phan tu", "v-ing", "v-ed", "duoi tinh tu"],
  },
  'g15-adverbs': {
    id: 'g15-adverbs',
    topicNum: 3,
    topic: "3. Từ loại (Word Forms)",
    slug: 'trang-tu-adverbs',
    title: "Trạng từ & Vị trí trạng từ (-ly)",
    formula: "Adv bổ nghĩa cho Verb, Adj, Adv khác & cả câu",
    keywords: ["trang tu", "adverb", "duoi ly", "vi tri trang tu"],
  },
  'g16-modals': {
    id: 'g16-modals',
    topicNum: 3,
    topic: "3. Từ loại (Word Forms)",
    slug: 'dong-tu-khuyet-thieu',
    title: "Động từ khuyết thiếu (Modal Verbs)",
    formula: "can / must / should / may + V0 (nguyên mẫu)",
    keywords: ["khuyet thieu", "modal", "must", "should", "can", "could", "might"],
  },
  'g17-articles-determiners': {
    id: 'g17-articles-determiners',
    topicNum: 3,
    topic: "3. Từ loại (Word Forms)",
    slug: 'mao-tu-va-luong-tu',
    title: "Mạo từ (a/an/the) & Lượng từ",
    formula: "a/an + N(ít) | the + N(xác định) | much vs many",
    keywords: ["mao tu", "luong tu", "article", "determiner", "a an the", "much", "many"],
  },
  'g18-sva-basic': {
    id: 'g18-sva-basic',
    topicNum: 4,
    topic: "4. Hòa hợp Chủ ngữ - Động từ",
    slug: 'hoa-hop-co-ban',
    title: "Quy tắc hòa hợp S–V cơ bản",
    formula: "N1 + prep + N2 + V (chia theo N1)",
    keywords: ["chia theo n1", "hoa hop co ban", "gioi tu chen giua"],
  },
  'g19-sva-indefinite': {
    id: 'g19-sva-indefinite',
    topicNum: 4,
    topic: "4. Hòa hợp Chủ ngữ - Động từ",
    slug: 'dai-tu-bat-dinh',
    title: "Đại từ bất định (Each/Every/Everyone)",
    formula: "Each / Every / Everyone / Something + V (số ít)",
    keywords: ["bat dinh", "indefinite", "everyone", "each", "every", "nobody"],
  },
  'g20-sva-correlative': {
    id: 'g20-sva-correlative',
    topicNum: 4,
    topic: "4. Hòa hợp Chủ ngữ - Động từ",
    slug: 'either-or-neither-nor',
    title: "Either...or / Neither...nor / Not only...",
    formula: "Chia động từ theo chủ ngữ gần nhất (S2)",
    keywords: ["either", "neither", "not only", "but also", "gan nhat"],
  },
  'g21-sva-number-amount': {
    id: 'g21-sva-number-amount',
    topicNum: 4,
    topic: "4. Hòa hợp Chủ ngữ - Động từ",
    slug: 'a-number-of-va-the-number-of',
    title: "A number of vs The number of",
    formula: "A number of + N(s) + V(nhiều) | The number of + V(ít)",
    keywords: ["a number of", "the number of", "phan so", "khoang cach"],
  },
  'g22-passive-basic': {
    id: 'g22-passive-basic',
    topicNum: 5,
    topic: "5. Câu bị động (Passive)",
    slug: 'bi-dong-co-ban',
    title: "Bị động các thì cơ bản",
    formula: "S + be (chia thì) + V3/ed (+ by O)",
    keywords: ["bi dong co ban", "passive voice", "be v3"],
  },
  'g23-passive-modal': {
    id: 'g23-passive-modal',
    topicNum: 5,
    topic: "5. Câu bị động (Passive)",
    slug: 'bi-dong-dong-tu-khuyet-thieu',
    title: "Bị động với Modal Verbs",
    formula: "S + must / should / can + be + V3/ed",
    keywords: ["bi dong khuyet thieu", "modal passive", "must be", "should be"],
  },
  'g24-passive-reporting': {
    id: 'g24-passive-reporting',
    topicNum: 5,
    topic: "5. Câu bị động (Passive)",
    slug: 'bi-dong-tuong-thuat',
    title: "Bị động khách quan (It is said that...)",
    formula: "It is said/believed that... | S + is said + to V",
    keywords: ["bi dong khach quan", "it is said", "is believed", "is expected"],
  },
  'g25-causative': {
    id: 'g25-causative',
    topicNum: 5,
    topic: "5. Câu bị động (Passive)",
    slug: 'cau-nho-va-causative',
    title: "Thể nhờ vả (Have / Get something done)",
    formula: "have + O(vật) + V3/ed | have + O(người) + V0",
    keywords: ["nho va", "causative", "have something done", "get something done"],
  },
  'g26-rel-pronouns': {
    id: 'g26-rel-pronouns',
    topicNum: 6,
    topic: "6. Mệnh đề quan hệ",
    slug: 'dai-tu-quan-he',
    title: "Đại từ quan hệ (Who, Whom, Which, That, Whose)",
    formula: "Người → who/whom | Vật → which | Sở hữu → whose + N",
    keywords: ["dai tu quan he", "who", "whom", "which", "whose"],
  },
  'g27-rel-defining': {
    id: 'g27-rel-defining',
    topicNum: 6,
    topic: "6. Mệnh đề quan hệ",
    slug: 'menh-de-quan-he-xac-dinh-va-khong-xac-dinh',
    title: "MĐQH Xác định vs Không xác định (Dấu phẩy)",
    formula: "Sau dấu phẩy (,) TUYỆT ĐỐI KHÔNG dùng THAT",
    keywords: ["khong xac dinh", "dau phay", "non-defining", "khong dung that"],
  },
  'g28-rel-prep': {
    id: 'g28-rel-prep',
    topicNum: 6,
    topic: "6. Mệnh đề quan hệ",
    slug: 'gioi-tu-trong-menh-de-quan-he',
    title: "Giới từ + Which / Whom (in which, at which)",
    formula: "in/on/at + which (= where/when) | Prep + whom",
    keywords: ["in which", "at which", "gioi tu quan he", "where", "when"],
  },
  'g29-rel-reduced': {
    id: 'g29-rel-reduced',
    topicNum: 6,
    topic: "6. Mệnh đề quan hệ",
    slug: 'rut-gon-menh-de-quan-he',
    title: "Rút gọn Mệnh đề quan hệ (V-ing / V3 / To V)",
    formula: "Chủ động → V-ing | Bị động → V3/ed | Thứ tự → To V",
    keywords: ["rut gon menh de quan he", "reduced relative", "v-ing", "v3/ed"],
  },
  'g30-cond-01': {
    id: 'g30-cond-01',
    topicNum: 7,
    topic: "7. Câu điều kiện",
    slug: 'cau-dieu-kien-loai-0-va-1',
    title: "Câu điều kiện Loại 0 & Loại 1",
    formula: "If + S + V(s/es), S + will/can + V0",
    keywords: ["dieu kien loai 1", "dieu kien loai 0", "first conditional"],
  },
  'g31-cond-2': {
    id: 'g31-cond-2',
    topicNum: 7,
    topic: "7. Câu điều kiện",
    slug: 'cau-dieu-kien-loai-2',
    title: "Câu điều kiện Loại 2 (Trái hiện tại)",
    formula: "If + S + V2/ed (were), S + would/could + V0",
    keywords: ["dieu kien loai 2", "second conditional", "were", "would v0"],
  },
  'g32-cond-3': {
    id: 'g32-cond-3',
    topicNum: 7,
    topic: "7. Câu điều kiện",
    slug: 'cau-dieu-kien-loai-3',
    title: "Câu điều kiện Loại 3 (Trái quá khứ)",
    formula: "If + S + had + V3, S + would have + V3",
    keywords: ["dieu kien loai 3", "third conditional", "had v3", "would have"],
  },
  'g33-cond-mixed': {
    id: 'g33-cond-mixed',
    topicNum: 7,
    topic: "7. Câu điều kiện",
    slug: 'cau-dieu-kien-hon-hop',
    title: "Câu điều kiện Hỗn hợp (Mixed 3–2)",
    formula: "If + had V3 (quá khứ) ──► would V0 (now)",
    keywords: ["dieu kien hon hop", "mixed conditional"],
  },
  'g34-cond-inversion': {
    id: 'g34-cond-inversion',
    topicNum: 7,
    topic: "7. Câu điều kiện",
    slug: 'dao-ngu-cau-dieu-kien',
    title: "Đảo ngữ Câu điều kiện (Should / Were / Had)",
    formula: "Should + S + V0 | Were + S + to V | Had + S + V3",
    keywords: ["dao ngu dieu kien", "should s v", "had s v3", "unless", "provided"],
  },
  'g35-comp-equal': {
    id: 'g35-comp-equal',
    topicNum: 8,
    topic: "8. Câu so sánh",
    slug: 'so-sanh-bang',
    title: "So sánh bằng (as...as / the same as)",
    formula: "as + Adj/Adv + as | the same + N + as",
    keywords: ["so sanh bang", "as as", "the same as"],
  },
  'g36-comp-comparative': {
    id: 'g36-comp-comparative',
    topicNum: 8,
    topic: "8. Câu so sánh",
    slug: 'so-sanh-hon',
    title: "So sánh hơn & Nhấn mạnh (much/far + -er)",
    formula: "(much / far / even) + Adj-er / more Adj + than",
    keywords: ["so sanh hon", "comparative", "much more", "far better", "than"],
  },
  'g37-comp-superlative': {
    id: 'g37-comp-superlative',
    topicNum: 8,
    topic: "8. Câu so sánh",
    slug: 'so-sanh-nhat',
    title: "So sánh nhất (The -est / The most)",
    formula: "the + Adj-est / the most + Adj + (in/of)",
    keywords: ["so sanh nhat", "superlative", "the most", "the best"],
  },
  'g38-comp-double': {
    id: 'g38-comp-double',
    topicNum: 8,
    topic: "8. Câu so sánh",
    slug: 'so-sanh-kep',
    title: "So sánh kép (The more..., the more...)",
    formula: "The + so sánh hơn + S V, the + so sánh hơn + S V",
    keywords: ["so sanh kep", "cang cang", "the more", "double comparative"],
  },
  'g39-gerund': {
    id: 'g39-gerund',
    topicNum: 9,
    topic: "9. V-ing & To V",
    slug: 'danh-dong-tu-v-ing',
    title: "Danh động từ (V-ing) & Các động từ đi kèm",
    formula: "enjoy / avoid / consider / suggest / mind + V-ing",
    keywords: ["danh dong tu", "gerund", "enjoy", "avoid", "consider", "suggest"],
  },
  'g40-infinitive': {
    id: 'g40-infinitive',
    topicNum: 9,
    topic: "9. V-ing & To V",
    slug: 'dong-tu-nguyen-mau-to-v',
    title: "Động từ nguyên mẫu có To (To V0)",
    formula: "decide / plan / expect / refuse / afford + To V0",
    keywords: ["to v", "infinitive", "decide", "expect", "afford", "refuse"],
  },
  'g41-both-meaning': {
    id: 'g41-both-meaning',
    topicNum: 9,
    topic: "9. V-ing & To V",
    slug: 'dong-tu-theo-sau-ca-v-ing-va-to-v',
    title: "Động từ đổi nghĩa (Remember/Forget/Stop/Try)",
    formula: "V-ing (đã làm / dừng hẳn) vs To V (cần làm / dừng để)",
    keywords: ["remember", "forget", "stop", "try", "regret", "doi nghia"],
  },
  'g42-participle-clauses': {
    id: 'g42-participle-clauses',
    topicNum: 9,
    topic: "9. V-ing & To V",
    slug: 'menh-de-phan-tu',
    title: "Mệnh đề phân từ (V-ing / V3 đầu câu)",
    formula: "V-ing (chủ động) / V3-ed (bị động), S + V",
    keywords: ["menh de phan tu", "participle clause", "dong chu ngu"],
  },
  'g43-conj-coordinating': {
    id: 'g43-conj-coordinating',
    topicNum: 10,
    topic: "10. Liên từ & Giới từ",
    slug: 'lien-tu-ket-hop-fanboys',
    title: "Liên từ kết hợp (FANBOYS & Cặp liên từ)",
    formula: "Both...and | Either...or | Neither...nor | Not only...but also",
    keywords: ["fanboys", "lien tu ket hop", "both and", "coordinating"],
  },
  'g44-conj-subordinating': {
    id: 'g44-conj-subordinating',
    topicNum: 10,
    topic: "10. Liên từ & Giới từ",
    slug: 'lien-tu-phu-thuoc',
    title: "Liên từ phụ thuộc (Although, Because, While)",
    formula: "Although / Because / Since / While + S + V",
    keywords: ["lien tu phu thuoc", "although", "because", "while", "whereas"],
  },
  'g45-prep-time-place': {
    id: 'g45-prep-time-place',
    topicNum: 10,
    topic: "10. Liên từ & Giới từ",
    slug: 'gioi-tu-thoi-gian-va-noi-chon',
    title: "Giới từ Thời gian & Nơi chốn (AT – ON – IN)",
    formula: "AT (giờ/điểm) ⊂ ON (ngày/mặt) ⊂ IN (tháng/năm/không gian)",
    keywords: ["gioi tu thoi gian", "noi chon", "in on at", "preposition"],
  },
  'g46-conj-vs-prep-trap': {
    id: 'g46-conj-vs-prep-trap',
    topicNum: 10,
    topic: "10. Liên từ & Giới từ",
    slug: 'bay-lien-tu-va-gioi-tu-toeic',
    title: "Bẫy TOEIC Part 5: Liên từ vs Giới từ",
    formula: "Although/Because + S V  ≠  Despite/Because of + N/V-ing",
    keywords: ["bay toeic", "despite", "in spite of", "because of", "due to", "during"],
  },
  'g47-reported-statements': {
    id: 'g47-reported-statements',
    topicNum: 11,
    topic: "11. Tường thuật & Giả định",
    slug: 'cau-tuong-thuat-tran-thuat',
    title: "Câu tường thuật trần thuật (Lùi thì)",
    formula: "V1 → V2 | V2 → had V3 | will → would",
    keywords: ["tuong thuat", "lui thi", "said that", "told"],
  },
  'g48-reported-questions': {
    id: 'g48-reported-questions',
    topicNum: 11,
    topic: "11. Tường thuật & Giả định",
    slug: 'tuong-thuat-cau-hoi-va-menh-lenh',
    title: "Tường thuật Câu hỏi (if/whether) & Mệnh lệnh",
    formula: "asked + if/whether/Wh- + S + V | told + O + to V",
    keywords: ["tuong thuat cau hoi", "whether", "asked", "menh lenh"],
  },
  'g49-subjunctive': {
    id: 'g49-subjunctive',
    topicNum: 11,
    topic: "11. Tường thuật & Giả định",
    slug: 'thuc-gia-dinh-subjunctive',
    title: "Thức giả định (Suggest / Recommend / Essential)",
    formula: "suggest / insist / essential + that + S + (should) + V0",
    keywords: ["gia dinh", "subjunctive", "suggest", "recommend", "insist", "essential"],
  },
  'g50-wish-if-only': {
    id: 'g50-wish-if-only',
    topicNum: 11,
    topic: "11. Tường thuật & Giả định",
    slug: 'cau-uoc-wish-va-if-only',
    title: "Câu ước (Wish / If only)",
    formula: "Ước hiện tại → V2/were | Ước quá khứ → had V3",
    keywords: ["cau uoc", "wish", "if only"],
  },
  'g51-phrasal-verbs': {
    id: 'g51-phrasal-verbs',
    topicNum: 12,
    topic: "12. Thành ngữ & Nâng cao",
    slug: 'cum-dong-tu-phrasal-verbs',
    title: "Cụm động từ công sở (Phrasal Verbs TOEIC)",
    formula: "call off (hủy) | put off (hoãn) | carry out (thực hiện)",
    keywords: ["cum dong tu", "phrasal verb", "call off", "put off", "carry out"],
  },
  'g52-business-idioms': {
    id: 'g52-business-idioms',
    topicNum: 12,
    topic: "12. Thành ngữ & Nâng cao",
    slug: 'thanh-ngu',
    title: "Thành ngữ tiếng Anh thương mại (Idioms)",
    formula: "ahead of schedule | in charge of | out of stock",
    keywords: ["thanh ngu", "idiom", "ahead of schedule", "in charge of"],
  },
  'g53-inversion-cleft': {
    id: 'g53-inversion-cleft',
    topicNum: 12,
    topic: "12. Thành ngữ & Nâng cao",
    slug: 'dao-ngu-va-cau-che',
    title: "Đảo ngữ (Never/Not only) & Câu chẻ (It is...that)",
    formula: "Negative Adv + Aux + S + V | It is X that...",
    keywords: ["dao ngu", "cau che", "inversion", "cleft", "never", "hardly"],
  },
};

export const ALL_GRAMMAR_LESSON_IDS = Object.keys(GRAMMAR_LESSONS_META) as GrammarLessonVisualId[];

export function resolveGrammarLessonVisual(slugOrTitle: string): GrammarLessonVisualId {
  const norm = (slugOrTitle ?? '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/-/g, ' ');

  for (const meta of Object.values(GRAMMAR_LESSONS_META)) {
    if (norm.includes(meta.slug.replace(/-/g, ' '))) return meta.id;
  }
  for (const meta of Object.values(GRAMMAR_LESSONS_META)) {
    if (meta.keywords.some((kw) => norm.includes(kw))) return meta.id;
  }
  return 'g02-svo';
}

const LESSON_RENDERERS: Record<GrammarLessonVisualId, (uid: string) => React.ReactNode> = {
  'g01-sv': (uid) => (<><rect x="44" y="64" width="84" height="52" rx="10" fill={`url(#${uid}-gBlueSoft)`} stroke="#2563EB" strokeWidth="2.5"/>
      <text x="86" y="96" textAnchor="middle" fontSize="20" fontWeight="800" fill="#1D4ED8">S</text>
      <path d="M132 90 H164" stroke="#64748B" strokeWidth="3.5" strokeDasharray="6 4"><animate attributeName="strokeDashoffset" values="20;0" dur="1.4s" repeatCount="indefinite"/></path>
      <rect x="168" y="60" width="88" height="60" rx="10" fill={`url(#${uid}-gGreen)`} stroke="#047857" strokeWidth="2.5"/>
      <text x="212" y="96" textAnchor="middle" fontSize="20" fontWeight="800" fill="#FFFFFF">V (nội)</text></>),
  'g02-svo': (uid) => (<><rect x="20" y="64" width="66" height="52" rx="10" fill={`url(#${uid}-gBlueSoft)`} stroke="#2563EB" strokeWidth="2.5"/>
      <text x="53" y="96" textAnchor="middle" fontSize="20" fontWeight="800" fill="#1D4ED8">S</text>
      <rect x="116" y="58" width="68" height="64" rx="10" fill={`url(#${uid}-gGreen)`}/>
      <text x="150" y="96" textAnchor="middle" fontSize="22" fontWeight="800" fill="#FFFFFF">V</text>
      <rect x="214" y="64" width="66" height="52" rx="10" fill={`url(#${uid}-gAmber)`} stroke="#B45309" strokeWidth="2.5"/>
      <text x="247" y="96" textAnchor="middle" fontSize="20" fontWeight="800" fill="#78350F">O</text>
      <path d="M88 90 H114 M186 90 H212" stroke="#2563EB" strokeWidth="3.5" strokeLinecap="round"><animate attributeName="opacity" values="0.3;1;0.3" dur="1.8s" repeatCount="indefinite"/></path></>),
  'g03-svc': (uid) => (<><rect x="22" y="64" width="74" height="52" rx="10" fill={`url(#${uid}-gBlueSoft)`} stroke="#2563EB" strokeWidth="2.5"/>
      <text x="59" y="96" textAnchor="middle" fontSize="20" fontWeight="800" fill="#1D4ED8">S</text>
      <circle cx="150" cy="90" r="24" fill={`url(#${uid}-gIndigo)`}><animate attributeName="r" values="22;26;22" dur="2s" repeatCount="indefinite"/></circle>
      <text x="150" y="96" textAnchor="middle" fontSize="16" fontWeight="800" fill="#FFFFFF">LV</text>
      <rect x="204" y="64" width="74" height="52" rx="10" fill={`url(#${uid}-gGreenSoft)`} stroke="#10B981" strokeWidth="2.5"/>
      <text x="241" y="96" textAnchor="middle" fontSize="18" fontWeight="800" fill="#047857">C (Adj)</text>
      <path d="M59 56 Q150 22 241 56" fill="none" stroke="#6366F1" strokeWidth="3" strokeDasharray="6 4"/></>),
  'g04-svoo': (uid) => (<><rect x="18" y="66" width="54" height="48" rx="8" fill="#EFF6FF" stroke="#2563EB" strokeWidth="2"/>
      <text x="45" y="96" textAnchor="middle" fontSize="16" fontWeight="800" fill="#1D4ED8">S+V</text>
      <rect x="92" y="66" width="84" height="48" rx="8" fill={`url(#${uid}-gGreen)`}/>
      <text x="134" y="95" textAnchor="middle" fontSize="13" fontWeight="800" fill="#FFFFFF">O1 (người)</text>
      <rect x="196" y="66" width="84" height="48" rx="8" fill={`url(#${uid}-gAmber)`}/>
      <text x="238" y="95" textAnchor="middle" fontSize="13" fontWeight="800" fill="#78350F">O2 (vật)</text>
      <path d="M74 90 H90 M178 90 H194" stroke="#64748B" strokeWidth="3.5" strokeLinecap="round"><animate attributeName="opacity" values="0.3;1;0.3" dur="1.6s" repeatCount="indefinite"/></path></>),
  'g05-svoc': (uid) => (<><rect x="18" y="64" width="60" height="52" rx="8" fill="#1E293B"/>
      <text x="48" y="95" textAnchor="middle" fontSize="13" fontWeight="800" fill="#38BDF8">make</text>
      <rect x="96" y="64" width="76" height="52" rx="8" fill={`url(#${uid}-gBlueSoft)`} stroke="#2563EB" strokeWidth="2.5"/>
      <text x="134" y="95" textAnchor="middle" fontSize="16" fontWeight="800" fill="#1D4ED8">Object</text>
      <rect x="194" y="64" width="86" height="52" rx="8" fill={`url(#${uid}-gGreen)`}/>
      <text x="237" y="95" textAnchor="middle" fontSize="14" fontWeight="800" fill="#FFFFFF">Adj / N</text>
      <path d="M134 56 Q185 28 237 56" fill="none" stroke="#10B981" strokeWidth="3.5" strokeDasharray="5 4"><animate attributeName="strokeDashoffset" values="18;0" dur="1.4s" repeatCount="indefinite"/></path></>),
  'g06-present-simple-cont': (uid) => (<><line x1="26" y1="92" x2="274" y2="92" stroke="#CBD5E1" strokeWidth="3.5"/>
      <circle cx="72" cy="92" r="8" fill="#2563EB"/><circle cx="116" cy="92" r="8" fill="#2563EB"/><circle cx="160" cy="92" r="8" fill="#2563EB"/>
      <text x="116" y="64" textAnchor="middle" fontSize="12" fontWeight="700" fill="#1D4ED8">Lặp lại (Simple)</text>
      <path d="M196 92 Q218 62 240 92 T270 92" fill="none" stroke="#10B981" strokeWidth="4.5" strokeLinecap="round"><animate attributeName="opacity" values="0.4;1;0.4" dur="1.6s" repeatCount="indefinite"/></path>
      <text x="232" y="128" textAnchor="middle" fontSize="12" fontWeight="700" fill="#047857">Đang diễn ra (V-ing)</text></>),
  'g07-past-simple-cont': (uid) => (<><line x1="24" y1="96" x2="276" y2="96" stroke="#CBD5E1" strokeWidth="3.5"/>
      <path d="M40 96 Q70 64 100 96 T160 96" fill="none" stroke="#3B82F6" strokeWidth="5" strokeLinecap="round"/>
      <line x1="118" y1="42" x2="118" y2="128" stroke="#EF4444" strokeWidth="4" strokeDasharray="6 4"><animate attributeName="opacity" values="0.3;1;0.3" dur="1.4s" repeatCount="indefinite"/></line>
      <circle cx="118" cy="96" r="10" fill="#EF4444"/>
      <text x="118" y="34" textAnchor="middle" fontSize="12" fontWeight="800" fill="#DC2626">V2/ed (cắt ngang)</text>
      <circle cx="236" cy="96" r="9" fill="#1E293B"/>
      <text x="236" y="124" textAnchor="middle" fontSize="12" fontWeight="700" fill="#334155">NOW</text></>),
  'g08-present-perfect': (uid) => (<><line x1="24" y1="96" x2="276" y2="96" stroke="#CBD5E1" strokeWidth="3.5"/>
      <rect x="64" y="84" width="146" height="24" rx="12" fill={`url(#${uid}-gGreen)`} opacity="0.85">
        <animate attributeName="width" values="40;146;146" dur="2.6s" repeatCount="indefinite"/>
      </rect>
      <circle cx="64" cy="96" r="10" fill="#047857"/>
      <circle cx="210" cy="96" r="12" fill="#2563EB"/>
      <text x="64" y="68" textAnchor="middle" fontSize="12" fontWeight="700" fill="#047857">PAST</text>
      <text x="210" y="68" textAnchor="middle" fontSize="12" fontWeight="800" fill="#1D4ED8">NOW</text>
      <text x="137" y="132" textAnchor="middle" fontSize="12" fontWeight="700" fill="#059669">have/has + V3 (kéo tới hiện tại)</text></>),
  'g09-past-perfect': (uid) => (<><line x1="24" y1="96" x2="276" y2="96" stroke="#CBD5E1" strokeWidth="3.5"/>
      <circle cx="72" cy="96" r="14" fill="#8B5CF6"><animate attributeName="r" values="12;16;12" dur="2s" repeatCount="indefinite"/></circle>
      <text x="72" y="64" textAnchor="middle" fontSize="12" fontWeight="800" fill="#6D28D9">1. had + V3</text>
      <circle cx="164" cy="96" r="11" fill="#3B82F6"/>
      <text x="164" y="64" textAnchor="middle" fontSize="12" fontWeight="700" fill="#1D4ED8">2. V2/ed</text>
      <circle cx="244" cy="96" r="9" fill="#1E293B"/>
      <text x="244" y="64" textAnchor="middle" fontSize="12" fontWeight="700" fill="#334155">NOW</text>
      <path d="M88 96 H148" stroke="#8B5CF6" strokeWidth="3.5" strokeDasharray="5 4"/></>),
  'g10-future-simple-near': (uid) => (<><circle cx="56" cy="92" r="12" fill="#1E293B"/>
      <text x="56" y="122" textAnchor="middle" fontSize="12" fontWeight="700" fill="#334155">NOW</text>
      <path d="M70 86 Q134 40 202 52" fill="none" stroke="#3B82F6" strokeWidth="3.5" strokeDasharray="6 4"/>
      <path d="M70 98 Q134 140 202 128" fill="none" stroke="#10B981" strokeWidth="3.5"/>
      <rect x="204" y="34" width="76" height="36" rx="8" fill="#EFF6FF" stroke="#2563EB" strokeWidth="2"/>
      <text x="242" y="57" textAnchor="middle" fontSize="12" fontWeight="800" fill="#1D4ED8">will + V</text>
      <rect x="204" y="110" width="76" height="36" rx="8" fill="#ECFDF5" stroke="#10B981" strokeWidth="2">
        <animate attributeName="opacity" values="0.7;1;0.7" dur="2s" repeatCount="indefinite"/>
      </rect>
      <text x="242" y="133" textAnchor="middle" fontSize="11" fontWeight="800" fill="#047857">going to</text></>),
  'g11-future-perfect-cont': (uid) => (<><line x1="24" y1="96" x2="276" y2="96" stroke="#CBD5E1" strokeWidth="3.5"/>
      <circle cx="64" cy="96" r="10" fill="#1E293B"/>
      <text x="64" y="124" textAnchor="middle" fontSize="11" fontWeight="700" fill="#334155">NOW</text>
      <line x1="236" y1="46" x2="236" y2="132" stroke="#F59E0B" strokeWidth="4"/>
      <text x="236" y="38" textAnchor="middle" fontSize="12" fontWeight="800" fill="#B45309">By 2030</text>
      <rect x="78" y="84" width="150" height="24" rx="12" fill={`url(#${uid}-gAmber)`}>
        <animate attributeName="width" values="30;150;150" dur="2.6s" repeatCount="indefinite"/>
      </rect>
      <text x="152" y="132" textAnchor="middle" fontSize="12" fontWeight="800" fill="#D97706">will have + V3</text></>),
  'g12-nouns': (uid) => (<><rect x="52" y="42" width="196" height="54" rx="12" fill={`url(#${uid}-gBlueSoft)`} stroke="#2563EB" strokeWidth="3"/>
      <text x="150" y="76" textAnchor="middle" fontSize="22" fontWeight="800" fill="#1D4ED8">NOUN (n)</text>
      <rect x="26" y="114" width="72" height="30" rx="15" fill="#2563EB"><animate attributeName="opacity" values="0.7;1;0.7" dur="2s" repeatCount="indefinite"/></rect>
      <text x="62" y="133" textAnchor="middle" fontSize="12" fontWeight="700" fill="#FFFFFF">-tion</text>
      <rect x="114" y="114" width="72" height="30" rx="15" fill="#3B82F6"/>
      <text x="150" y="133" textAnchor="middle" fontSize="12" fontWeight="700" fill="#FFFFFF">-ment</text>
      <rect x="202" y="114" width="72" height="30" rx="15" fill="#60A5FA"/>
      <text x="238" y="133" textAnchor="middle" fontSize="12" fontWeight="700" fill="#FFFFFF">-ity / -er</text></>),
  'g13-pronouns': (uid) => (<><rect x="24" y="34" width="114" height="46" rx="8" fill="#EFF6FF" stroke="#2563EB" strokeWidth="2"/>
      <text x="81" y="62" textAnchor="middle" fontSize="13" fontWeight="800" fill="#1D4ED8">S: he / they</text>
      <rect x="162" y="34" width="114" height="46" rx="8" fill="#ECFDF5" stroke="#10B981" strokeWidth="2"/>
      <text x="219" y="62" textAnchor="middle" fontSize="13" fontWeight="800" fill="#047857">O: him / them</text>
      <rect x="24" y="100" width="114" height="46" rx="8" fill="#FEF3C7" stroke="#F59E0B" strokeWidth="2"/>
      <text x="81" y="128" textAnchor="middle" fontSize="13" fontWeight="800" fill="#B45309">his + N / his</text>
      <rect x="162" y="100" width="114" height="46" rx="8" fill="#F5F3FF" stroke="#8B5CF6" strokeWidth="2">
        <animate attributeName="opacity" values="0.7;1;0.7" dur="2s" repeatCount="indefinite"/>
      </rect>
      <text x="219" y="128" textAnchor="middle" fontSize="13" fontWeight="800" fill="#6D28D9">himself (by)</text></>),
  'g14-adjectives': (uid) => (<><rect x="26" y="54" width="106" height="64" rx="12" fill="#FFF7ED" stroke="#F97316" strokeWidth="3"/>
      <text x="79" y="84" textAnchor="middle" fontSize="16" fontWeight="800" fill="#C2410C">ADJ</text>
      <text x="79" y="104" textAnchor="middle" fontSize="11" fill="#EA580C">-able / -ive / -ful</text>
      <path d="M136 86 H172" stroke="#F97316" strokeWidth="4" strokeLinecap="round"><animate attributeName="opacity" values="0.3;1;0.3" dur="1.6s" repeatCount="indefinite"/></path>
      <polygon points="180,86 166,77 166,95" fill="#F97316"/>
      <rect x="184" y="54" width="90" height="64" rx="12" fill={`url(#${uid}-gBlueSoft)`} stroke="#2563EB" strokeWidth="2.5"/>
      <text x="229" y="92" textAnchor="middle" fontSize="18" fontWeight="800" fill="#1D4ED8">NOUN</text></>),
  'g15-adverbs': (uid) => (<><circle cx="150" cy="90" r="34" fill="#8B5CF6"><animate attributeName="r" values="32;36;32" dur="2s" repeatCount="indefinite"/></circle>
      <text x="150" y="95" textAnchor="middle" fontSize="16" fontWeight="800" fill="#FFFFFF">ADV -ly</text>
      <line x1="116" y1="90" x2="72" y2="54" stroke="#8B5CF6" strokeWidth="3"/>
      <line x1="184" y1="90" x2="228" y2="54" stroke="#8B5CF6" strokeWidth="3"/>
      <line x1="150" y1="124" x2="150" y2="148" stroke="#8B5CF6" strokeWidth="3"/>
      <rect x="24" y="28" width="66" height="32" rx="8" fill="#ECFDF5" stroke="#10B981" strokeWidth="2"/><text x="57" y="49" textAnchor="middle" fontSize="13" fontWeight="800" fill="#047857">VERB</text>
      <rect x="210" y="28" width="66" height="32" rx="8" fill="#FFF7ED" stroke="#F97316" strokeWidth="2"/><text x="243" y="49" textAnchor="middle" fontSize="13" fontWeight="800" fill="#C2410C">ADJ</text>
      <rect x="96" y="144" width="108" height="26" rx="8" fill="#EFF6FF" stroke="#2563EB" strokeWidth="2"/><text x="150" y="161" textAnchor="middle" fontSize="11" fontWeight="700" fill="#1D4ED8">Cả câu / Adv</text></>),
  'g16-modals': (uid) => (<><rect x="28" y="54" width="114" height="68" rx="12" fill={`url(#${uid}-gIndigo)`}/>
      <text x="85" y="84" textAnchor="middle" fontSize="15" fontWeight="800" fill="#FFFFFF">MODAL</text>
      <text x="85" y="104" textAnchor="middle" fontSize="11" fill="#E0E7FF">must / should / can</text>
      <text x="162" y="96" textAnchor="middle" fontSize="22" fontWeight="800" fill="#94A3B8">+</text>
      <rect x="182" y="54" width="90" height="68" rx="12" fill={`url(#${uid}-gGreen)`}>
        <animate attributeName="opacity" values="0.8;1;0.8" dur="2s" repeatCount="indefinite"/>
      </rect>
      <text x="227" y="95" textAnchor="middle" fontSize="20" fontWeight="800" fill="#FFFFFF">V0</text></>),
  'g17-articles-determiners': (uid) => (<><circle cx="66" cy="86" r="34" fill="#EFF6FF" stroke="#2563EB" strokeWidth="3"/>
      <text x="66" y="92" textAnchor="middle" fontSize="17" fontWeight="800" fill="#1D4ED8">a / an</text>
      <circle cx="150" cy="86" r="38" fill="#2563EB"><animate attributeName="r" values="35;40;35" dur="2.2s" repeatCount="indefinite"/></circle>
      <text x="150" y="93" textAnchor="middle" fontSize="20" fontWeight="800" fill="#FFFFFF">THE</text>
      <circle cx="234" cy="86" r="34" fill="#ECFDF5" stroke="#10B981" strokeWidth="3"/>
      <text x="234" y="92" textAnchor="middle" fontSize="14" fontWeight="800" fill="#047857">many/much</text></>),
  'g18-sva-basic': (uid) => (<><rect x="20" y="64" width="66" height="50" rx="8" fill="#2563EB"/>
      <text x="53" y="95" textAnchor="middle" fontSize="16" fontWeight="800" fill="#FFFFFF">N1</text>
      <rect x="102" y="72" width="84" height="34" rx="8" fill="#E2E8F0" stroke="#94A3B8" strokeWidth="2" strokeDasharray="4 3"/>
      <text x="144" y="94" textAnchor="middle" fontSize="11" fill="#64748B">of / in + N2</text>
      <rect x="206" y="64" width="72" height="50" rx="8" fill={`url(#${uid}-gGreen)`}/>
      <text x="242" y="95" textAnchor="middle" fontSize="16" fontWeight="800" fill="#FFFFFF">V (N1)</text>
      <path d="M53 58 Q148 18 242 58" fill="none" stroke="#2563EB" strokeWidth="3.5" strokeDasharray="6 4"><animate attributeName="strokeDashoffset" values="20;0" dur="1.5s" repeatCount="indefinite"/></path></>),
  'g19-sva-indefinite': (uid) => (<><rect x="24" y="54" width="134" height="68" rx="12" fill="#EFF6FF" stroke="#2563EB" strokeWidth="2.5"/>
      <text x="91" y="84" textAnchor="middle" fontSize="14" fontWeight="800" fill="#1D4ED8">Each / Every</text>
      <text x="91" y="106" textAnchor="middle" fontSize="12" fill="#3B82F6">Everyone / Nobody</text>
      <path d="M162 88 H194" stroke="#10B981" strokeWidth="4" strokeLinecap="round"/>
      <rect x="198" y="58" width="80" height="60" rx="12" fill={`url(#${uid}-gGreen)`}><animate attributeName="opacity" values="0.75;1;0.75" dur="2s" repeatCount="indefinite"/></rect>
      <text x="238" y="94" textAnchor="middle" fontSize="15" fontWeight="800" fill="#FFFFFF">V (ít)</text></>),
  'g20-sva-correlative': (uid) => (<><rect x="18" y="66" width="60" height="46" rx="8" fill="#E2E8F0"/>
      <text x="48" y="94" textAnchor="middle" fontSize="15" fontWeight="700" fill="#64748B">S1</text>
      <text x="98" y="94" textAnchor="middle" fontSize="12" fontWeight="800" fill="#F59E0B">or/nor</text>
      <rect x="120" y="60" width="66" height="58" rx="10" fill="#2563EB"/>
      <text x="153" y="95" textAnchor="middle" fontSize="18" fontWeight="800" fill="#FFFFFF">S2</text>
      <rect x="210" y="60" width="72" height="58" rx="10" fill={`url(#${uid}-gGreen)`}/>
      <text x="246" y="95" textAnchor="middle" fontSize="15" fontWeight="800" fill="#FFFFFF">V (S2)</text>
      <path d="M188 89 H208" stroke="#10B981" strokeWidth="4.5"><animate attributeName="opacity" values="0.3;1;0.3" dur="1.4s" repeatCount="indefinite"/></path></>),
  'g21-sva-number-amount': (uid) => (<><rect x="22" y="34" width="150" height="44" rx="10" fill="#EFF6FF" stroke="#2563EB" strokeWidth="2"/>
      <text x="97" y="61" textAnchor="middle" fontSize="13" fontWeight="800" fill="#1D4ED8">A number of</text>
      <rect x="196" y="34" width="82" height="44" rx="10" fill="#2563EB"/>
      <text x="237" y="61" textAnchor="middle" fontSize="13" fontWeight="800" fill="#FFFFFF">V (nhiều)</text>
      <rect x="22" y="100" width="150" height="44" rx="10" fill="#ECFDF5" stroke="#10B981" strokeWidth="2"/>
      <text x="97" y="127" textAnchor="middle" fontSize="13" fontWeight="800" fill="#047857">The number of</text>
      <rect x="196" y="100" width="82" height="44" rx="10" fill="#10B981"><animate attributeName="opacity" values="0.75;1;0.75" dur="2s" repeatCount="indefinite"/></rect>
      <text x="237" y="127" textAnchor="middle" fontSize="13" fontWeight="800" fill="#FFFFFF">V (ít)</text></>),
  'g22-passive-basic': (uid) => (<><rect x="24" y="62" width="68" height="54" rx="10" fill="#2563EB"/>
      <text x="58" y="95" textAnchor="middle" fontSize="16" fontWeight="800" fill="#FFFFFF">S (bị)</text>
      <rect x="110" y="56" width="102" height="66" rx="12" fill={`url(#${uid}-gGreen)`}><animate attributeName="opacity" values="0.8;1;0.8" dur="2s" repeatCount="indefinite"/></rect>
      <text x="161" y="95" textAnchor="middle" fontSize="16" fontWeight="800" fill="#FFFFFF">be + V3/ed</text>
      <rect x="226" y="66" width="54" height="46" rx="8" fill="#F1F5F9" stroke="#94A3B8" strokeWidth="2"/>
      <text x="253" y="94" textAnchor="middle" fontSize="13" fontWeight="700" fill="#475569">by O</text></>),
  'g23-passive-modal': (uid) => (<><rect x="20" y="64" width="84" height="52" rx="10" fill={`url(#${uid}-gIndigo)`}/>
      <text x="62" y="95" textAnchor="middle" fontSize="14" fontWeight="800" fill="#FFFFFF">must / can</text>
      <rect x="120" y="64" width="58" height="52" rx="10" fill={`url(#${uid}-gAmber)`}/>
      <text x="149" y="96" textAnchor="middle" fontSize="18" fontWeight="800" fill="#78350F">BE</text>
      <rect x="194" y="64" width="84" height="52" rx="10" fill={`url(#${uid}-gGreen)`}><animate attributeName="opacity" values="0.75;1;0.75" dur="1.8s" repeatCount="indefinite"/></rect>
      <text x="236" y="96" textAnchor="middle" fontSize="17" fontWeight="800" fill="#FFFFFF">V3 / ed</text></>),
  'g24-passive-reporting': (uid) => (<><rect x="26" y="34" width="248" height="44" rx="10" fill="#EFF6FF" stroke="#2563EB" strokeWidth="2.5"/>
      <text x="150" y="61" textAnchor="middle" fontSize="14" fontWeight="800" fill="#1D4ED8">It is said / expected that...</text>
      <path d="M150 80 V102" stroke="#F59E0B" strokeWidth="4" strokeLinecap="round"><animate attributeName="opacity" values="0.3;1;0.3" dur="1.6s" repeatCount="indefinite"/></path>
      <rect x="26" y="106" width="248" height="44" rx="10" fill="#ECFDF5" stroke="#10B981" strokeWidth="2.5"/>
      <text x="150" y="133" textAnchor="middle" fontSize="14" fontWeight="800" fill="#047857">S + is expected + to V0</text></>),
  'g25-causative': (uid) => (<><rect x="22" y="36" width="84" height="44" rx="8" fill="#1E293B"/>
      <text x="64" y="63" textAnchor="middle" fontSize="14" fontWeight="800" fill="#38BDF8">have / get</text>
      <rect x="118" y="36" width="76" height="44" rx="8" fill="#FEF3C7" stroke="#F59E0B" strokeWidth="2"/>
      <text x="156" y="63" textAnchor="middle" fontSize="13" fontWeight="800" fill="#B45309">O (vật)</text>
      <rect x="206" y="36" width="72" height="44" rx="8" fill={`url(#${uid}-gGreen)`}><animate attributeName="opacity" values="0.75;1;0.75" dur="1.8s" repeatCount="indefinite"/></rect>
      <text x="242" y="63" textAnchor="middle" fontSize="15" fontWeight="800" fill="#FFFFFF">V3/ed</text>
      <rect x="22" y="102" width="256" height="40" rx="8" fill="#EFF6FF" stroke="#3B82F6" strokeWidth="2"/>
      <text x="150" y="127" textAnchor="middle" fontSize="12" fontWeight="700" fill="#1D4ED8">have + người + V0  |  get + người + to V</text></>),
  'g26-rel-pronouns': (uid) => (<><rect x="24" y="32" width="114" height="46" rx="10" fill="#EFF6FF" stroke="#2563EB" strokeWidth="2"/>
      <text x="81" y="60" textAnchor="middle" fontSize="13" fontWeight="800" fill="#1D4ED8">Người → who/whom</text>
      <rect x="162" y="32" width="114" height="46" rx="10" fill="#ECFDF5" stroke="#10B981" strokeWidth="2"/>
      <text x="219" y="60" textAnchor="middle" fontSize="13" fontWeight="800" fill="#047857">Vật → which</text>
      <rect x="64" y="100" width="172" height="46" rx="10" fill={`url(#${uid}-gAmber)`}>
        <animate attributeName="opacity" values="0.8;1;0.8" dur="2s" repeatCount="indefinite"/>
      </rect>
      <text x="150" y="128" textAnchor="middle" fontSize="14" fontWeight="800" fill="#78350F">whose + NOUN (sở hữu)</text></>),
  'g27-rel-defining': (uid) => (<><rect x="26" y="48" width="248" height="74" rx="14" fill="#FEF2F2" stroke="#EF4444" strokeWidth="3"/>
      <text x="72" y="96" textAnchor="middle" fontSize="40" fontWeight="900" fill="#1E293B">,</text>
      <text x="176" y="94" textAnchor="middle" fontSize="22" fontWeight="900" fill="#DC2626">NO "THAT"</text>
      <line x1="126" y1="68" x2="236" y2="108" stroke="#EF4444" strokeWidth="4" opacity="0.65"><animate attributeName="opacity" values="0.3;0.9;0.3" dur="1.6s" repeatCount="indefinite"/></line></>),
  'g28-rel-prep': (uid) => (<><rect x="26" y="60" width="96" height="56" rx="10" fill="#F5F3FF" stroke="#8B5CF6" strokeWidth="2.5"/>
      <text x="74" y="93" textAnchor="middle" fontSize="14" fontWeight="800" fill="#6D28D9">in / on / at</text>
      <text x="140" y="95" textAnchor="middle" fontSize="20" fontWeight="800" fill="#94A3B8">+</text>
      <rect x="160" y="60" width="116" height="56" rx="10" fill="#2563EB"><animate attributeName="opacity" values="0.8;1;0.8" dur="2s" repeatCount="indefinite"/></rect>
      <text x="218" y="93" textAnchor="middle" fontSize="14" fontWeight="800" fill="#FFFFFF">which / whom</text></>),
  'g29-rel-reduced': (uid) => (<><rect x="20" y="34" width="260" height="36" rx="8" fill="#E2E8F0"/>
      <text x="150" y="57" textAnchor="middle" fontSize="13" fontWeight="700" fill="#475569">Bỏ who/which/that + be</text>
      <rect x="20" y="96" width="80" height="50" rx="10" fill="#2563EB"/>
      <text x="60" y="126" textAnchor="middle" fontSize="14" fontWeight="800" fill="#FFFFFF">V-ing</text>
      <rect x="110" y="96" width="80" height="50" rx="10" fill="#10B981"><animate attributeName="opacity" values="0.75;1;0.75" dur="1.8s" repeatCount="indefinite"/></rect>
      <text x="150" y="126" textAnchor="middle" fontSize="14" fontWeight="800" fill="#FFFFFF">V3 / ed</text>
      <rect x="200" y="96" width="80" height="50" rx="10" fill="#F59E0B"/>
      <text x="240" y="126" textAnchor="middle" fontSize="14" fontWeight="800" fill="#FFFFFF">To + V0</text></>),
  'g30-cond-01': (uid) => (<><rect x="20" y="60" width="112" height="58" rx="10" fill="#EFF6FF" stroke="#2563EB" strokeWidth="2.5"/>
      <text x="76" y="86" textAnchor="middle" fontSize="13" fontWeight="800" fill="#1D4ED8">IF + V(s/es)</text>
      <text x="76" y="106" textAnchor="middle" fontSize="11" fill="#3B82F6">Có thể xảy ra</text>
      <path d="M136 89 H164" stroke="#10B981" strokeWidth="4" strokeDasharray="5 4"><animate attributeName="strokeDashoffset" values="18;0" dur="1.2s" repeatCount="indefinite"/></path>
      <rect x="168" y="60" width="112" height="58" rx="10" fill={`url(#${uid}-gGreen)`}/>
      <text x="224" y="94" textAnchor="middle" fontSize="14" fontWeight="800" fill="#FFFFFF">will + V0</text></>),
  'g31-cond-2': (uid) => (<><rect x="20" y="60" width="112" height="58" rx="10" fill="#F5F3FF" stroke="#8B5CF6" strokeWidth="2.5"/>
      <text x="76" y="86" textAnchor="middle" fontSize="13" fontWeight="800" fill="#6D28D9">IF + V2 / were</text>
      <text x="76" y="106" textAnchor="middle" fontSize="11" fill="#7C3AED">Trái hiện tại</text>
      <path d="M136 89 H164" stroke="#8B5CF6" strokeWidth="4" strokeDasharray="5 4"><animate attributeName="strokeDashoffset" values="18;0" dur="1.2s" repeatCount="indefinite"/></path>
      <rect x="168" y="60" width="112" height="58" rx="10" fill="#8B5CF6"/>
      <text x="224" y="94" textAnchor="middle" fontSize="14" fontWeight="800" fill="#FFFFFF">would + V0</text></>),
  'g32-cond-3': (uid) => (<><rect x="18" y="60" width="114" height="58" rx="10" fill="#FEF2F2" stroke="#EF4444" strokeWidth="2.5"/>
      <text x="75" y="86" textAnchor="middle" fontSize="13" fontWeight="800" fill="#DC2626">IF + had V3</text>
      <text x="75" y="106" textAnchor="middle" fontSize="11" fill="#EF4444">Trái quá khứ</text>
      <path d="M136 89 H162" stroke="#EF4444" strokeWidth="4" strokeDasharray="5 4"><animate attributeName="strokeDashoffset" values="18;0" dur="1.2s" repeatCount="indefinite"/></path>
      <rect x="166" y="60" width="116" height="58" rx="10" fill="#DC2626"/>
      <text x="224" y="94" textAnchor="middle" fontSize="13" fontWeight="800" fill="#FFFFFF">would have V3</text></>),
  'g33-cond-mixed': (uid) => (<><rect x="20" y="60" width="112" height="58" rx="10" fill="#FEF2F2" stroke="#EF4444" strokeWidth="2.5"/>
      <text x="76" y="86" textAnchor="middle" fontSize="13" fontWeight="800" fill="#DC2626">Loại 3: had V3</text>
      <text x="76" y="106" textAnchor="middle" fontSize="11" fill="#EF4444">Nguyên nhân cũ</text>
      <text x="150" y="96" textAnchor="middle" fontSize="18" fontWeight="800" fill="#F59E0B">→</text>
      <rect x="168" y="60" width="112" height="58" rx="10" fill="#EFF6FF" stroke="#2563EB" strokeWidth="2.5"><animate attributeName="opacity" values="0.75;1;0.75" dur="2s" repeatCount="indefinite"/></rect>
      <text x="224" y="86" textAnchor="middle" fontSize="13" fontWeight="800" fill="#1D4ED8">Loại 2: would V</text>
      <text x="224" y="106" textAnchor="middle" fontSize="11" fill="#2563EB">Kết quả NOW</text></>),
  'g34-cond-inversion': (uid) => (<><rect x="24" y="28" width="252" height="36" rx="8" fill="#EFF6FF" stroke="#2563EB" strokeWidth="2"/>
      <text x="150" y="51" textAnchor="middle" fontSize="13" fontWeight="800" fill="#1D4ED8">Loại 1: Should + S + V0, ...</text>
      <rect x="24" y="72" width="252" height="36" rx="8" fill="#F5F3FF" stroke="#8B5CF6" strokeWidth="2"/>
      <text x="150" y="95" textAnchor="middle" fontSize="13" fontWeight="800" fill="#6D28D9">Loại 2: Were + S + (to V), ...</text>
      <rect x="24" y="116" width="252" height="36" rx="8" fill="#ECFDF5" stroke="#10B981" strokeWidth="2"><animate attributeName="opacity" values="0.75;1;0.75" dur="2s" repeatCount="indefinite"/></rect>
      <text x="150" y="139" textAnchor="middle" fontSize="13" fontWeight="800" fill="#047857">Loại 3: Had + S + V3/ed, ...</text></>),
  'g35-comp-equal': (uid) => (<><rect x="34" y="64" width="84" height="52" rx="10" fill={`url(#${uid}-gBlueSoft)`} stroke="#2563EB" strokeWidth="2.5"/>
      <text x="76" y="95" textAnchor="middle" fontSize="15" fontWeight="800" fill="#1D4ED8">A</text>
      <text x="150" y="98" textAnchor="middle" fontSize="24" fontWeight="900" fill="#10B981">=</text>
      <rect x="182" y="64" width="84" height="52" rx="10" fill={`url(#${uid}-gBlueSoft)`} stroke="#2563EB" strokeWidth="2.5"/>
      <text x="224" y="95" textAnchor="middle" fontSize="15" fontWeight="800" fill="#1D4ED8">B</text>
      <text x="150" y="142" textAnchor="middle" fontSize="12" fontWeight="700" fill="#047857">as + Adj/Adv + as</text></>),
  'g36-comp-comparative': (uid) => (<><rect x="52" y="92" width="76" height="52" rx="8" fill="#93C5FD"/>
      <text x="90" y="123" textAnchor="middle" fontSize="14" fontWeight="800" fill="#1E3A8A">Base</text>
      <rect x="164" y="48" width="84" height="96" rx="8" fill={`url(#${uid}-gGreen)`}>
        <animate attributeName="y" values="58;46;48" dur="2.2s" repeatCount="indefinite"/>
        <animate attributeName="height" values="86;98;96" dur="2.2s" repeatCount="indefinite"/>
      </rect>
      <text x="206" y="102" textAnchor="middle" fontSize="14" fontWeight="800" fill="#FFFFFF">-er / more</text>
      <text x="206" y="36" textAnchor="middle" fontSize="11" fontWeight="700" fill="#059669">much / far +</text></>),
  'g37-comp-superlative': (uid) => (<><rect x="44" y="106" width="52" height="40" rx="6" fill="#CBD5E1"/>
      <rect x="124" y="44" width="52" height="102" rx="6" fill={`url(#${uid}-gAmber)`}><animate attributeName="opacity" values="0.85;1;0.85" dur="1.8s" repeatCount="indefinite"/></rect>
      <rect x="204" y="84" width="52" height="62" rx="6" fill="#94A3B8"/>
      <text x="150" y="102" textAnchor="middle" fontSize="13" fontWeight="900" fill="#78350F">TOP 1</text>
      <polygon points="150,14 155,25 167,25 157,32 161,43 150,36 139,43 143,32 133,25 145,25" fill="#F59E0B"/></>),
  'g38-comp-double': (uid) => (<><rect x="20" y="56" width="114" height="62" rx="10" fill="#EFF6FF" stroke="#2563EB" strokeWidth="2.5"/>
      <text x="77" y="84" textAnchor="middle" fontSize="13" fontWeight="800" fill="#1D4ED8">The more...</text>
      <text x="77" y="104" textAnchor="middle" fontSize="11" fill="#3B82F6">Càng...</text>
      <path d="M138 87 H162" stroke="#10B981" strokeWidth="4"/>
      <rect x="166" y="56" width="114" height="62" rx="10" fill={`url(#${uid}-gGreen)`}><animate attributeName="opacity" values="0.8;1;0.8" dur="2s" repeatCount="indefinite"/></rect>
      <text x="223" y="84" textAnchor="middle" fontSize="13" fontWeight="800" fill="#FFFFFF">the better...</text>
      <text x="223" y="104" textAnchor="middle" fontSize="11" fill="#ECFDF5">càng...</text></>),
  'g39-gerund': (uid) => (<><rect x="26" y="42" width="128" height="90" rx="12" fill="#EFF6FF" stroke="#2563EB" strokeWidth="2.5"/>
      <text x="90" y="72" textAnchor="middle" fontSize="13" fontWeight="800" fill="#1D4ED8">enjoy / avoid</text>
      <text x="90" y="94" textAnchor="middle" fontSize="13" fontWeight="800" fill="#1D4ED8">consider / mind</text>
      <text x="90" y="116" textAnchor="middle" fontSize="12" fill="#3B82F6">+ Giới từ (in/of/by)</text>
      <rect x="182" y="58" width="92" height="58" rx="12" fill="#2563EB"><animate attributeName="opacity" values="0.8;1;0.8" dur="2s" repeatCount="indefinite"/></rect>
      <text x="228" y="94" textAnchor="middle" fontSize="18" fontWeight="800" fill="#FFFFFF">V-ing</text></>),
  'g40-infinitive': (uid) => (<><rect x="26" y="42" width="128" height="90" rx="12" fill="#ECFDF5" stroke="#10B981" strokeWidth="2.5"/>
      <text x="90" y="72" textAnchor="middle" fontSize="13" fontWeight="800" fill="#047857">decide / plan</text>
      <text x="90" y="94" textAnchor="middle" fontSize="13" fontWeight="800" fill="#047857">expect / agree</text>
      <text x="90" y="116" textAnchor="middle" fontSize="12" fill="#059669">Mục đích (để làm gì)</text>
      <rect x="182" y="58" width="92" height="58" rx="12" fill={`url(#${uid}-gGreen)`}><animate attributeName="opacity" values="0.8;1;0.8" dur="2s" repeatCount="indefinite"/></rect>
      <text x="228" y="94" textAnchor="middle" fontSize="17" fontWeight="800" fill="#FFFFFF">To + V0</text></>),
  'g41-both-meaning': (uid) => (<><rect x="102" y="22" width="96" height="36" rx="10" fill="#1E293B"/>
      <text x="150" y="45" textAnchor="middle" fontSize="13" fontWeight="800" fill="#FDE047">Stop / Try</text>
      <rect x="22" y="88" width="118" height="58" rx="10" fill="#EFF6FF" stroke="#2563EB" strokeWidth="2.5"/>
      <text x="81" y="114" textAnchor="middle" fontSize="14" fontWeight="800" fill="#1D4ED8">+ V-ing</text>
      <text x="81" y="134" textAnchor="middle" fontSize="11" fill="#3B82F6">Đã làm / Thử</text>
      <rect x="160" y="88" width="118" height="58" rx="10" fill="#ECFDF5" stroke="#10B981" strokeWidth="2.5"/>
      <text x="219" y="114" textAnchor="middle" fontSize="14" fontWeight="800" fill="#047857">+ To V0</text>
      <text x="219" y="134" textAnchor="middle" fontSize="11" fill="#059669">Sẽ làm / Cố gắng</text></>),
  'g42-participle-clauses': (uid) => (<><rect x="20" y="54" width="126" height="62" rx="10" fill={`url(#${uid}-gAmber)`}/>
      <text x="83" y="82" textAnchor="middle" fontSize="14" fontWeight="800" fill="#78350F">V-ing / V3-ed,</text>
      <text x="83" y="102" textAnchor="middle" fontSize="11" fill="#92400E">Rút gọn đầu câu</text>
      <rect x="168" y="54" width="112" height="62" rx="10" fill="#2563EB"><animate attributeName="opacity" values="0.8;1;0.8" dur="2s" repeatCount="indefinite"/></rect>
      <text x="224" y="82" textAnchor="middle" fontSize="15" fontWeight="800" fill="#FFFFFF">S + V</text>
      <text x="224" y="102" textAnchor="middle" fontSize="11" fill="#DBEAFE">(Cùng chủ ngữ)</text></>),
  'g43-conj-coordinating': (uid) => (<><rect x="26" y="40" width="248" height="44" rx="10" fill={`url(#${uid}-gIndigo)`}/>
      <text x="150" y="68" textAnchor="middle" fontSize="18" fontWeight="900" fill="#FFFFFF">F · A · N · B · O · Y · S</text>
      <rect x="26" y="100" width="116" height="44" rx="8" fill="#EFF6FF" stroke="#2563EB" strokeWidth="2"/>
      <text x="84" y="127" textAnchor="middle" fontSize="12" fontWeight="800" fill="#1D4ED8">both A and B</text>
      <rect x="158" y="100" width="116" height="44" rx="8" fill="#ECFDF5" stroke="#10B981" strokeWidth="2"/>
      <text x="216" y="127" textAnchor="middle" fontSize="12" fontWeight="800" fill="#047857">either A or B</text></>),
  'g44-conj-subordinating': (uid) => (<><rect x="22" y="54" width="126" height="68" rx="10" fill="#EFF6FF" stroke="#2563EB" strokeWidth="2.5"/>
      <text x="85" y="82" textAnchor="middle" fontSize="13" fontWeight="800" fill="#1D4ED8">Although / While</text>
      <text x="85" y="104" textAnchor="middle" fontSize="13" fontWeight="800" fill="#1D4ED8">Because / Since</text>
      <text x="166" y="95" textAnchor="middle" fontSize="20" fontWeight="800" fill="#94A3B8">+</text>
      <rect x="184" y="54" width="94" height="68" rx="10" fill={`url(#${uid}-gGreen)`}><animate attributeName="opacity" values="0.8;1;0.8" dur="2s" repeatCount="indefinite"/></rect>
      <text x="231" y="94" textAnchor="middle" fontSize="18" fontWeight="800" fill="#FFFFFF">S + V</text></>),
  'g45-prep-time-place': (uid) => (<><polygon points="150,22 252,148 48,148" fill="#EFF6FF" stroke="#2563EB" strokeWidth="2.5" strokeLinejoin="round"/>
      <line x1="116" y1="64" x2="184" y2="64" stroke="#3B82F6" strokeWidth="2.5"/>
      <line x1="82" y1="106" x2="218" y2="106" stroke="#3B82F6" strokeWidth="2.5"/>
      <text x="150" y="54" textAnchor="middle" fontSize="13" fontWeight="900" fill="#DC2626">AT (giờ)</text>
      <text x="150" y="92" textAnchor="middle" fontSize="14" fontWeight="800" fill="#1D4ED8">ON (ngày / thứ)</text>
      <text x="150" y="134" textAnchor="middle" fontSize="15" fontWeight="800" fill="#047857">IN (tháng / năm / nơi rộng)</text></>),
  'g46-conj-vs-prep-trap': (uid) => (<><rect x="20" y="34" width="260" height="46" rx="10" fill="#EFF6FF" stroke="#2563EB" strokeWidth="2.5"/>
      <text x="150" y="62" textAnchor="middle" fontSize="13" fontWeight="800" fill="#1D4ED8">Although / Because / While + S V</text>
      <rect x="20" y="100" width="260" height="46" rx="10" fill="#FEF2F2" stroke="#EF4444" strokeWidth="2.5"><animate attributeName="opacity" values="0.8;1;0.8" dur="1.8s" repeatCount="indefinite"/></rect>
      <text x="150" y="128" textAnchor="middle" fontSize="13" fontWeight="800" fill="#DC2626">Despite / Due to / During + N / V-ing</text></>),
  'g47-reported-statements': (uid) => (<><rect x="24" y="54" width="102" height="62" rx="10" fill="#EFF6FF" stroke="#2563EB" strokeWidth="2.5"/>
      <text x="75" y="82" textAnchor="middle" fontSize="14" fontWeight="800" fill="#1D4ED8">V1 / will</text>
      <text x="75" y="102" textAnchor="middle" fontSize="11" fill="#3B82F6">Trực tiếp</text>
      <path d="M130 85 H168" stroke="#F59E0B" strokeWidth="4" strokeDasharray="5 4"><animate attributeName="strokeDashoffset" values="18;0" dur="1.4s" repeatCount="indefinite"/></path>
      <rect x="174" y="54" width="102" height="62" rx="10" fill={`url(#${uid}-gGreen)`}/>
      <text x="225" y="82" textAnchor="middle" fontSize="14" fontWeight="800" fill="#FFFFFF">V2 / would</text>
      <text x="225" y="102" textAnchor="middle" fontSize="11" fill="#ECFDF5">Lùi 1 thì</text></>),
  'g48-reported-questions': (uid) => (<><rect x="24" y="34" width="252" height="44" rx="10" fill="#EFF6FF" stroke="#2563EB" strokeWidth="2"/>
      <text x="150" y="61" textAnchor="middle" fontSize="13" fontWeight="800" fill="#1D4ED8">asked + if / whether + S + V (không đảo)</text>
      <rect x="24" y="98" width="252" height="44" rx="10" fill="#ECFDF5" stroke="#10B981" strokeWidth="2"/>
      <text x="150" y="125" textAnchor="middle" fontSize="13" fontWeight="800" fill="#047857">asked / told + O + (not) to V0</text></>),
  'g49-subjunctive': (uid) => (<><rect x="20" y="54" width="134" height="66" rx="10" fill="#FEF3C7" stroke="#F59E0B" strokeWidth="2.5"/>
      <text x="87" y="82" textAnchor="middle" fontSize="13" fontWeight="800" fill="#B45309">suggest / insist</text>
      <text x="87" y="104" textAnchor="middle" fontSize="12" fill="#D97706">essential + that</text>
      <rect x="172" y="54" width="108" height="66" rx="10" fill="#DC2626"><animate attributeName="opacity" values="0.8;1;0.8" dur="1.8s" repeatCount="indefinite"/></rect>
      <text x="226" y="84" textAnchor="middle" fontSize="15" fontWeight="900" fill="#FFFFFF">S + V0</text>
      <text x="226" y="104" textAnchor="middle" fontSize="11" fill="#FEE2E2">(không chia s/ed)</text></>),
  'g50-wish-if-only': (uid) => (<><circle cx="62" cy="90" r="34" fill={`url(#${uid}-gIndigo)`}/>
      <text x="62" y="96" textAnchor="middle" fontSize="16" fontWeight="800" fill="#FFFFFF">WISH</text>
      <rect x="118" y="34" width="160" height="44" rx="10" fill="#EFF6FF" stroke="#2563EB" strokeWidth="2"/>
      <text x="198" y="61" textAnchor="middle" fontSize="13" fontWeight="800" fill="#1D4ED8">Hiện tại → V2 / were</text>
      <rect x="118" y="100" width="160" height="44" rx="10" fill="#FEF2F2" stroke="#EF4444" strokeWidth="2"/>
      <text x="198" y="127" textAnchor="middle" fontSize="13" fontWeight="800" fill="#DC2626">Quá khứ → had + V3</text></>),
  'g51-phrasal-verbs': (uid) => (<><rect x="20" y="64" width="76" height="48" rx="10" fill="#EFF6FF" stroke="#2563EB" strokeWidth="2.5"/>
      <text x="58" y="94" textAnchor="middle" fontSize="14" fontWeight="800" fill="#1D4ED8">call / put</text>
      <text x="112" y="95" textAnchor="middle" fontSize="18" fontWeight="800" fill="#94A3B8">+</text>
      <rect x="128" y="64" width="58" height="48" rx="10" fill="#FFF7ED" stroke="#F97316" strokeWidth="2.5"/>
      <text x="157" y="94" textAnchor="middle" fontSize="14" fontWeight="800" fill="#C2410C">off</text>
      <rect x="204" y="58" width="76" height="60" rx="12" fill={`url(#${uid}-gGreen)`}><animate attributeName="opacity" values="0.8;1;0.8" dur="2s" repeatCount="indefinite"/></rect>
      <text x="242" y="94" textAnchor="middle" fontSize="13" fontWeight="800" fill="#FFFFFF">Hủy / Hoãn</text></>),
  'g52-business-idioms': (uid) => (<><rect x="34" y="34" width="232" height="112" rx="16" fill={`url(#${uid}-gAmber)`} opacity="0.2" stroke="#F59E0B" strokeWidth="2.5"/>
      <text x="150" y="68" textAnchor="middle" fontSize="14" fontWeight="800" fill="#B45309">in charge of (phụ trách)</text>
      <text x="150" y="96" textAnchor="middle" fontSize="14" fontWeight="800" fill="#1D4ED8">ahead of schedule (sớm hạn)</text>
      <text x="150" y="124" textAnchor="middle" fontSize="14" fontWeight="800" fill="#047857">subject to (tùy thuộc vào)</text></>),
  'g53-inversion-cleft': (uid) => (<><rect x="20" y="56" width="90" height="58" rx="10" fill="#FEF2F2" stroke="#EF4444" strokeWidth="2.5"/>
      <text x="65" y="90" textAnchor="middle" fontSize="13" fontWeight="800" fill="#DC2626">Never / Only</text>
      <rect x="124" y="56" width="70" height="58" rx="10" fill="#2563EB"><animate attributeName="opacity" values="0.75;1;0.75" dur="1.8s" repeatCount="indefinite"/></rect>
      <text x="159" y="90" textAnchor="middle" fontSize="14" fontWeight="800" fill="#FFFFFF">Aux</text>
      <rect x="208" y="56" width="72" height="58" rx="10" fill={`url(#${uid}-gGreen)`}/>
      <text x="244" y="90" textAnchor="middle" fontSize="14" fontWeight="800" fill="#FFFFFF">S + V</text></>),
};

export interface GrammarLessonVisualProps {
  lessonId: GrammarLessonVisualId;
  theme?: 'light' | 'dark';
  animated?: boolean;
  showFormula?: boolean;
  className?: string;
  size?: number | string;
}

export const GrammarLessonVisual: React.FC<GrammarLessonVisualProps> = ({
  lessonId,
  theme = 'light',
  animated = true,
  showFormula = true,
  className = '',
  size = 300,
}) => {
  const uid = useId().replace(/:/g, '');
  const meta = GRAMMAR_LESSONS_META[lessonId] ?? GRAMMAR_LESSONS_META['g02-svo'];
  const renderGraphic = LESSON_RENDERERS[lessonId] ?? LESSON_RENDERERS['g02-svo'];
  const isDark = theme === 'dark';
  const ariaLabel = `Sơ đồ bài học: ${meta.title} — ${meta.formula}`;

  return (
    <figure className={`inline-flex flex-col items-center ${className}`}>
      <svg
        viewBox="0 0 300 180"
        width={size}
        style={{ height: "auto", maxWidth: "100%" }}
        role="img"
        aria-label={ariaLabel}
        className={`w-full max-w-[320px] rounded-2xl p-2 transition-transform duration-300 hover:scale-[1.02] ${
          isDark ? 'bg-slate-900 ring-1 ring-slate-700/80' : 'bg-slate-50/90 ring-1 ring-slate-200/80'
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
          <div className={`font-semibold ${isDark ? 'text-slate-200' : 'text-slate-800'}`}>{meta.title}</div>
          <div className={`mt-0.5 font-mono text-[11px] ${isDark ? 'text-sky-400' : 'text-blue-600'}`}>{meta.formula}</div>
        </figcaption>
      )}
    </figure>
  );
};

export default GrammarLessonVisual;
