import React, { useState, useEffect } from 'react';

/**
 * ============================================================================
 * GRAMMARPRO.IO.VN — FLOATING QUICK-LOOKUP GRAMMAR CHEAT SHEET (Ctrl+K)
 * ============================================================================
 * Lets learners press Ctrl+K (or click the floating button) anywhere on the site
 * to instantly look up TOEIC formulas & traps without leaving their page.
 */

const QUICK_FORMULAS = [
  { tag: 'Bị động', title: 'Bị động Modal', formula: 'S + must / should / can + be + V3/ed' },
  { tag: 'Quan hệ', title: 'Cấm THAT sau dấu phẩy', formula: '..., who / which (TUYỆT ĐỐI KHÔNG dùng that)' },
  { tag: 'Điều kiện', title: 'Đảo ngữ Loại 1–2–3', formula: 'Should + S + V0 | Were + S + to V | Had + S + V3' },
  { tag: 'Bẫy Part 5', title: 'Liên từ vs Giới từ', formula: 'Although / Because + S V  ≠  Despite / Due to + N' },
  { tag: 'Giả định', title: 'Thức giả định (Subjunctive)', formula: 'suggest / recommend / essential + that + S + V0' },
  { tag: 'Hòa hợp', title: 'A number of vs The number of', formula: 'A number of + V(nhiều) | The number of + V(ít)' },
  { tag: 'Nhờ vả', title: 'Causative (Have / Get)', formula: 'have + O(vật) + V3/ed | have + người + V0' },
  { tag: 'Thì', title: 'Tương lai hoàn thành', formula: 'By + [mốc tương lai], S + will have + V3/ed' },
];

export const InteractiveCheatSheetModal: React.FC = () => {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setOpen((o) => !o);
      } else if (e.key === 'Escape') {
        setOpen(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const filtered = QUICK_FORMULAS.filter((f) =>
    `${f.tag} ${f.title} ${f.formula}`.toLowerCase().includes(query.trim().toLowerCase())
  );

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="fixed bottom-5 right-5 z-40 inline-flex items-center gap-2 rounded-full bg-slate-900 px-4 py-2.5 text-xs font-bold text-white shadow-lg transition hover:bg-blue-600 print:hidden"
        title="Tra nhanh công thức ngữ pháp (Ctrl+K)"
      >
        <span>⚡ Tra nhanh công thức</span>
        <kbd className="rounded bg-white/15 px-1.5 py-0.5 font-mono text-[10px]">Ctrl+K</kbd>
      </button>

      {open && (
        <div
          className="fixed inset-0 z-50 flex items-start justify-center bg-slate-950/60 p-4 pt-20 backdrop-blur-sm"
          onClick={() => setOpen(false)}
        >
          <div
            className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-4 shadow-2xl dark:border-slate-700 dark:bg-slate-900"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-2 border-b border-slate-200 pb-3 dark:border-slate-700">
              <input
                type="text"
                autoFocus
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Gõ tên công thức (VD: bị động, giả định, despite...)"
                className="w-full bg-transparent text-sm text-slate-900 outline-none dark:text-white"
              />
              <button type="button" onClick={() => setOpen(false)} className="rounded-lg px-2 py-1 text-xs font-bold text-slate-400 hover:text-slate-700">
                ESC
              </button>
            </div>

            <ul className="mt-3 max-h-80 space-y-2 overflow-y-auto">
              {filtered.map((item) => (
                <li key={item.title} className="rounded-xl border border-slate-100 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-800/70">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-900 dark:text-white">{item.title}</span>
                    <span className="rounded-full bg-blue-100 px-2 py-0.5 text-[10px] font-bold text-blue-700 dark:bg-blue-900/50 dark:text-sky-300">
                      {item.tag}
                    </span>
                  </div>
                  <code className="mt-1 block font-mono text-xs font-semibold text-blue-700 dark:text-sky-400">
                    {item.formula}
                  </code>
                </li>
              ))}
              {filtered.length === 0 && (
                <li className="py-6 text-center text-xs text-slate-400">Không tìm thấy công thức phù hợp.</li>
              )}
            </ul>
          </div>
        </div>
      )}
    </>
  );
};
