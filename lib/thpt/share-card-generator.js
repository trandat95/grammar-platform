/**
 * Zero-dependency HTML5 Canvas PNG generators for Thi THPT Quốc Gia:
 * 1. Story Score Card (1080x1350) — shareable on Facebook/TikTok/Zalo
 * 2. Weekly Parent / Tutor Progress Report (1080x1350) — clean trustworthy summary
 */

function triggerPngDownload(canvas, filename) {
  const url = canvas.toDataURL('image/png');
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
}

function drawRoundedRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function wrapText(ctx, text, x, y, maxWidth, lineHeight, maxLines = 2) {
  const words = String(text || '').split(' ');
  let line = '';
  let lines = 0;
  for (let n = 0; n < words.length; n++) {
    const testLine = line + (line ? ' ' : '') + words[n];
    if (ctx.measureText(testLine).width > maxWidth && line) {
      ctx.fillText(line, x, y + lines * lineHeight);
      line = words[n];
      lines += 1;
      if (lines >= maxLines - 1) break;
    } else {
      line = testLine;
    }
  }
  if (line && lines < maxLines) {
    ctx.fillText(line, x, y + lines * lineHeight);
  }
}

export function downloadThptScoreCardPng({
  title = 'Đề Thi Thử THPT Quốc Gia 2026',
  score10 = 0,
  correct = 0,
  total = 40,
  elapsedSec = 0,
  percentilePct = null,
  radar = [],
  userName = 'Thí sinh GrammarPro',
}) {
  if (typeof document === 'undefined') return;
  const canvas = document.createElement('canvas');
  canvas.width = 1080;
  canvas.height = 1350;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  // Background gradient
  const bg = ctx.createLinearGradient(0, 0, 1080, 1350);
  bg.addColorStop(0, '#0f172a');
  bg.addColorStop(0.55, '#1e293b');
  bg.addColorStop(1, '#0c4a6e');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 1080, 1350);

  // Outer card frame
  drawRoundedRect(ctx, 64, 72, 952, 1206, 36);
  ctx.fillStyle = 'rgba(255,255,255,0.06)';
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = 'rgba(56,189,248,0.35)';
  ctx.stroke();

  // Brand header
  ctx.fillStyle = '#38bdf8';
  ctx.font = 'bold 34px system-ui, -apple-system, sans-serif';
  ctx.fillText('GRAMMARPRO.IO.VN', 118, 152);
  ctx.fillStyle = '#94a3b8';
  ctx.font = '600 24px system-ui, -apple-system, sans-serif';
  ctx.fillText('KẾT QUẢ THI THỬ TIẾNG ANH THPT QUỐC GIA 2026', 118, 194);

  // Title
  ctx.fillStyle = '#f8fafc';
  ctx.font = 'bold 36px system-ui, -apple-system, sans-serif';
  wrapText(ctx, title, 118, 266, 844, 46, 2);

  // Big Score Box
  drawRoundedRect(ctx, 118, 354, 844, 240, 28);
  ctx.fillStyle = 'rgba(15,23,42,0.75)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(56,189,248,0.5)';
  ctx.stroke();

  ctx.fillStyle = '#38bdf8';
  ctx.font = '900 132px system-ui, -apple-system, sans-serif';
  ctx.fillText(Number(score10).toFixed(2), 166, 496);

  ctx.fillStyle = '#cbd5e1';
  ctx.font = '700 42px system-ui, -apple-system, sans-serif';
  ctx.fillText('/ 10.00 điểm', 460, 490);

  const mins = Math.floor((Number(elapsedSec) || 0) / 60);
  const secs = (Number(elapsedSec) || 0) % 60;
  ctx.fillStyle = '#e2e8f0';
  ctx.font = '600 28px system-ui, -apple-system, sans-serif';
  ctx.fillText(
    `Thí sinh: ${userName}  •  Đúng ${correct}/${total} câu  •  ${mins}p ${String(secs).padStart(2, '0')}s`,
    166,
    556
  );

  // Percentile Pill
  if (percentilePct && percentilePct > 0) {
    drawRoundedRect(ctx, 118, 622, 844, 68, 20);
    ctx.fillStyle = 'rgba(16,185,129,0.22)';
    ctx.fill();
    ctx.fillStyle = '#34d399';
    ctx.font = '800 30px system-ui, -apple-system, sans-serif';
    ctx.fillText(`Xếp hạng: Cao hơn ${percentilePct}% thí sinh làm đề này`, 156, 666);
  }

  // 6-Axis Breakdown
  const startY = percentilePct ? 738 : 668;
  ctx.fillStyle = '#f8fafc';
  ctx.font = '800 28px system-ui, -apple-system, sans-serif';
  ctx.fillText('BIỂU ĐỒ 6 KỸ NĂNG CHUẨN 2026', 118, startY);

  (radar || []).slice(0, 6).forEach((axis, idx) => {
    const y = startY + 46 + idx * 72;
    const pct = axis.total > 0 ? Math.round((axis.correct / axis.total) * 100) : 0;
    ctx.fillStyle = '#e2e8f0';
    ctx.font = '700 24px system-ui, -apple-system, sans-serif';
    ctx.fillText(axis.short || axis.key, 118, y);

    ctx.fillStyle = pct >= 75 ? '#34d399' : pct >= 50 ? '#fbbf24' : '#f87171';
    ctx.fillText(`${axis.correct}/${axis.total} (${pct}%)`, 805, y);

    // Bar track
    drawRoundedRect(ctx, 118, y + 14, 844, 16, 8);
    ctx.fillStyle = 'rgba(148,163,184,0.22)';
    ctx.fill();

    // Bar fill
    drawRoundedRect(ctx, 118, y + 14, Math.max(16, (844 * pct) / 100), 16, 8);
    ctx.fillStyle = pct >= 75 ? '#10b981' : pct >= 50 ? '#f59e0b' : '#ef4444';
    ctx.fill();
  });

  // Footer
  ctx.fillStyle = '#94a3b8';
  ctx.font = '600 24px system-ui, -apple-system, sans-serif';
  ctx.fillText('Thi thử miễn phí 81 đề tiếng Anh THPT chuẩn 2026 tại grammarpro.io.vn/thpt', 118, 1232);

  triggerPngDownload(canvas, `ket-qua-thpt-${Number(score10).toFixed(2)}.png`);
}

