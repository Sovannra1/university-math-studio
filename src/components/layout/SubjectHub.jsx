"use client";

import React, { useState, useMemo, useEffect, useRef } from "react";
import Link from "next/link";
import {
  TrendingUp,
  Sigma,
  Grid3X3,
  Orbit,
  BookOpen,
  BookA,
  GraduationCap,
  ArrowRight,
  Sparkles,
  Bookmark,
  Binary,
  GitBranch,
  Activity,
  BarChart3,
  Hash,
  Boxes,
  Compass,
  Calculator,
  Shapes,
  Waves,
  Layers,
  X,
  Clock,
  ShieldCheck,
  Search,
  Languages,
  MoreVertical,
  Sun,
  Moon,
  LogOut,
  LogIn,
} from "lucide-react";
import { APP_VERSION } from "@/lib/appConfig";
import AuthButton from "@/components/auth/AuthButton";
import ThemeToggle from "@/components/theme/ThemeToggle";
import Tooltip from "@/components/common/Tooltip";
import { useAuth } from "@/components/auth/AuthContext";
import { useTheme } from "@/components/theme/ThemeContext";
import Footer from "@/components/layout/Footer";
import MathText from "@/components/common/MathText";
import MathDictionaryModal from "@/components/common/MathDictionaryModal";
import mathDictionaryData from "@/data/mathDictionary.json";
import { searchDictionaryEntries } from "@/lib/mathDictionarySearch";

const SUBJECT_THEMES = {
  "logic-proofs": {
    icon: Binary,
    symbol: "∀",
    spineBg: "from-[#7e021f] via-[#9c0329] to-[#620116]",
    coverTint: "from-white via-[#fffafa] to-[#fff0f0]",
    badgeBg: "bg-[#ffe9e8] text-[#9c0329] border-[#fdbcbc]",
    iconBg: "bg-[#9c0329] text-white",
    accentBorder: "border-[#f3b6b5]",
    ribbonColor: "text-[#9c0329]",
  },
  calculus: {
    icon: TrendingUp,
    symbol: "∫",
    spineBg: "from-[#b80431] via-[#db073d] to-[#8a0224]",
    coverTint: "from-white via-[#fffafa] to-[#fff1f1]",
    badgeBg: "bg-[#ffe9e8] text-[#9c0329] border-[#fdbcbc]",
    iconBg: "bg-[#db073d] text-white",
    accentBorder: "border-[#f3b6b5]",
    ribbonColor: "text-[#db073d]",
  },
  "linear-algebra": {
    icon: Grid3X3,
    symbol: "[A]",
    spineBg: "from-[#006bb3] via-[#0085dd] to-[#004f85]",
    coverTint: "from-white via-[#f8fbff] to-[#ebf4fd]",
    badgeBg: "bg-[#e8f4fd] text-[#005c9e] border-[#b6dcf8]",
    iconBg: "bg-[#0085dd] text-white",
    accentBorder: "border-[#abd4f4]",
    ribbonColor: "text-[#0085dd]",
  },
  "discrete-math": {
    icon: GitBranch,
    symbol: "G",
    spineBg: "from-[#007a88] via-[#0097a8] to-[#005863]",
    coverTint: "from-white via-[#f7fdfe] to-[#eaf8fa]",
    badgeBg: "bg-[#e6f7f9] text-[#006b78] border-[#b2e4ea]",
    iconBg: "bg-[#0097a8] text-white",
    accentBorder: "border-[#a6dde4]",
    ribbonColor: "text-[#0097a8]",
  },
  ode: {
    icon: Activity,
    symbol: "y′",
    spineBg: "from-[#9a4a00] via-[#b95a00] to-[#753800]",
    coverTint: "from-white via-[#fffcf8] to-[#fdf3e7]",
    badgeBg: "bg-[#fdf3e7] text-[#8a4300] border-[#f2d0a9]",
    iconBg: "bg-[#b95a00] text-white",
    accentBorder: "border-[#ecc69b]",
    ribbonColor: "text-[#b95a00]",
  },
  "probability-statistics": {
    icon: BarChart3,
    symbol: "P",
    spineBg: "from-[#007d4b] via-[#009b5e] to-[#005936]",
    coverTint: "from-white via-[#f7fdf9] to-[#e9f8f1]",
    badgeBg: "bg-[#e7f7f0] text-[#006e42] border-[#b3e6d1]",
    iconBg: "bg-[#009b5e] text-white",
    accentBorder: "border-[#a8e0c8]",
    ribbonColor: "text-[#009b5e]",
  },
  "number-theory": {
    icon: Hash,
    symbol: "≡",
    spineBg: "from-[#5d3fd3] via-[#7052e6] to-[#442ba8]",
    coverTint: "from-white via-[#faf9ff] to-[#f1edfd]",
    badgeBg: "bg-[#f1edfd] text-[#4c32b8] border-[#d3c7f8]",
    iconBg: "bg-[#6546dc] text-white",
    accentBorder: "border-[#cdc0f6]",
    ribbonColor: "text-[#6546dc]",
  },
  "real-analysis": {
    icon: Sigma,
    symbol: "∑",
    spineBg: "from-[#007a88] via-[#0097a8] to-[#005863]",
    coverTint: "from-white via-[#f7fdfe] to-[#eaf8fa]",
    badgeBg: "bg-[#e6f7f9] text-[#006b78] border-[#b2e4ea]",
    iconBg: "bg-[#0097a8] text-white",
    accentBorder: "border-[#a6dde4]",
    ribbonColor: "text-[#0097a8]",
  },
  "abstract-algebra": {
    icon: Boxes,
    symbol: "∘",
    spineBg: "from-[#006bb3] via-[#0085dd] to-[#004f85]",
    coverTint: "from-white via-[#f8fbff] to-[#ebf4fd]",
    badgeBg: "bg-[#e8f4fd] text-[#005c9e] border-[#b6dcf8]",
    iconBg: "bg-[#0085dd] text-white",
    accentBorder: "border-[#abd4f4]",
    ribbonColor: "text-[#0085dd]",
  },
  "complex-analysis": {
    icon: Compass,
    symbol: "∮",
    spineBg: "from-[#b80431] via-[#db073d] to-[#8a0224]",
    coverTint: "from-white via-[#fffafa] to-[#fff1f1]",
    badgeBg: "bg-[#ffe9e8] text-[#9c0329] border-[#fdbcbc]",
    iconBg: "bg-[#db073d] text-white",
    accentBorder: "border-[#f3b6b5]",
    ribbonColor: "text-[#db073d]",
  },
  "numerical-analysis": {
    icon: Calculator,
    symbol: "≈",
    spineBg: "from-[#9a4a00] via-[#b95a00] to-[#753800]",
    coverTint: "from-white via-[#fffcf8] to-[#fdf3e7]",
    badgeBg: "bg-[#fdf3e7] text-[#8a4300] border-[#f2d0a9]",
    iconBg: "bg-[#b95a00] text-white",
    accentBorder: "border-[#ecc69b]",
    ribbonColor: "text-[#b95a00]",
  },
  topology: {
    icon: Orbit,
    symbol: "◯",
    spineBg: "from-[#007d4b] via-[#009b5e] to-[#005936]",
    coverTint: "from-white via-[#f7fdf9] to-[#e9f8f1]",
    badgeBg: "bg-[#e7f7f0] text-[#006e42] border-[#b3e6d1]",
    iconBg: "bg-[#009b5e] text-white",
    accentBorder: "border-[#a8e0c8]",
    ribbonColor: "text-[#009b5e]",
  },
  "differential-geometry": {
    icon: Shapes,
    symbol: "κ",
    spineBg: "from-[#5d3fd3] via-[#7052e6] to-[#442ba8]",
    coverTint: "from-white via-[#faf9ff] to-[#f1edfd]",
    badgeBg: "bg-[#f1edfd] text-[#4c32b8] border-[#d3c7f8]",
    iconBg: "bg-[#6546dc] text-white",
    accentBorder: "border-[#cdc0f6]",
    ribbonColor: "text-[#6546dc]",
  },
  pde: {
    icon: Waves,
    symbol: "∂",
    spineBg: "from-[#006bb3] via-[#0085dd] to-[#004f85]",
    coverTint: "from-white via-[#f8fbff] to-[#ebf4fd]",
    badgeBg: "bg-[#e8f4fd] text-[#005c9e] border-[#b6dcf8]",
    iconBg: "bg-[#0085dd] text-white",
    accentBorder: "border-[#abd4f4]",
    ribbonColor: "text-[#0085dd]",
  },
  "functional-analysis": {
    icon: Layers,
    symbol: "‖·‖",
    spineBg: "from-[#7e021f] via-[#9c0329] to-[#620116]",
    coverTint: "from-white via-[#fffafa] to-[#fff0f0]",
    badgeBg: "bg-[#ffe9e8] text-[#9c0329] border-[#fdbcbc]",
    iconBg: "bg-[#9c0329] text-white",
    accentBorder: "border-[#f3b6b5]",
    ribbonColor: "text-[#9c0329]",
  },
};

