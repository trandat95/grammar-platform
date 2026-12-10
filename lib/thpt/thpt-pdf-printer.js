/**
 * Zero-dependency Print-Optimized A4 Exam & Answer Key PDF Exporter for Thi THPT Quốc Gia.
 * Generates an official-style A4 paper layout and triggers browser Print / Save as PDF.
 */

function escapeHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function formatTextWithUnderline(str) {
  const escaped = escapeHtml(str);
  return escaped
    .replace(/&lt;u&gt;([\s\S]*?)&lt;\/u&gt;/g, '<u>$1</u>')
    .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
    .replace(/\n\n+/g, '</p><p>')
    .replace(/\n/g, '<br/>');
}

export function printThptExamPdf(examData, { includeAnswers = false } = {}) {
  if (typeof window === 'undefined' || !examData) return;

  const win = window.open('', '_blank', 'width=960,height=800');
  if (!win) {
    alert('Trình duyệt đang chặn cửa sổ in. Vui lòng cho phép pop-up để xuất PDF.');
    return;
  }

  const questions = examData.questions || [];
  const passages = examData.passages || [];
  const printedPassages = new Set();

  let bodyHtml = '';

  for (const q of questions) {
    if (q.passage_id && !printedPassages.has(q.passage_id)) {
      const p = passages.find((item) => item.id === q.passage_id);
      if (p) {
        printedPassages.add(q.passage_id);
        bodyHtml += `
          <div class="passage-box">
            <div class="passage-meta">Đọc đoạn văn sau và trả lời các câu hỏi từ ${p.questions?.[0] || q.number} đến ${p.questions?.[p.questions.length - 1] || q.number}:</div>
            ${p.title ? `<div class="passage-title">${escapeHtml(p.title)}</div>` : ''}
            <div class="passage-body"><p>${formatTextWithUnderline(p.text)}</p></div>
          </div>
        `;
      }
    }

    let uttHtml = '';
    if (Array.isArray(q.utterances) && q.utterances.length > 0) {
      uttHtml = `<div class="utterances">${q.utterances
        .map(
          (u) =>
            `<div class="utt-line"><strong>${escapeHtml(u.label)}.</strong> ${
              u.speaker ? `<strong>${escapeHtml(u.speaker)}:</strong> ` : ''
            }${escapeHtml(u.text)}</div>`
        )
        .join('')}</div>`;
    }

    const opts = ['A', 'B', 'C', 'D']
      .filter((k) => q.options?.[k])
      .map(
        (k) =>
          `<div class="opt-item"><strong>${k}.</strong> ${escapeHtml(q.options[k])}</div>`
      )
      .join('');

    bodyHtml += `
      <div class="q-block">
        <div class="q-stem"><strong>Câu ${q.number}.</strong> ${q.stem ? formatTextWithUnderline(q.stem) : ''}</div>
        ${uttHtml}
        <div class="opt-grid">${opts}</div>
      </div>
    `;
  }

  let answerSectionHtml = '';
  if (includeAnswers) {
    const keyCells = questions
      .map(
        (q) =>
          `<div class="key-cell"><strong>${q.number}.</strong> ${escapeHtml(q.correct_answer || '-')}</div>`
      )
      .join('');

    const expRows = questions
      .map((q) => {
        const exp = q.structured_explanation;
        const ruleTxt =
          typeof exp?.rule === 'object'
            ? [exp.rule.topic, exp.rule.formula, exp.rule.explanation].filter(Boolean).join(' — ')
            : exp?.rule || q.explanation_vi || '';
        return `
          <div class="exp-row">
            <strong>Câu ${q.number} (${escapeHtml(q.correct_answer)}):</strong> ${escapeHtml(ruleTxt)}
          </div>
        `;
      })
      .join('');

    answerSectionHtml = `
      <div class="page-break"></div>
      <h2 class="ans-heading">BẢNG ĐÁP ÁN &amp; GIẢI THÍCH CHI TIẾT (40 CÂU)</h2>
      <div class="key-grid">${keyCells}</div>
      <div class="exp-list">${expRows}</div>
    `;
  }

  const html = `<!DOCTYPE html>
<html lang="vi">
<head>
  <meta charset="UTF-8" />
  <title>${escapeHtml(examData.title || 'Đề Thi Thử THPT Quốc Gia 2026')} — GrammarPro.io.vn</title>
  <style>
    @page { size: A4; margin: 15mm 16mm; }
    * { box-sizing: border-box; }
    body {
      font-family: 'Times New Roman', Georgia, serif;
      font-size: 11.5pt;
      line-height: 1.5;
      color: #111827;
      margin: 0;
      padding: 16px 24px;
    }
    .header-box {
      border-bottom: 2px solid #111827;
      padding-bottom: 10px;
      margin-bottom: 16px;
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      gap: 12px;
    }
    .header-left { font-size: 10.5pt; text-transform: uppercase; font-weight: 700; }
    .header-right { text-align: right; font-size: 10.5pt; }
    .exam-title {
      text-align: center;
      font-size: 14pt;
      font-weight: 700;
      margin: 12px 0 4px;
      text-transform: uppercase;
    }
    .exam-sub {
      text-align: center;
      font-size: 10.5pt;
      font-style: italic;
      margin-bottom: 16px;
      color: #374151;
    }
    .passage-box {
      margin: 14px 0 10px;
      padding: 10px 12px;
      border: 1px solid #cbd5e1;
      border-radius: 6px;
      background: #f8fafc;
      page-break-inside: avoid;
    }
    .passage-meta { font-weight: 700; font-style: italic; font-size: 10.5pt; margin-bottom: 6px; }
    .passage-title { font-weight: 700; text-align: center; font-size: 12pt; margin-bottom: 6px; }
    .passage-body p { margin: 0 0 6px; text-align: justify; }
    .q-block { margin-bottom: 10px; page-break-inside: avoid; }
    .q-stem { margin-bottom: 4px; }
    .utterances { margin: 4px 0 6px 14px; }
    .utt-line { margin-bottom: 3px; }
    .opt-grid {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 3px 16px;
      margin-left: 12px;
    }
    .page-break { page-break-before: always; }
    .ans-heading { text-align: center; font-size: 13pt; margin: 0 0 12px; border-bottom: 1.5px solid #111827; padding-bottom: 6px; }
    .key-grid {
      display: grid;
      grid-template-columns: repeat(8, 1fr);
      gap: 6px;
      margin-bottom: 16px;
    }
    .key-cell {
      border: 1px solid #cbd5e1;
      padding: 4px 6px;
      text-align: center;
      font-size: 10.5pt;
      border-radius: 4px;
    }
    .exp-row {
      margin-bottom: 6px;
      font-size: 10.5pt;
      line-height: 1.45;
      border-bottom: 1px dashed #e2e8f0;
      padding-bottom: 5px;
    }
    .print-bar {
      position: sticky;
      top: 0;
      background: #0f172a;
      color: #ffffff;
      padding: 10px 16px;
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin: -16px -24px 16px;
      font-family: system-ui, sans-serif;
    }
    .print-btn {
      background: #38bdf8;
      color: #0f172a;
      border: none;
      padding: 7px 16px;
      border-radius: 8px;
      font-weight: 800;
      cursor: pointer;
    }
    @media print {
      .print-bar { display: none !important; }
      body { padding: 0; }
    }
  </style>
</head>
<body>
  <div class="print-bar">
    <span><strong>GrammarPro.io.vn</strong> — Bản in chuẩn khổ A4 (${includeAnswers ? 'Đề + Đáp án chi tiết' : 'Chỉ đề thi'})</span>
    <button class="print-btn" onclick="window.print()">In ngay / Lưu PDF</button>
  </div>
  <div class="header-box">
    <div class="header-left">
      GRAMMARPRO.IO.VN<br/>
      HỆ THỐNG LUYỆN THI THPT QUỐC GIA
    </div>
    <div class="header-right">
      <strong>Môn thi: TIẾNG ANH</strong><br/>
      Thời gian làm bài: 50 phút (40 câu)
    </div>
  </div>
  <div class="exam-title">${escapeHtml(examData.title || 'Đề Thi Thử Tiếng Anh THPT Quốc Gia 2026')}</div>
  <div class="exam-sub">Chuẩn cấu trúc Bộ GD&amp;ĐT 2026 · Nguồn: grammarpro.io.vn/thpt</div>
  ${bodyHtml}
  ${answerSectionHtml}
</body>
</html>`;

  win.document.open();
  win.document.write(html);
  win.document.close();
}
