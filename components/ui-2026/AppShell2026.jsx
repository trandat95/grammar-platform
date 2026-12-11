import React, { useState, useEffect } from "react";
import { useRouter } from "next/router";
import KitIcon from "./KitIcon";
import GrammarProLogo from "./GrammarProLogo";
import SyncStatusIndicator from "../sync/SyncStatusIndicator";
import useGlobalAuth from "../../hooks/useGlobalAuth";
import UnifiedAuthModal from "../auth/UnifiedAuthModal";

/**
 * 5 Cognitive Navigation Hubs consolidating the previous 7-8 header tabs:
 * 1. dashboard (Tổng quan)
 * 2. study | diagnostic (Học & Chẩn đoán)
 * 3. quiz | mistakes (Luyện tập & Ôn sai)
 * 4. gamification (Thành tích)
 * 5. vip (Nâng cấp VIP / ⭐ VIP)
 * + Conditional admin (Quản trị Admin)
 */
export const HUB_ITEMS = [
  { id: "dashboard", label: "Tổng quan", mobileLabel: "Tổng quan", icon: "hub-overview" },
  {
    id: "study",
    label: "Học tập",
    mobileLabel: "Ngữ pháp",
    icon: "hub-study",
    subViews: ["study", "diagnostic"],
  },
  {
    id: "quiz",
    label: "Luyện tập",
    mobileLabel: "Luyện tập",
    icon: "hub-practice",
    subViews: ["quiz", "mistakes"],
  },
  {
    id: "toeic",
    label: "TOEIC AI",
    mobileLabel: "TOEIC",
    icon: "tool-diag",
  },
  {
    id: "thpt",
    label: "Thi THPT",
    mobileLabel: "THPT",
    icon: "hub-thpt",
  },
  {
    id: "game",
    label: "Đấu Trường",
    mobileLabel: "Game",
    icon: "trophy",
  },
  { id: "gamification", label: "Thành tích", mobileLabel: "Thành tích", icon: "hub-achievements" },
  { id: "vip", label: "Gói VIP", mobileLabel: "Gói VIP", icon: "hub-vip", isVip: true },
  // @gp-anchor:nav-hubs
];