function groupSubjectsByLevel(subjects) {
  const groups = [];
  let bookIndex = 0;
  subjects.forEach((subject) => {
    bookIndex += 1;
    const item = { ...subject, bookNumber: bookIndex };
    const key = subject.levelKh || "__default__";
    const last = groups[groups.length - 1];
    if (last && last.key === key) {
      last.subjects.push(item);
    } else {
      groups.push({ key, levelKh: subject.levelKh || null, subjects: [item] });
    }
  });
  return groups;
}

const QUICK_DICT_CHIPS = [
  "ដេរីវេ",
  "អាំងតេក្រាល",
  "ម៉ាទ្រីស",
  "Continuité",
  "Eigenvalue",
  "Limite",
  "ចំណុចគ្រឹះ",
];

export default function SubjectHub({ subjects = [] }) {
  const { user, isLoggedIn, isAdmin, accessConfig, openLoginModal, signOut } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const isDark = theme === "dark";
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const mobileMenuRef = useRef(null);

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const onOutsideClick = (e) => {
      if (mobileMenuRef.current && !mobileMenuRef.current.contains(e.target)) {
        setMobileMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", onOutsideClick);
    document.addEventListener("touchstart", onOutsideClick);
    return () => {
      document.removeEventListener("mousedown", onOutsideClick);
      document.removeEventListener("touchstart", onOutsideClick);
    };
  }, [mobileMenuOpen]);
  const visibleSubjects = isAdmin
    ? subjects
    : subjects.filter(
        (s) => (accessConfig?.subjectAccess?.[s.id] || "free") !== "hidden"
      );
  const levelGroups = groupSubjectsByLevel(visibleSubjects);

  // Bento Hero stats & quick-launch data
  const { readySubjects, totalAvailableLessons, primarySubject, quickLessons } = useMemo(() => {
    const ready = visibleSubjects.filter((s) =>
      (s.lessons || []).some((l) => l.isAvailable !== false)
    );
    const availCount = visibleSubjects.reduce(
      (sum, s) => sum + (s.lessons || []).filter((l) => l.isAvailable !== false).length,
      0
    );
    const primary = ready[0] || visibleSubjects[0] || null;
    const lessons = (primary?.lessons || [])
      .filter((l) => l.isAvailable !== false)
      .slice(0, 3);
    return {
      readySubjects: ready,
      totalAvailableLessons: availCount,
      primarySubject: primary,
      quickLessons: lessons,
    };
  }, [visibleSubjects]);
  const [upcomingSubject, setUpcomingSubject] = useState(null);
  const [isTearing, setIsTearing] = useState(false);

  // Trilingual Math Dictionary quick-search & modal state
  const [quickDictQuery, setQuickDictQuery] = useState("");
  const [isDictOpen, setIsDictOpen] = useState(false);
  const [dictInitialQuery, setDictInitialQuery] = useState("");
  const [dictSelectedId, setDictSelectedId] = useState(null);

  const quickDictMatches = useMemo(() => {
    const q = quickDictQuery.trim();
    if (!q) return [];
    return searchDictionaryEntries(mathDictionaryData.entries, { query: q }).slice(
      0,
      5
    );
  }, [quickDictQuery]);

  const openDictionary = (queryStr = quickDictQuery, selectedId = null) => {
    setDictInitialQuery(queryStr || "");
    setDictSelectedId(selectedId);
    setIsDictOpen(true);
  };

  const handleClosePopup = () => {
    if (isTearing) return;
    setIsTearing(true);
    setTimeout(() => {
      setUpcomingSubject(null);
      setIsTearing(false);
    }, 240);
  };

  return (
    <div className="flex min-h-screen flex-col surface-canvas">
      {/* Top App Bar */}
      <header className="fixed top-2 sm:top-3 inset-x-2 sm:inset-x-5 lg:inset-x-6 z-40 rounded-2xl ios-glass transition-all">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-2 sm:gap-4 px-3 py-3 sm:px-6 sm:py-4 lg:px-8">
          <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
            <div className="flex h-9 w-9 sm:h-11 sm:w-11 shrink-0 items-center justify-center rounded-xl sm:rounded-2xl bg-[#db073d] text-white shadow-sm">
              <GraduationCap className="h-5 w-5 sm:h-6 sm:w-6" />
            </div>
            <div className="min-w-0">
              <h1 className="text-sm sm:text-lg font-bold text-[#160002] leading-snug truncate">
                គណិតវិទ្យាសាកលវិទ្យាល័យ
              </h1>
              <p className="text-[11px] sm:text-xs font-semibold text-[#7e021f] truncate">
                University Math Studio
              </p>
            </div>
          </div>

          {/* Desktop Action Buttons */}
          <div className="hidden sm:flex items-center gap-1.5 sm:gap-2 shrink-0">
            <Tooltip label="បើកបទានុក្រមគណិតវិទ្យា (ខ្មែរ • អង់គ្លេស • បារាំង)" position="bottom">
              <button
                type="button"
                onClick={() => openDictionary("", null)}
                className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-[#fdbcbc] bg-[#ffe9e8] text-[#9c0329] hover:bg-[#ffd3d2] active:scale-95 transition-all duration-150 cursor-pointer"
                aria-label="បើកបទានុក្រមគណិតវិទ្យា"
              >
                <BookA className="h-4 w-4 text-[#db073d]" />
              </button>
            </Tooltip>
            <ThemeToggle />
            {isAdmin && (
              <Tooltip label="ផ្ទាំងគ្រប់គ្រង Admin" position="bottom">
                <Link
                  href="/admin"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-[#fdbcbc] bg-[#ffe9e8] text-[#9c0329] hover:bg-[#ffd3d2] active:scale-95 transition-all duration-150"
                  aria-label="ផ្ទាំងគ្រប់គ្រង Admin"
                >
                  <ShieldCheck className="h-4 w-4" />
                </Link>
              </Tooltip>
            )}
            <AuthButton />
          </div>

          {/* Mobile Single Action Button (shows only Web App Name + 1 toggle button) */}
          <div ref={mobileMenuRef} className="relative flex sm:hidden items-center shrink-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              className={`inline-flex h-9 w-9 items-center justify-center rounded-xl border transition active:scale-95 cursor-pointer ${
                mobileMenuOpen
                  ? "border-[#db073d] bg-[#db073d] text-white"
                  : "border-[#ffd3d2] bg-[#fffafa] text-[#7e021f]"
              }`}
              aria-label="បើកម៉ឺនុយមុខងារ"
              aria-expanded={mobileMenuOpen}
            >
              {mobileMenuOpen ? (
                <X className="h-4 w-4" />
              ) : (
                <MoreVertical className="h-4 w-4" />
              )}
            </button>

            {mobileMenuOpen && (
              <div className="absolute right-0 top-11 w-60 rounded-2xl border border-[var(--md-sys-color-outline-variant)] bg-white/95 dark:bg-[#1a0e13]/95 backdrop-blur-xl p-2 shadow-2xl animate-modal-pop space-y-1">
                {isLoggedIn && user && (
                  <div className="flex items-center gap-2 rounded-xl bg-[#ffe9e8]/70 dark:bg-white/5 px-3 py-2 mb-1">
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#db073d] text-xs font-bold text-white">
                      {(user.name || "U").charAt(0).toUpperCase()}
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="text-xs font-bold text-[#160002] truncate">{user.name}</div>
                      <div className="text-[10px] font-bold uppercase text-[#009b5e]">{user.plan}</div>
                    </div>
                  </div>
                )}

                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    openDictionary("", null);
                  }}
                  className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-left text-xs font-bold text-[#160002] hover:bg-[#ffe9e8] transition cursor-pointer"
                >
                  <BookA className="h-4 w-4 text-[#db073d]" />
                  <span>បទានុក្រមគណិតវិទ្យា</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    toggleTheme();
                    setMobileMenuOpen(false);
                  }}
                  className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-left text-xs font-bold text-[#160002] hover:bg-[#ffe9e8] transition cursor-pointer"
                >
                  {isDark ? (
                    <Sun className="h-4 w-4 text-[#f59e0b]" />
                  ) : (
                    <Moon className="h-4 w-4 text-[#db073d]" />
                  )}
                  <span>{isDark ? "ប្តូរទៅផ្ទៃភ្លឺ" : "ប្តូរទៅផ្ទៃងងឹត"}</span>
                </button>

                {isAdmin && (
                  <Link
                    href="/admin"
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-xs font-bold text-[#9c0329] hover:bg-[#ffe9e8] transition"
                  >
                    <ShieldCheck className="h-4 w-4" />
                    <span>ផ្ទាំងគ្រប់គ្រង Admin</span>
                  </Link>
                )}

                <div className="border-t border-[var(--md-sys-color-outline-variant)] my-1" />

                {isLoggedIn ? (
                  <button
                    type="button"
                    onClick={() => {
                      setMobileMenuOpen(false);
                      signOut();
                    }}
                    className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-left text-xs font-bold text-[#db073d] hover:bg-[#ffe9e8] transition cursor-pointer"
                  >
                    <LogOut className="h-4 w-4" />
                    <span>ចាកចេញពីគណនី</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      setMobileMenuOpen(false);
                      openLoginModal();
                    }}
                    className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-left text-xs font-bold text-[#160002] hover:bg-[#ffe9e8] transition cursor-pointer"
                  >
                    <LogIn className="h-4 w-4 text-[#db073d]" />
                    <span>ចូលគណនី Google</span>
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Main Bookshelf Hub */}
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 pt-24 pb-8 sm:px-6 sm:pt-28 lg:px-8 lg:pb-10">
        {/* Bento Hero Grid: M3 + Bento Grid + Interaction Design */}
        <section
          aria-label="ផ្ទាំងបទានុក្រម និងការចូលសិក្សារហ័ស"
          className="mb-10 grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-5 animate-obj-up"
        >
          {/* Left Bento Tile (8 cols): Trilingual Math Dictionary Quick-Search */}
          <div className="surface-card-elevated lg:col-span-8 flex flex-col justify-between rounded-[24px] p-4 sm:p-6">
            <div>
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4">
                <div className="flex items-start sm:items-center gap-3 min-w-0">
                  <div className="flex h-11 w-11 sm:h-12 sm:w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#db073d] to-[#9c0329] text-white shadow-md shadow-[#db073d]/25">
                    <BookA className="h-5 w-5 sm:h-6 sm:w-6" />
                  </div>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="text-base sm:text-lg font-bold text-[#160002] dark:text-[#fbecee] leading-snug khmer-prose">
                        បទានុក្រមគណិតវិទ្យា
                      </h2>
                      <span className="inline-flex items-center gap-1 rounded-full border border-[#fdbcbc] dark:border-[#db073d]/40 bg-[#ffe9e8] dark:bg-[#db073d]/20 px-2.5 py-0.5 text-[11px] font-bold text-[#9c0329] dark:text-[#ff9eb3]">
                        <Languages className="h-3 w-3" />
                        ខ្មែរ • EN • FR
                      </span>
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => openDictionary(quickDictQuery, null)}
                  className="md-state-layer inline-flex shrink-0 items-center justify-center gap-2 rounded-2xl bg-[#db073d] px-4 py-2.5 text-xs sm:text-sm font-bold text-white shadow-sm shadow-[#db073d]/25 hover:bg-[#bb0533] active:scale-[0.98] transition cursor-pointer"
                >
                  <span>បើកបទានុក្រមពេញ</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>

              {/* Instant Trilingual Search Bar (M3 Outlined Field) */}
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  openDictionary(quickDictQuery, null);
                }}
                className="mt-4 relative"
              >
                <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 sm:h-5 sm:w-5 -translate-y-1/2 text-[#db073d]" />
                <input
                  type="text"
                  value={quickDictQuery}
                  onChange={(e) => setQuickDictQuery(e.target.value)}
                  placeholder="ស្វែងរកពាក្យគណិតវិទ្យា (ឧ. ដេរីវេ, integral, dérivée, ម៉ាទ្រីស, limite)..."
                  className="w-full rounded-2xl border border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface-container-low)] focus:bg-white dark:focus:bg-[#130a0d] py-3 pl-11 pr-24 sm:pr-28 text-xs sm:text-sm text-[#160002] dark:text-[#fbecee] placeholder:text-[#7e021f]/55 dark:placeholder:text-[#d8a7b1]/55 focus:border-[#db073d] focus:ring-2 focus:ring-[#db073d]/20 focus:outline-hidden transition"
                />
                <div className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center gap-1">
                  {quickDictQuery && (
                    <Tooltip label="លុបពាក្យស្វែងរក" position="top">
                      <button
                        type="button"
                        onClick={() => setQuickDictQuery("")}
                        aria-label="លុបពាក្យស្វែងរក"
                        className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-[#7e021f] hover:bg-[#ffe9e8] active:scale-95 transition cursor-pointer"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </Tooltip>
                  )}
                  <Tooltip label="ស្វែងរកក្នុងបទានុក្រម" position="top">
                    <button
                      type="submit"
                      aria-label="ស្វែងរកក្នុងបទានុក្រម"
                      className="md-state-layer inline-flex h-8 w-8 items-center justify-center rounded-xl bg-[#ffe9e8] dark:bg-[#db073d]/25 text-[#9c0329] dark:text-[#ff9eb3] hover:bg-[#ffd3d2] active:scale-95 transition cursor-pointer"
                    >
                      <ArrowRight className="h-4 w-4" />
                    </button>
                  </Tooltip>
                </div>
              </form>
            </div>

            {/* Instant Live Preview Dropdown Results OR Quick Suggestion Chips */}
            {quickDictQuery.trim() ? (
              <div className="mt-3 space-y-2">
                {quickDictMatches.length === 0 ? (
                  <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-dashed border-[#fdbcbc] dark:border-[#5b2c39] bg-white/80 dark:bg-[#1a0e13] px-4 py-3 text-xs sm:text-sm text-[#620116] dark:text-[#d8a7b1]">
                    <span>
                      រកមិនឃើញពាក្យ «{quickDictQuery}» ទេ — សាកល្បងពាក្យខ្លីជាងនេះជា ខ្មែរ / EN / FR។
                    </span>
                    <button
                      type="button"
                      onClick={() => openDictionary("", null)}
                      className="font-bold text-[#db073d] hover:underline cursor-pointer"
                    >
                      មើលបញ្ជី A–Z ទាំងអស់
                    </button>
                  </div>
                ) : (
                  <>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      {quickDictMatches.map((entry) => (
                        <button
                          key={entry.id}
                          type="button"
                          onClick={() => openDictionary(quickDictQuery, entry.id)}
                          className="md-state-layer surface-card-interactive group flex flex-col justify-between rounded-2xl p-3 text-left cursor-pointer"
                        >
                          <div>
                            <div className="text-xs sm:text-sm font-bold text-[#160002] dark:text-[#fbecee] group-hover:text-[#db073d] transition khmer-prose leading-snug">
                              <MathText text={entry.kh} />
                            </div>
                            <div className="mt-1.5 flex flex-wrap items-center gap-1.5 text-[11px] font-bold">
                              <span className="rounded-md bg-[#e8f4fd] dark:bg-[#0085dd]/20 px-1.5 py-0.5 text-[#005c9e] dark:text-[#9bd5ff]">
                                EN: {entry.en}
                              </span>
                              <span className="rounded-md bg-[#e6f7f9] dark:bg-[#0097a8]/20 px-1.5 py-0.5 text-[#006b78] dark:text-[#8be8f2]">
                                FR: {entry.fr}
                              </span>
                            </div>
                            <p className="mt-1.5 text-[11px] sm:text-xs text-[#47010d] dark:text-[#d8a7b1] line-clamp-2 khmer-prose">
                              <MathText text={entry.defKh} />
                            </p>
                          </div>
                        </button>
                      ))}
                    </div>
                    <div className="flex justify-end">
                      <button
                        type="button"
                        onClick={() => openDictionary(quickDictQuery, null)}
                        className="inline-flex items-center gap-1 text-xs font-bold text-[#db073d] hover:underline cursor-pointer"
                      >
                        <span>មើលលទ្ធផលទាំងអស់ក្នុងផ្ទាំងបទានុក្រម</span>
                        <ArrowRight className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </>
                )}
              </div>
            ) : (
              <div className="mt-3.5 flex flex-wrap items-center gap-1.5">
                <span className="text-[11px] font-bold text-[#7e021f] dark:text-[#d8a7b1] mr-1">
                  ពាក្យពេញនិយម៖
                </span>
                {QUICK_DICT_CHIPS.map((word) => (
                  <button
                    key={word}
                    type="button"
                    onClick={() => openDictionary(word, null)}
                    className="md-state-layer inline-flex h-7 items-center rounded-lg border border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface-container-low)] px-2.5 text-[11px] font-bold text-[#620116] dark:text-[#e6bfc5] hover:border-[#db073d]/40 hover:bg-[var(--md-sys-color-primary-container)] hover:text-[#9c0329] transition cursor-pointer"
                  >
                    {word}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Right Bento Stack (4 cols): Quick-Launch Subject + Studio Stats */}
          <div className="lg:col-span-4 flex flex-col gap-4">
            {/* Top-Right Bento Tile: Quick-Start Featured Subject */}
            {primarySubject && (
              <div className="surface-card-elevated flex-1 flex flex-col justify-between rounded-[24px] p-4 sm:p-5 bg-gradient-to-br from-white via-[#fffafa] to-[#ffe9e8]/55 dark:from-[#24161c] dark:via-[#1f1318] dark:to-[#2b151e]">
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--md-sys-color-primary-container)] px-2.5 py-0.5 text-[11px] font-bold text-[var(--md-sys-color-on-primary-container)]">
                      <Sparkles className="h-3 w-3 text-[#db073d]" />
                      ចូលសិក្សារហ័ស
                    </span>
                    <span className="text-[11px] font-bold text-[#7e021f] dark:text-[#d8a7b1]">
                      {primarySubject.levelKh}
                    </span>
                  </div>

                  <h3 className="mt-2.5 text-base sm:text-lg font-bold text-[#160002] dark:text-[#fbecee] leading-snug khmer-prose">
                    {primarySubject.nameKh}
                  </h3>
                  <p className="text-xs font-semibold text-[#7e021f] dark:text-[#d8a7b1]">
                    {primarySubject.nameEn}
                  </p>

                  {quickLessons.length > 0 && (
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {quickLessons.map((l) => (
                        <Link
                          key={l.id}
                          href={`/?lesson=${encodeURIComponent(l.id)}`}
                          prefetch={true}
                          className="md-state-layer inline-flex items-center rounded-lg border border-[var(--md-sys-color-outline-variant)] bg-white/85 dark:bg-white/5 px-2.5 py-1 text-[11px] font-bold text-[#47010d] dark:text-[#e6bfc5] hover:border-[#db073d]/40 hover:text-[#db073d] transition truncate max-w-full"
                        >
                          <span className="truncate">{l.titleKh}</span>
                        </Link>
                      ))}
                    </div>
                  )}
                </div>

                <div className="mt-4 pt-3 border-t border-[var(--md-sys-color-outline-variant)] flex items-center justify-between">
                  <span className="text-xs font-bold text-[#620116] dark:text-[#d8a7b1]">
                    {(primarySubject.lessons || []).filter((l) => l.isAvailable !== false).length} មេរៀនរួចរាល់
                  </span>
                  <Link
                    href={`/?subject=${encodeURIComponent(primarySubject.id)}`}
                    prefetch={true}
                    className="md-state-layer inline-flex items-center gap-1.5 rounded-xl bg-[#db073d] px-3.5 py-1.5 text-xs font-bold text-white shadow-xs hover:bg-[#bb0533] active:scale-95 transition"
                  >
                    <span>បើកសៀវភៅ</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            )}

            {/* Bottom-Right Mini Bento Row: 2 Compact Stat Tiles */}
            <div className="grid grid-cols-2 gap-3">
              <div className="surface-card rounded-2xl p-3.5 flex items-center gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--md-sys-color-secondary-container)] text-[var(--md-sys-color-on-secondary-container)]">
                  <BookOpen className="h-5 w-5" />
                </div>
                <div className="min-w-0">
                  <div className="text-base sm:text-lg font-extrabold text-[#160002] dark:text-[#fbecee] leading-tight">
                    {readySubjects.length}/{visibleSubjects.length}
                  </div>
                  <div className="text-[11px] font-bold text-[#620116] dark:text-[#d8a7b1] truncate">
                    សៀវភៅរួចរាល់
                  </div>
                </div>
              </div>

              <div className="surface-card rounded-2xl p-3.5 flex items-center gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--md-sys-color-primary-container)] text-[var(--md-sys-color-on-primary-container)]">
                  <TrendingUp className="h-5 w-5 text-[#db073d]" />
                </div>
                <div className="min-w-0">
                  <div className="text-base sm:text-lg font-extrabold text-[#160002] dark:text-[#fbecee] leading-tight">
                    {totalAvailableLessons}
                  </div>
                  <div className="text-[11px] font-bold text-[#620116] dark:text-[#d8a7b1] truncate">
                    មេរៀនសកម្ម
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <div className="mb-6 max-w-4xl animate-obj-up">
          <h2 className="text-xl sm:text-2xl font-bold text-[#160002] leading-snug khmer-prose">
            ធ្នើរសៀវភៅគណិតវិទ្យាតាមលំដាប់ចំណេះដឹង
          </h2>
          <p className="mt-1 text-xs sm:text-sm text-[#47010d] khmer-prose">
            រៀបចំពីឆ្នាំទី ១ ដល់ ឆ្នាំទី ៤ — ចុចលើក្របសៀវភៅដើម្បីបើកសិក្សា។
          </p>
        </div>

        {/* Bookshelf Levels */}
        <div className="space-y-10">
          {levelGroups.map((group, groupIdx) => (
            <section key={group.key} className="space-y-4">
              {group.levelKh && (
                <div className="flex items-center gap-3 border-b border-[#160002]/[0.08] dark:border-white/10 pb-2.5">
                  <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-[#db073d] text-xs font-bold text-white shadow-2xs">
                    {groupIdx + 1}
                  </span>
                  <h3 className="text-base sm:text-lg font-bold text-[#7e021f]">
                    {group.levelKh}
                  </h3>
                </div>
              )}

              {/* Book Covers Grid */}
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
                {group.subjects.map((subject, idx) => {
                  const theme = SUBJECT_THEMES[subject.id] || {
                    icon: BookOpen,
                    symbol: "π",
                    spineBg: "from-[#b80431] via-[#db073d] to-[#8a0224]",
                    coverTint: "from-white via-[#fffafa] to-[#fff1f1]",
                    badgeBg: "bg-[#ffe9e8] text-[#9c0329] border-[#fdbcbc]",
                    iconBg: "bg-[#db073d] text-white",
                    accentBorder: "border-[#f3b6b5]",
                    ribbonColor: "text-[#db073d]",
                  };
                  const Icon = theme.icon;
                  const lessons = subject.lessons || [];
                  const availableCount = lessons.filter((l) => l.isAvailable).length;
                  const hasContent = availableCount > 0;

                  const hasLessons = lessons.length > 0;
                  const isReadyBook = hasContent || hasLessons;
                  const cardInner = (
                    <>
                      {/* Layered Paper Page Edges */}
                      <div
                        aria-hidden="true"
                        className={`absolute inset-0 translate-x-2 translate-y-2 rounded-r-2xl rounded-l-md border transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                          isReadyBook
                            ? "border-[#160002]/[0.07] bg-[#ebe5e7] dark:border-white/[0.06] dark:bg-[#1a1014] group-hover:translate-x-2.5 group-hover:translate-y-2.5"
                            : "border-[#160002]/[0.05] bg-[#ebe8ea]/60 dark:border-white/[0.04] dark:bg-[#160d11]/60 opacity-70"
                        }`}
                      />
                      <div
                        aria-hidden="true"
                        className={`absolute inset-0 translate-x-1 translate-y-1 rounded-r-2xl rounded-l-md border transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                          isReadyBook
                            ? "border-[#160002]/[0.06] bg-[#f7f4f5] dark:border-white/[0.08] dark:bg-[#23141a] group-hover:translate-x-1.5 group-hover:translate-y-1.5"
                            : "border-[#160002]/[0.05] bg-[#f2eef0]/80 dark:border-white/[0.05] dark:bg-[#1a1014]/75 opacity-75"
                        }`}
                      />

                      {/* Hardcover Book Surface */}
                      <div
                        className={`relative flex min-h-[250px] sm:min-h-[315px] w-full overflow-hidden rounded-r-2xl rounded-l-md transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] group-active:scale-[0.98] ${
                          isReadyBook
                            ? "surface-card-interactive group-hover:-translate-y-1.5"
                            : "surface-card-muted opacity-85 hover:opacity-100 hover:-translate-y-1"
                        }`}
                      >
                        {/* Hardcover Left Spine */}
                        <div
                          className={`relative flex w-5 shrink-0 flex-col items-center justify-between bg-gradient-to-b py-4 shadow-inner ${
                            isReadyBook
                              ? theme.spineBg
                              : "from-[#94a3b8] via-[#64748b] to-[#475569]"
                          }`}
                        >
                          <span className="h-0.5 w-full bg-white/30" />
                          <span className="h-0.5 w-full bg-black/15" />
                        </div>

                        {/* Subtle Spine Crease */}
                        <div
                          aria-hidden="true"
                          className="w-1 shrink-0 bg-gradient-to-r from-black/10 to-transparent"
                        />

                        {/* Book Cover Front */}
                        <div className="relative flex flex-1 flex-col justify-between p-4 sm:p-5 text-left">
                          {hasContent && (
                            <div
                              className="absolute right-3 top-2.5 inline-flex items-center gap-1 rounded-full border border-[#fdbcbc] bg-[#ffe9e8] px-2.5 py-0.5 text-[11px] font-bold text-[#7e021f] shadow-2xs"
                              title="សៀវភៅនេះមានមេរៀនរួចរាល់ អាចចូលសិក្សាបានភ្លាមៗ"
                            >
                              <Bookmark
                                className={`h-3.5 w-3.5 fill-current ${theme.ribbonColor}`}
                              />
                              <span>អាចសិក្សាបាន</span>
                            </div>
                          )}

                          <span
                            aria-hidden="true"
                            className="pointer-events-none absolute right-3 bottom-14 select-none font-serif text-6xl font-bold text-[#160002]/[0.04] dark:text-white/[0.06] transition-transform duration-300 group-hover:scale-110 group-hover:rotate-6"
                          >
                            {theme.symbol}
                          </span>

                          <div>
                            <div
                              className={`text-xs font-bold uppercase tracking-wider ${
                                isReadyBook ? "text-[#47010d]" : "text-[#475569]"
                              }`}
                            >
                              សៀវភៅទី {subject.bookNumber}
                            </div>

                            <div className="mt-3 flex items-center gap-2.5">
                              <div
                                className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl shadow-xs transition-transform duration-250 group-hover:scale-105 ${
                                  isReadyBook
                                    ? theme.iconBg
                                    : "bg-[#64748b] text-white"
                                }`}
                              >
                                <Icon className="h-5 w-5" />
                              </div>
                              <span
                                className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-bold ${
                                  isReadyBook
                                    ? `${theme.badgeBg} dark:!bg-white/10 dark:!text-[#fbecee] dark:!border-white/20`
                                    : "border-[#cbd5e1] bg-[#f1f5f9] text-[#334155] dark:border-white/15 dark:bg-white/10 dark:text-[#cbd5e1]"
                                }`}
                              >
                                {!isReadyBook && <Clock className="h-3 w-3" />}
                                {lessons.length > 0
                                  ? `${availableCount > 0 ? `${availableCount}/` : ""}${lessons.length} មេរៀន`
                                  : "កំពុងរៀបចំ"}
                              </span>
                            </div>

                            {/* Book Title Plate */}
                            <div className="mt-3.5 border-t border-b border-[#160002]/10 dark:border-white/10 py-3">
                              <h4
                                className={`text-base font-bold leading-snug transition-colors ${
                                  isReadyBook
                                    ? "text-[#160002] group-hover:text-[#7e021f]"
                                    : "text-[#1e293b] dark:text-[#e2e8f0]"
                                }`}
                              >
                                {subject.nameKh}
                              </h4>
                              <div
                                className={`mt-1 text-xs font-semibold tracking-wide ${
                                  isReadyBook
                                    ? "text-[#7e021f]"
                                    : "text-[#475569] dark:text-[#cbd5e1]"
                                }`}
                              >
                                {subject.nameEn}
                              </div>
                            </div>

                            <p
                              className={`mt-2.5 text-xs sm:text-[13px] leading-relaxed khmer-prose line-clamp-3 ${
                                isReadyBook
                                  ? "text-[#3a010a]"
                                  : "text-[#334155] dark:text-[#cbd5e1]"
                              }`}
                            >
                              {subject.descriptionKh}
                            </p>
                          </div>

                          {/* Bottom Open Book Action — Clear Tappable Button */}
                          <div className="mt-4 flex items-center justify-between gap-2 pt-2">
                            <span
                              className={`text-xs font-bold ${
                                hasContent
                                  ? "text-[#005936]"
                                  : "text-[#475569]"
                              }`}
                            >
                              {hasContent ? "រួចរាល់សម្រាប់អាន" : "នឹងមកដល់ឆាប់ៗ"}
                            </span>
                            <span
                              className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs sm:text-[13px] font-bold transition-all duration-200 ${
                                isReadyBook
                                  ? "bg-[#db073d] text-white shadow-xs group-hover:bg-[#b50532]"
                                  : "border border-[#94a3b8] bg-white text-[#1e293b] group-hover:border-[#475569] group-hover:bg-[#f1f5f9]"
                              }`}
                            >
                              <span>{hasLessons ? "បើកសៀវភៅ" : "មើលព័ត៌មាន"}</span>
                              <ArrowRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5" />
                            </span>
                          </div>
                        </div>
                      </div>
                    </>
                  );

                  if (!hasLessons) {
                    return (
                      <button
                        key={subject.id}
                        type="button"
                        onClick={() => setUpcomingSubject({ ...subject, theme })}
                        style={{ animationDelay: `${Math.min(idx * 55, 220)}ms` }}
                        className="group relative block w-full animate-obj-up focus:outline-none cursor-pointer"
                      >
                        {cardInner}
                      </button>
                    );
                  }

                  return (
                    <Link
                      key={subject.id}
                      href={`/?subject=${encodeURIComponent(subject.id)}`}
                      prefetch={true}
                      style={{ animationDelay: `${Math.min(idx * 55, 220)}ms` }}
                      className="group relative block animate-obj-up focus:outline-none"
                    >
                      {cardInner}
                    </Link>
                  );
                })}
              </div>
            </section>
          ))}
        </div>
      </main>

      {/* Upcoming Subject Pop-up with Paper-Tear Close Animation */}
      {upcomingSubject && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            onClick={handleClosePopup}
            className={`fixed inset-0 bg-[#160002]/50 backdrop-blur-xs transition-opacity duration-300 ${
              isTearing ? "opacity-0" : "animate-fade-fast"
            }`}
          />

          {!isTearing ? (
            <div className="relative z-10 w-full max-w-md rounded-2xl border border-[#ffd3d2] bg-white p-6 shadow-2xl animate-modal-pop">
              <div className="absolute right-4 top-4">
                <Tooltip label="បិទផ្ទាំង" position="left">
                  <button
                    type="button"
                    onClick={handleClosePopup}
                    aria-label="បិទផ្ទាំង"
                    className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-[#620116] hover:bg-[#ffe9e8] hover:text-[#db073d] active:scale-95 transition-colors cursor-pointer"
                  >
                    <X className="h-5 w-5" />
                  </button>
                </Tooltip>
              </div>

              <div className="flex items-center gap-3">
                <div
                  className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl shadow-xs ${upcomingSubject.theme.iconBg}`}
                >
                  <Clock className="h-6 w-6" />
                </div>
                <div>
                  <span className="inline-flex rounded-full border border-[#fdbcbc] bg-[#ffe9e8] px-2.5 py-0.5 text-[11px] font-bold text-[#9c0329]">
                    កំពុងរៀបចំខ្លឹមសារ
                  </span>
                  <h3 className="mt-1 text-lg font-bold text-[#160002]">
                    {upcomingSubject.nameKh}
                  </h3>
                </div>
              </div>

              <div className="mt-3 text-xs font-bold text-[#7e021f]">
                {upcomingSubject.nameEn} • {upcomingSubject.levelKh}
              </div>

              <p className="mt-3 rounded-xl border border-[#ffe9e8] bg-[#fffafa] p-3.5 text-sm text-[#47010d] leading-relaxed khmer-prose">
                {upcomingSubject.descriptionKh}
              </p>

              <p className="mt-3 text-xs text-[#620116] leading-relaxed">
                សៀវភៅមុខវិជ្ជានេះមិនទាន់មានមេរៀនលម្អិតនៅឡើយទេ។ ក្រុមការងារកំពុងរៀបចំស្លាយបង្រៀន
                ក្រាបអន្តរកម្ម និងលំហាត់គំរូ ដើម្បីដាក់ជូនសិក្សាក្នុងពេលឆាប់ៗនេះ។
              </p>

              <div className="mt-5 flex justify-end">
                <button
                  type="button"
                  onClick={handleClosePopup}
                  className="inline-flex items-center gap-2 rounded-xl bg-[#db073d] px-4 py-2 text-xs sm:text-sm font-bold text-white shadow-xs transition-all duration-150 hover:bg-[#bb0533] active:scale-95"
                >
                  <span>បិទផ្ទាំងនេះ</span>
                </button>
              </div>
            </div>
          ) : (
            /* Paper-Tear Split Animation (Left & Right Halves Ripping Apart) */
            <div className="relative z-10 flex w-full max-w-md pointer-events-none select-none">
              <div
                className="w-1/2 overflow-hidden rounded-l-2xl border-y border-l border-[#ffd3d2] bg-white p-6 shadow-xl animate-paper-tear-left"
                style={{
                  clipPath:
                    "polygon(0 0, 100% 0, 94% 12%, 100% 24%, 92% 38%, 100% 52%, 93% 66%, 100% 80%, 94% 92%, 100% 100%, 0 100%)",
                }}
              >
                <div className="h-44 flex flex-col justify-between">
                  <div className="h-6 w-28 rounded bg-[#ffe9e8]" />
                  <div className="space-y-2">
                    <div className="h-4 w-full rounded bg-[#fff1f1]" />
                    <div className="h-4 w-5/6 rounded bg-[#fff1f1]" />
                    <div className="h-4 w-2/3 rounded bg-[#fff1f1]" />
                  </div>
                </div>
              </div>
              <div
                className="w-1/2 overflow-hidden rounded-r-2xl border-y border-r border-[#ffd3d2] bg-white p-6 shadow-xl animate-paper-tear-right"
                style={{
                  clipPath:
                    "polygon(0 0, 100% 0, 100% 100%, 0 100%, 6% 92%, 0 80%, 7% 66%, 0 52%, 8% 38%, 0 24%, 6% 12%)",
                }}
              >
                <div className="h-44 flex flex-col justify-between items-end">
                  <div className="h-6 w-20 rounded bg-[#ffe9e8]" />
                  <div className="h-9 w-24 rounded-xl bg-[#db073d]/20" />
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Floating Trilingual Math Dictionary Modal */}
      <MathDictionaryModal
        isOpen={isDictOpen}
        onClose={() => setIsDictOpen(false)}
        initialQuery={dictInitialQuery}
        initialSelectedId={dictSelectedId}
      />

      {/* Clean Footer */}
      <Footer maxWidthClass="max-w-7xl" />
    </div>
  );
}