export function downloadThptParentReportPng({
  userName = 'Học sinh',
  completedExams = 0,
  bestScore = 0,
  avgScore = 0,
  targetScore = 8.0,
  streak = 0,
  weeklyDone = 0,
  weeklyTarget = 2,
  pendingMistakes = 0,
  daysLeft = 0,
}) {
  if (typeof document === 'undefined') return;
  const canvas = document.createElement('canvas');
  canvas.width = 1080;
  canvas.height = 1350;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  // Clean light editorial report aesthetic for parents/tutors
  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(0, 0, 1080, 1350);

  // Header band
  const headerGrad = ctx.createLinearGradient(0, 0, 1080, 260);
  headerGrad.addColorStop(0, '#1d4ed8');
  headerGrad.addColorStop(1, '#0284c7');
  ctx.fillStyle = headerGrad;
  ctx.fillRect(0, 0, 1080, 260);

  ctx.fillStyle = '#bae6fd';
  ctx.font = '700 26px system-ui, -apple-system, sans-serif';
  ctx.fillText('GRAMMARPRO.IO.VN  •  BÁO CÁO TIẾN ĐỘ ÔN THI THPT 2026', 76, 84);

  ctx.fillStyle = '#ffffff';
  ctx.font = '900 48px system-ui, -apple-system, sans-serif';
  ctx.fillText(`Báo Cáo Học Tập Tuần: ${userName}`, 76, 158);

  const todayStr = new Date().toLocaleDateString('vi-VN');
  ctx.fillStyle = '#e0f2fe';
  ctx.font = '600 26px system-ui, -apple-system, sans-serif';
  ctx.fillText(`Ngày xuất: ${todayStr}  •  Còn ${daysLeft} ngày tới kỳ thi THPT Quốc Gia`, 76, 214);

  // 4 KPI Cards (2x2)
  const kpis = [
    { label: 'ĐIỂM CAO NHẤT', val: bestScore > 0 ? `${Number(bestScore).toFixed(2)} / 10` : 'Chưa thi', color: '#047857' },
    { label: 'ĐIỂM TRUNG BÌNH', val: avgScore > 0 ? `${Number(avgScore).toFixed(2)} / 10` : 'Chưa có', color: '#2563eb' },
    { label: 'ĐỀ ĐÃ HOÀN THÀNH', val: `${completedExams} / 81 đề`, color: '#7c3aed' },
    { label: 'CHUỖI NGÀY HỌC', val: `${streak} ngày liên tiếp`, color: '#b45309' },
  ];

  kpis.forEach((k, idx) => {
    const col = idx % 2;
    const row = Math.floor(idx / 2);
    const x = 76 + col * 480;
    const y = 310 + row * 210;
    drawRoundedRect(ctx, x, y, 448, 180, 22);
    ctx.fillStyle = '#ffffff';
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = '#e2e8f0';
    ctx.stroke();

    ctx.fillStyle = '#64748b';
    ctx.font = '800 22px system-ui, -apple-system, sans-serif';
    ctx.fillText(k.label, x + 32, y + 58);

    ctx.fillStyle = k.color;
    ctx.font = '900 54px system-ui, -apple-system, sans-serif';
    ctx.fillText(k.val, x + 32, y + 134);
  });

  // Weekly Goal Summary Card
  drawRoundedRect(ctx, 76, 760, 928, 360, 24);
  ctx.fillStyle = '#ffffff';
  ctx.fill();
  ctx.strokeStyle = '#cbd5e1';
  ctx.stroke();

  ctx.fillStyle = '#0f172a';
  ctx.font = '800 32px system-ui, -apple-system, sans-serif';
  ctx.fillText('TỔNG KẾT KẾ HOẠCH TUẦN NÀY', 116, 826);

  const lines = [
    `• Mục tiêu điểm thi THPT 2026: ${Number(targetScore).toFixed(1)}+ điểm`,
    `• Tiến độ đề thi tuần này: ${weeklyDone} / ${weeklyTarget} đề 50 phút`,
    `• Sổ tay câu sai cần khắc phục: ${pendingMistakes} câu`,
    `• Khuyến nghị: Duy trì luyện đều 20 câu/ngày + ôn lại toàn bộ Sổ Câu Sai trước mỗi đề mới.`,
  ];

  ctx.fillStyle = '#334155';
  ctx.font = '600 27px system-ui, -apple-system, sans-serif';
  lines.forEach((line, i) => {
    wrapText(ctx, line, 116, 892 + i * 62, 848, 36, 2);
  });

  // Footer
  ctx.fillStyle = '#475569';
  ctx.font = '700 24px system-ui, -apple-system, sans-serif';
  ctx.fillText('Báo cáo tự động từ Nền tảng Tự học & Luyện thi GrammarPro.io.vn', 76, 1274);

  triggerPngDownload(canvas, `bao-cao-thpt-tuan-${todayStr.replace(/\//g, '-')}.png`);
}