export default function AppShell2026({
  activeView,
  onSelectView,
  toeicSubView,
  thptSubView,
  currentUser,
  userTracker,
  savedMistakesCount = 0,
  savedVocabCount = 0,
  syncState,
  onTriggerSync,
  onPullRemote,
  dictSearchInput = "",
  onDictSearchChange,
  onDictSearchSubmit,
  dictEnabled = true,
  onToggleDict,
  isLight = false,
  onToggleTheme,
  onOpenVocabModal,
  onOpenAuthModal,
  onPrefetchView,
  onStartQuizIfEmpty,
  currentChapterTitle = "Chương 01: Các thì",
  sidebarCollapsed = false,
  onToggleSidebarCollapse,
  sidebarContent,
  children,
}) {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [dictToastMsg, setDictToastMsg] = useState("");
  const router = useRouter();
  const globalAuth = useGlobalAuth();

  // Resolved user state (supports both parent-injected and global auto-detected auth)
  const effectiveUser = currentUser !== undefined ? currentUser : globalAuth.currentUser;
  const effectiveTracker = userTracker !== undefined ? userTracker : globalAuth.userTracker;
  const effectiveSavedMistakes = savedMistakesCount !== undefined && savedMistakesCount > 0 ? savedMistakesCount : globalAuth.savedMistakesCount;
  const effectiveSavedVocab = savedVocabCount !== undefined && savedVocabCount > 0 ? savedVocabCount : globalAuth.savedVocabCount;
  const effectiveSyncState = syncState !== undefined ? syncState : globalAuth.syncState;
  const effectiveOpenAuth = onOpenAuthModal || globalAuth.openAuthModal;

  // Automatically close slide-over mobile drawer when switching away from study view
  useEffect(() => {
    if (activeView !== "study") setDrawerOpen(false);
  }, [activeView]);

  const handleSelectHub = (hubId) => {
    if (hubId === "toeic") {
      if (router.pathname !== "/toeic") {
        router.push("/toeic");
      }
      return;
    }
    if (hubId === "thpt") {
      if (router.pathname !== "/thpt") {
        router.push("/thpt");
      }
      return;
    }
    if (hubId === "quiz" && onStartQuizIfEmpty) {
      onStartQuizIfEmpty();
    }
    if (onSelectView) {
      onSelectView(hubId);
    } else {
      const target = hubId === "dashboard" ? "/" : `/?view=${encodeURIComponent(hubId)}`;
      if (router.asPath !== target) {
        router.push(target);
      }
    }
  };

  const isAdmin = !effectiveUser?.isGuest && effectiveUser?.role === "ADMIN";
  const inStudyOrDiagnostic = (activeView === "study" || activeView === "diagnostic") && activeView !== "toeic" && activeView !== "thpt";
  const inQuizOrMistakes = (activeView === "quiz" || activeView === "mistakes") && activeView !== "toeic" && activeView !== "thpt";
  const inToeic = activeView === "toeic";
  const inThpt = activeView === "thpt";

  // Determine current active TOEIC & THPT sub-view
  const currentPath = router.pathname || (typeof window !== "undefined" ? window.location.pathname : "");
  const activeToeicSub = toeicSubView || (
    currentPath.startsWith("/toeic/diagnostic") ? "diagnostic" :
    currentPath.startsWith("/toeic/new-2027") ? "new2027" :
    currentPath.startsWith("/toeic/tests") ? "tests" :
    currentPath.startsWith("/toeic/dictation") ? "dictation" :
    (currentPath.startsWith("/toeic/mistakes") || currentPath.startsWith("/toeic/flashcards")) ? "srs" :
    "hub"
  );
  const activeThptSub = thptSubView || (
    currentPath.startsWith("/thpt/diagnostic") ? "diagnostic" :
    currentPath.startsWith("/thpt/tests") ? "tests" :
    currentPath.startsWith("/thpt/practice") ? "practice" :
    currentPath.startsWith("/thpt/mistakes") ? "mistakes" :
    currentPath.startsWith("/thpt/flashcards") ? "flashcards" :
    "hub"
  );

  const handleToeicNav = (targetPath) => {
    if (router.asPath === targetPath || router.pathname === targetPath) return;
    router.push(targetPath);
  };

  return (
    <>
    <div
      className={`ge-app-root ${isLight ? "theme-light" : "theme-dark"}`}
      data-theme={isLight ? "light" : "dark"}
    >
      {/* 1. Sticky Header (56px) */}
      <header className="ge-header-2026" role="banner">
        {/* Left: Brand Logo & Domain Mark (grammarpro.io.vn) */}
        <GrammarProLogo
          variant="header"
          size={30}
          onClick={() => handleSelectHub("dashboard")}
        />

        {/* Center: Desktop 5-Hub Segmented Navigation */}
        <nav className="ge-hub-nav" aria-label="Điều hướng chính">
          {HUB_ITEMS.map((hub) => {
            const isActive =
              activeView === hub.id || (hub.subViews && hub.subViews.includes(activeView));
            const labelText =
              hub.isVip && effectiveUser?.role === "VIP" ? "VIP" : hub.label;
            return (
              <button
                key={hub.id}
                type="button"
                className={`ge-hub-tab ds-focusable ${isActive ? "is-active" : ""}`}
                aria-current={isActive ? "page" : undefined}
                onClick={() => handleSelectHub(hub.id)}
                onMouseEnter={() => onPrefetchView && onPrefetchView(hub.id)}
                onFocus={() => onPrefetchView && onPrefetchView(hub.id)}
              >
                <KitIcon name={hub.icon} size={15} />
                <span>{labelText}</span>
                {hub.id === "quiz" && effectiveSavedMistakes > 0 && (
                  <span
                    style={{
                      backgroundColor: "var(--ds-btn-danger)",
                      color: "var(--ds-text-on-accent)",
                      fontSize: "0.65rem",
                      fontWeight: 700,
                      padding: "1px 5px",
                      borderRadius: "999px",
                      lineHeight: 1.2,
                    }}
                  >
                    {effectiveSavedMistakes}
                  </span>
                )}
              </button>
            );
          })}

          {isAdmin && (
            <button
              type="button"
              className={`ge-hub-tab ds-focusable ${activeView === "admin" ? "is-active" : ""}`}
              aria-current={activeView === "admin" ? "page" : undefined}
              style={{ color: "var(--ds-danger)" }}
              onClick={() => onSelectView("admin")}
            >
              <KitIcon name="hub-admin" size={15} />
              <span>Quản trị</span>
            </button>
          )}
        </nav>

        {/* Right: Quick Tools + Streak/XP + Account */}
        <div className="ge-header-actions">
          <div className="ge-hide-mobile">
            <SyncStatusIndicator
              syncState={effectiveSyncState}
              isLight={isLight}
              isGuest={Boolean(effectiveUser?.isGuest)}
              onOpenAuth={effectiveOpenAuth}
              onTriggerSync={onTriggerSync}
              onPullRemote={onPullRemote}
            />
          </div>

          {/* Quick Search Box (Desktop >= 1120px) */}
          <div className="ge-search-wrap" style={{ position: "relative", display: "flex", alignItems: "center" }}>
            <span style={{ position: "absolute", left: "9px", pointerEvents: "none", display: "inline-flex", color: "var(--ds-text-muted)" }}>
              <KitIcon name="tool-search" size={14} />
            </span>
            <input
              type="text"
              value={dictSearchInput}
              onChange={(e) => onDictSearchChange && onDictSearchChange(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && dictSearchInput.trim() && onDictSearchSubmit) {
                  onDictSearchSubmit(dictSearchInput.trim());
                }
              }}
              placeholder="Tra từ nhanh..."
              aria-label="Tra từ nhanh"
              className="ds-focusable"
              style={{
                height: "30px",
                padding: "0 10px 0 28px",
                backgroundColor: "var(--ds-card)",
                border: "1px solid var(--ds-border)",
                borderRadius: "999px",
                fontSize: "0.78rem",
                color: "var(--ds-text)",
                width: "112px",
              }}
            />
          </div>

          {/* Click-to-Lookup Dictionary Pill */}
          <button
            type="button"
            onClick={() => {
              if (onToggleDict) onToggleDict();
              const nextState = !dictEnabled;
              setDictToastMsg(
                nextState
                  ? "Đã bật Từ điển 1 chạm: Chạm hoặc bôi đen từ tiếng Anh bất kỳ để tra nghĩa."
                  : "Đã tắt chế độ Từ điển 1 chạm."
              );
              setTimeout(() => setDictToastMsg(""), 2600);
            }}
            aria-pressed={dictEnabled}
            title={dictEnabled ? "Chế độ click tra từ nhanh đang BẬT" : "Click để bật tra từ nhanh"}
            className="ds-btn ds-focusable ge-hide-tablet"
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "4px",
              padding: "4px 9px",
              borderRadius: "999px",
              fontSize: "0.74rem",
              fontWeight: 700,
              border: `1px solid ${dictEnabled ? "var(--ds-success-border)" : "var(--ds-border)"}`,
              backgroundColor: dictEnabled ? "var(--ds-success-bg)" : "var(--ds-bg-elevated)",
              color: dictEnabled ? "var(--ds-success)" : "var(--ds-text-secondary)",
              cursor: "pointer",
            }}
          >
            <KitIcon name="tool-dict" size={14} />
            <span className="ge-hide-laptop-compact">Tra từ: {dictEnabled ? "BẬT" : "TẮT"}</span>
          </button>

          {/* Saved Vocabulary Notebook */}
          <button
            type="button"
            onClick={onOpenVocabModal}
            title="Sổ tay từ vựng đã lưu"
            className="ds-btn ds-focusable ge-hide-mobile"
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "4px",
              padding: "4px 9px",
              borderRadius: "999px",
              fontSize: "0.74rem",
              fontWeight: 700,
              border: `1px solid ${effectiveSavedVocab > 0 ? "var(--ds-warning-border)" : "var(--ds-border)"}`,
              backgroundColor: effectiveSavedVocab > 0 ? "var(--ds-warning-bg)" : "var(--ds-bg-elevated)",
              color: effectiveSavedVocab > 0 ? "var(--ds-warning)" : "var(--ds-text-secondary)",
              cursor: "pointer",
            }}
          >
            <KitIcon name="tool-vocab" size={14} />
            <span>{effectiveSavedVocab}</span>
          </button>

          {/* Theme Switcher */}
          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={isLight ? "Chuyển sang giao diện Tối" : "Chuyển sang giao diện Sáng"}
            title={isLight ? "Chuyển sang Dark Mode" : "Chuyển sang Light Mode"}
            className="ds-btn ds-focusable ge-theme-btn"
            style={{
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
              gap: "4px",
              padding: "4px 8px",
              borderRadius: "999px",
              border: "1px solid var(--ds-border)",
              backgroundColor: "var(--ds-card)",
              color: "var(--ds-text)",
              fontSize: "0.74rem",
              fontWeight: 700,
              cursor: "pointer",
            }}
          >
            <KitIcon name={isLight ? "tool-theme-light" : "tool-theme-dark"} size={14} />
            <span className="ge-hide-laptop-compact">{isLight ? "Sáng" : "Tối"}</span>
          </button>

          {/* Streak & XP Pills */}
          <button
            type="button"
            onClick={() => onSelectView("dashboard")}
            title="Chuỗi ngày học liên tiếp"
            className="ds-focusable ge-streak-pill-live"
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "4px",
              padding: "4px 10px",
              borderRadius: "999px",
              border: "1px solid var(--ds-warning-border)",
              backgroundColor: "var(--ds-warning-bg)",
              color: "var(--ds-warning)",
              fontSize: "0.74rem",
              fontWeight: 800,
              cursor: "pointer",
              whiteSpace: "nowrap",
            }}
          >
            <span className="ge-streak-flame-live" aria-hidden="true" style={{ display: "inline-flex", alignItems: "center" }}>
              <KitIcon name="flame" size={15} />
            </span>
            <span>{effectiveTracker?.streak || 0}d</span>
          </button>

          <button
            type="button"
            onClick={() => onSelectView("dashboard")}
            title="Tổng điểm XP"
            className="ds-focusable ge-hide-tablet"
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "3px",
              padding: "4px 8px",
              borderRadius: "999px",
              border: "1px solid var(--ds-accent-border)",
              backgroundColor: "var(--ds-accent-bg)",
              color: "var(--ds-accent)",
              fontSize: "0.74rem",
              fontWeight: 800,
              cursor: "pointer",
              whiteSpace: "nowrap",
            }}
          >
            <span>{Number(effectiveTracker?.xp || 0).toLocaleString()} XP</span>
          </button>

          {/* Admin Quick Shortcut on Mobile */}
          {isAdmin && (
            <button
              type="button"
              onClick={() => onSelectView("admin")}
              aria-label="Mở Bảng điều khiển Admin"
              title="Quản trị Admin"
              className="ge-show-mobile-only ge-admin-mobile-btn ds-focusable"
              style={{
                borderRadius: "999px",
                border: "1px solid var(--ds-danger-border)",
                backgroundColor: "var(--ds-danger-bg)",
                color: "var(--ds-danger)",
                cursor: "pointer",
                alignItems: "center",
              }}
            >
              <KitIcon name="hub-admin" size={14} />
              <span className="ge-hide-mobile">Quản trị</span>
            </button>
          )}

          {/* Account / Login Pill */}
          <button
            type="button"
            onClick={effectiveOpenAuth}
            className="ds-btn ds-focusable ge-auth-pill"
            style={{
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
              gap: "6px",
              padding: "5px 11px",
              borderRadius: "999px",
              backgroundColor: effectiveUser?.isGuest ? "var(--ds-btn-primary)" : "var(--ds-bg-elevated)",
              color: effectiveUser?.isGuest ? "var(--ds-text-on-accent)" : "var(--ds-text)",
              border: effectiveUser?.isGuest ? "1px solid var(--ds-btn-primary)" : "1px solid var(--ds-border)",
              fontSize: "0.76rem",
              fontWeight: 700,
              cursor: "pointer",
              maxWidth: "130px",
              whiteSpace: "nowrap",
            }}
          >
            <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
              {effectiveUser?.isGuest ? "Đăng nhập" : effectiveUser?.name || "Tài khoản"}
            </span>
          </button>
        </div>
      </header>

      {/* 2. Contextual Segmented Sub-Bar inside Hubs */}
      {inStudyOrDiagnostic && (
        <div className="ge-subnav-bar" data-no-dict="true">
          <div className="ge-subnav-pills" role="tablist" aria-label="Phân khu Học tập">
            <button
              type="button"
              role="tab"
              aria-selected={activeView === "study"}
              onClick={() => onSelectView("study")}
              className={`ge-subnav-btn ds-focusable ${activeView === "study" ? "is-active" : ""}`}
            >
              <KitIcon name="book" size={15} />
              <span>Bài học ngữ pháp (12 chương)</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeView === "diagnostic"}
              onClick={() => onSelectView("diagnostic")}
              className={`ge-subnav-btn ds-focusable ${activeView === "diagnostic" ? "is-active" : ""}`}
            >
              <KitIcon name="target" size={15} />
              <span>Kiểm tra trình độ &amp; Lộ trình</span>
            </button>
          </div>

          {activeView === "study" && onToggleSidebarCollapse && (
            <button
              type="button"
              onClick={onToggleSidebarCollapse}
              className="ge-hide-desktop-toggle ds-focusable"
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "6px",
                padding: "5px 12px",
                borderRadius: "7px",
                border: "1px solid var(--ds-border)",
                backgroundColor: "var(--ds-card)",
                color: "var(--ds-text-secondary)",
                fontSize: "0.76rem",
                fontWeight: 700,
                cursor: "pointer",
              }}
            >
              <KitIcon name="menu" size={14} />
              <span>{sidebarCollapsed ? "Hiện mục lục chương" : "Thu gọn mục lục"}</span>
            </button>
          )}
        </div>
      )}

      {inQuizOrMistakes && (
        <div className="ge-subnav-bar" data-no-dict="true">
          <div className="ge-subnav-pills" role="tablist" aria-label="Phân khu Luyện tập">
            <button
              type="button"
              role="tab"
              aria-selected={activeView === "quiz"}
              onClick={() => handleSelectHub("quiz")}
              className={`ge-subnav-btn ds-focusable ${activeView === "quiz" ? "is-active" : ""}`}
            >
              <KitIcon name="bolt" size={15} />
              <span>Làm đề trắc nghiệm</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeView === "mistakes"}
              onClick={() => onSelectView("mistakes")}
              className={`ge-subnav-btn ds-focusable ${activeView === "mistakes" ? "is-active" : ""}`}
            >
              <KitIcon name="book" size={15} />
              <span>Sổ tay câu sai ({effectiveSavedMistakes})</span>
            </button>
          </div>
          <div style={{ gap: "6px" }} className="ge-show-mobile-only">
            <button
              type="button"
              onClick={onOpenVocabModal}
              className="ds-focusable"
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "4px",
                padding: "4px 10px",
                borderRadius: "7px",
                border: "1px solid var(--ds-warning-border)",
                backgroundColor: "var(--ds-warning-bg)",
                color: "var(--ds-warning)",
                fontSize: "0.74rem",
                fontWeight: 700,
                cursor: "pointer",
              }}
            >
              <KitIcon name="tool-vocab" size={14} />
              <span>Sổ từ ({effectiveSavedVocab})</span>
            </button>
          </div>
        </div>
      )}

      {inToeic && (
        <div className="ge-subnav-bar" data-no-dict="true">
          <div className="ge-subnav-pills" role="tablist" aria-label="Phân khu TOEIC AI">
            <button
              type="button"
              role="tab"
              aria-selected={activeToeicSub === "hub"}
              onClick={() => handleToeicNav("/toeic")}
              className={`ge-subnav-btn ds-focusable ${activeToeicSub === "hub" ? "is-active" : ""}`}
            >
              <KitIcon name="home" size={15} />
              <span>Trung tâm TOEIC</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeToeicSub === "diagnostic"}
              onClick={() => handleToeicNav("/toeic/diagnostic")}
              className={`ge-subnav-btn ds-focusable ${activeToeicSub === "diagnostic" ? "is-active" : ""}`}
            >
              <KitIcon name="target" size={15} />
              <span>Test Chẩn Đoán AI</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeToeicSub === "tests"}
              onClick={() => handleToeicNav("/toeic/tests")}
              className={`ge-subnav-btn ds-focusable ${activeToeicSub === "tests" ? "is-active" : ""}`}
            >
              <KitIcon name="books" size={15} />
              <span>20 Đề TOEIC 2026</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeToeicSub === "new2027"}
              onClick={() => handleToeicNav("/toeic/new-2027")}
              className={`ge-subnav-btn ds-focusable ${activeToeicSub === "new2027" ? "is-active" : ""}`}
            >
              <KitIcon name="sparkles" size={15} />
              <span>New TOEIC 2027</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeToeicSub === "dictation"}
              onClick={() => handleToeicNav("/toeic/dictation")}
              className={`ge-subnav-btn ds-focusable ${activeToeicSub === "dictation" ? "is-active" : ""}`}
            >
              <KitIcon name="headphones" size={15} />
              <span>Dictation Studio</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeToeicSub === "srs"}
              onClick={() => handleToeicNav("/toeic/mistakes-srs")}
              className={`ge-subnav-btn ds-focusable ${activeToeicSub === "srs" ? "is-active" : ""}`}
            >
              <KitIcon name="refresh" size={15} />
              <span>Sổ Tay Flashcard</span>
            </button>
          </div>
        </div>
      )}

      {inThpt && (
        <div className="ge-subnav-bar" data-no-dict="true">
          <div className="ge-subnav-pills" role="tablist" aria-label="Phân khu Thi THPT Quốc Gia">
            <button
              type="button"
              role="tab"
              aria-selected={activeThptSub === "hub"}
              onClick={() => handleToeicNav("/thpt")}
              className={`ge-subnav-btn ds-focusable ${activeThptSub === "hub" ? "is-active" : ""}`}
            >
              <KitIcon name="home" size={15} />
              <span>Trung tâm THPT</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeThptSub === "diagnostic"}
              onClick={() => handleToeicNav("/thpt/diagnostic")}
              className={`ge-subnav-btn ds-focusable ${activeThptSub === "diagnostic" ? "is-active" : ""}`}
            >
              <KitIcon name="target" size={15} />
              <span>Đo Trình Độ 15p</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeThptSub === "tests"}
              onClick={() => handleToeicNav("/thpt#kho-de")}
              className={`ge-subnav-btn ds-focusable ${activeThptSub === "tests" ? "is-active" : ""}`}
            >
              <KitIcon name="books" size={15} />
              <span>81 Đề Thi Thử</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeThptSub === "practice"}
              onClick={() => handleToeicNav("/thpt/practice/arrangement")}
              className={`ge-subnav-btn ds-focusable ${activeThptSub === "practice" ? "is-active" : ""}`}
            >
              <KitIcon name="bolt" size={15} />
              <span>6 Dạng Bài</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeThptSub === "mistakes"}
              onClick={() => handleToeicNav("/thpt/mistakes")}
              className={`ge-subnav-btn ds-focusable ${activeThptSub === "mistakes" ? "is-active" : ""}`}
            >
              <KitIcon name="book" size={15} />
              <span>Sổ Câu Sai</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeThptSub === "flashcards"}
              onClick={() => handleToeicNav("/thpt/flashcards")}
              className={`ge-subnav-btn ds-focusable ${activeThptSub === "flashcards" ? "is-active" : ""}`}
            >
              <KitIcon name="refresh" size={15} />
              <span>Từ Vựng Hay Thi</span>
            </button>
          </div>
        </div>
      )}

      {/* 3. Mobile/Tablet Sticky Chapter Bar (only in Study Mode < 1024px) */}
      {activeView === "study" && (
        <div className="ge-mobile-chapter-bar" data-no-dict="true">
          <span
            style={{
              fontSize: "0.82rem",
              fontWeight: 700,
              color: "var(--ds-accent)",
              overflow: "hidden",
              textOverflow: "ellipsis",
              whiteSpace: "nowrap",
            }}
          >
            {currentChapterTitle}
          </span>
          <button
            type="button"
            onClick={() => setDrawerOpen((prev) => !prev)}
            className="ds-focusable"
            style={{
              padding: "6px 11px",
              borderRadius: "7px",
              fontSize: "0.76rem",
              fontWeight: 700,
              backgroundColor: "var(--ds-card)",
              color: "var(--ds-text)",
              border: "1px solid var(--ds-border)",
              cursor: "pointer",
              flexShrink: 0,
            }}
          >
            {drawerOpen ? "Đóng mục lục ✕" : "Chọn chuyên đề ☰"}
          </button>
        </div>
      )}

      {/* 4. Main Content Area */}
      {activeView === "study" ? (
        <div className={`ge-study-shell ${sidebarCollapsed ? "is-collapsed" : ""}`}>
          {drawerOpen && (
            <div
              className="ge-drawer-backdrop"
              onClick={() => setDrawerOpen(false)}
              aria-hidden="true"
            />
          )}
          <aside
            id="chapter-sidebar"
            data-no-dict="true"
            className={`ge-chapter-sidebar ${drawerOpen ? "is-open" : ""}`}
            aria-label="Mục lục 12 Chuyên đề"
            onClick={(e) => {
              // Auto-close slide drawer when choosing a lesson on mobile/tablet
              if (drawerOpen && e.target.closest("[data-lesson-item='true']")) {
                setDrawerOpen(false);
              }
            }}
          >
            {sidebarContent}
          </aside>
          <main id="learning-content-area" data-dict-area="true" className="ge-study-main">
            {children}
          </main>
        </div>
      ) : (
        <div style={{ flex: 1, display: "flex", flexDirection: "column" }}>{children}</div>
      )}

      {/* 4B. Global Brand Domain Signature Footer */}
      <footer className="ge-brand-footer" data-no-dict="true">
        <div className="ge-brand-footer-inner">
          <GrammarProLogo variant="footer" />

          <div className="ge-brand-footer-meta">
            <div className="ge-brand-footer-links" style={{ display: "flex", flexWrap: "wrap", gap: "0.65rem", alignItems: "center" }}>
              <button type="button" onClick={() => handleSelectHub("dashboard")} className="ge-brand-footer-link">
                Trang chủ
              </button>
              <button type="button" onClick={() => handleSelectHub("study")} className="ge-brand-footer-link">
                12 Chuyên đề
              </button>
              <button type="button" onClick={() => handleToeicNav("/toeic")} className="ge-brand-footer-link">
                TOEIC AI Hub
              </button>
              <button type="button" onClick={() => handleToeicNav("/toeic/tests")} className="ge-brand-footer-link">
                20 Đề TOEIC 2026
              </button>
              <button type="button" onClick={() => handleToeicNav("/toeic/new-2027")} className="ge-brand-footer-link">
                New TOEIC 2027
              </button>
              <button type="button" onClick={() => handleToeicNav("/thpt")} className="ge-brand-footer-link">
                Thi THPT Quốc Gia
              </button>
              <button type="button" onClick={() => handleToeicNav("/thpt/flashcards")} className="ge-brand-footer-link">
                Từ Vựng THPT Hay Thi
              </button>
              <button type="button" onClick={() => handleSelectHub("vip")} className="ge-brand-footer-link" style={{ color: "var(--ds-warning)", display: "inline-flex", alignItems: "center", gap: "4px" }}>
                <KitIcon name="crown" size={13} />
                <span>Mở khóa VIP</span>
              </button>
              <a href="/ve-chung-toi" className="ge-brand-footer-link" style={{ textDecoration: "none" }}>
                Về chúng tôi
              </a>
              <a href="/lien-he" className="ge-brand-footer-link" style={{ textDecoration: "none" }}>
                Liên hệ
              </a>
              <a href="/dieu-khoan" className="ge-brand-footer-link" style={{ textDecoration: "none" }}>
                Điều khoản
              </a>
              <a href="/bao-mat" className="ge-brand-footer-link" style={{ textDecoration: "none" }}>
                Bảo mật
              </a>
            </div>
            <div style={{ fontSize: "0.72rem", color: "var(--ds-text-muted)", display: "flex", alignItems: "center", gap: "0.5rem", flexWrap: "wrap" }}>
              <span className="ge-mobile-hide">12 Chuyên đề • 2.939 câu Ngữ pháp • 40 Đề TOEIC • 81 Đề Thi THPT Quốc Gia</span>
              <span className="ge-mobile-hide">•</span>
              <a href="https://zalo.me/0901569147" target="_blank" rel="noopener noreferrer" style={{ fontWeight: 700, color: "var(--ds-accent)", textDecoration: "none" }}>
                Zalo Admin
              </a>
              <span>•</span>
              <a href="https://www.facebook.com/Grammarprovn" target="_blank" rel="noopener noreferrer" style={{ fontWeight: 700, color: "var(--ds-text-secondary)", textDecoration: "none" }}>
                Facebook
              </a>
              <span>•</span>
              <a href="https://www.youtube.com/@grammarprovn" target="_blank" rel="noopener noreferrer" style={{ fontWeight: 700, color: "var(--ds-text-secondary)", textDecoration: "none" }}>
                YouTube
              </a>
              <span>•</span>
              <a href="https://www.tiktok.com/@grammarpro7" target="_blank" rel="noopener noreferrer" style={{ fontWeight: 700, color: "var(--ds-text-secondary)", textDecoration: "none" }}>
                TikTok
              </a>
              <span className="ge-mobile-hide">•</span>
              <span style={{ fontWeight: 700, color: "var(--ds-accent)" }}>© {new Date().getFullYear()} grammarpro.io.vn</span>
            </div>
          </div>
        </div>
      </footer>

      {dictToastMsg && (
        <div
          role="status"
          aria-live="polite"
          style={{
            position: "fixed",
            bottom: "80px",
            left: "50%",
            transform: "translateX(-50%)",
            zIndex: 1350,
            backgroundColor: "var(--ds-card)",
            color: "var(--ds-text)",
            border: "1px solid var(--ds-accent-border)",
            borderRadius: "999px",
            padding: "0.55rem 1.05rem",
            fontSize: "0.8rem",
            fontWeight: 700,
            boxShadow: "0 10px 30px rgba(0,0,0,0.2)",
            maxWidth: "90vw",
            textAlign: "center",
          }}
        >
          {dictToastMsg}
        </div>
      )}

      {/* Fallback Unified Auth & Account Profile Modal when parent doesn't provide onOpenAuthModal */}
      {!onOpenAuthModal && (
        <UnifiedAuthModal
          isOpen={globalAuth.isAuthModalOpen}
          onClose={globalAuth.closeAuthModal}
          currentUser={globalAuth.currentUser}
          activeAuthToken={globalAuth.activeAuthToken}
          userTracker={globalAuth.userTracker}
          savedMistakesCount={effectiveSavedMistakes}
          savedVocabCount={effectiveSavedVocab}
          isLight={isLight}
          onLogin={globalAuth.handleLogin}
          onSignUp={globalAuth.handleSignUp}
          onLogout={globalAuth.handleLogout}
          onRefreshUser={globalAuth.refreshUser}
        />
      )}
    </div>

    {/* 5. Mobile Bottom Navigation Bar — rendered outside .ge-app-root (overflow-x: clip) so iOS Safari fixed-layer touch hit-testing always works! (6 clean hubs, Game removed) */}
    <nav
      className={`ge-mobile-bottom-nav ${isLight ? "theme-light" : "theme-dark"}`}
      data-theme={isLight ? "light" : "dark"}
      aria-label="Điều hướng di động"
      data-no-dict="true"
    >
      {HUB_ITEMS.filter((hub) => hub.id !== "gamification" && hub.id !== "game").map((hub) => {
        const isActive =
          activeView === hub.id || (hub.subViews && hub.subViews.includes(activeView));
        return (
          <button
            key={hub.id}
            type="button"
            className={`ge-mobile-nav-item ds-focusable ${isActive ? "is-active" : ""}`}
            aria-current={isActive ? "page" : undefined}
            onClick={(e) => {
              e.stopPropagation();
              handleSelectHub(hub.id);
            }}
            style={{ position: "relative" }}
          >
            <KitIcon name={hub.icon} size={19} />
            <span>{hub.mobileLabel}</span>
            {hub.id === "quiz" && effectiveSavedMistakes > 0 && (
              <span
                style={{
                  position: "absolute",
                  top: "4px",
                  right: "18%",
                  backgroundColor: "var(--ds-btn-danger)",
                  color: "var(--ds-text-on-accent)",
                  fontSize: "0.6rem",
                  fontWeight: 800,
                  padding: "1px 4px",
                  borderRadius: "999px",
                }}
              >
                {effectiveSavedMistakes}
              </span>
            )}
          </button>
        );
      })}
    </nav>
    </>
  );
}
