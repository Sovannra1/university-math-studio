"use client";

import React, { useState, useEffect, useMemo, useRef } from "react";
import { createPortal } from "react-dom";
import {
  X,
  Search,
  BookA,
  Copy,
  Check,
  Sparkles,
  RotateCcw,
  ChevronDown,
  Languages,
} from "lucide-react";
import MathText from "@/components/common/MathText";
import Tooltip from "@/components/common/Tooltip";
import { useSnackbar } from "@/components/common/SnackbarContext";
import mathDictionaryData from "@/data/mathDictionary.json";
import { searchDictionaryEntries } from "@/lib/mathDictionarySearch";

const ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");
const PAGE_SIZE = 36;

const CATEGORY_BADGE_STYLES = {
  calculus:
    "bg-[#ffe9e8] text-[#9c0329] border-[#fdbcbc] dark:bg-[#db073d]/20 dark:text-[#ff9eb3] dark:border-[#db073d]/40",
  analysis:
    "bg-[#e6f7f9] text-[#006b78] border-[#b2e4ea] dark:bg-[#0097a8]/20 dark:text-[#7de4f0] dark:border-[#0097a8]/40",
  algebra:
    "bg-[#e8f4fd] text-[#005c9e] border-[#b6dcf8] dark:bg-[#0085dd]/20 dark:text-[#86ccff] dark:border-[#0085dd]/40",
  geometry:
    "bg-[#fdf3e7] text-[#8a4300] border-[#f2d0a9] dark:bg-[#b95a00]/20 dark:text-[#ffbe7a] dark:border-[#b95a00]/40",
  logic:
    "bg-[#f1edfd] text-[#4c32b8] border-[#d3c7f8] dark:bg-[#7052e6]/20 dark:text-[#c0b0ff] dark:border-[#7052e6]/40",
  ode:
    "bg-[#fff2e6] text-[#9a4a00] border-[#f6cfa6] dark:bg-[#c76400]/20 dark:text-[#ffc48c] dark:border-[#c76400]/40",
  probability:
    "bg-[#e7f7f0] text-[#006e42] border-[#b3e6d1] dark:bg-[#009b5e]/20 dark:text-[#7de8bc] dark:border-[#009b5e]/40",
  topology:
    "bg-[#fdf0f6] text-[#8a144e] border-[#f3c2db] dark:bg-[#b8206c]/20 dark:text-[#ff9ecb] dark:border-[#b8206c]/40",
  numerical:
    "bg-[#eef2ff] text-[#3730a3] border-[#c7d2fe] dark:bg-[#4f46e5]/20 dark:text-[#a5b4fc] dark:border-[#4f46e5]/40",
  discrete:
    "bg-[#ecfdf5] text-[#065f46] border-[#a7f3d0] dark:bg-[#059669]/20 dark:text-[#6ee7b7] dark:border-[#059669]/40",
  mechanics:
    "bg-[#fefce8] text-[#854d0e] border-[#fde047] dark:bg-[#ca8a04]/20 dark:text-[#fde047] dark:border-[#ca8a04]/40",
};

const QUICK_SUGGESTIONS = [
  "ដេរីវេ",
  "អាំងតេក្រាល",
  "Eigenvalue",
  "Continuité",
  "ម៉ាទ្រីស",
  "Limite",
  "Série",
  "ចំណុចគ្រឹះ",
];

export default function MathDictionaryModal({
  isOpen,
  onClose,
  initialQuery = "",
  initialCategory = "all",
  initialSelectedId = null,
}) {
  const [mounted, setMounted] = useState(false);
  const [query, setQuery] = useState(initialQuery);
  const [activeCategory, setActiveCategory] = useState(initialCategory);
  const [activeLetter, setActiveLetter] = useState("ALL");
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const [copiedId, setCopiedId] = useState(null);
  const { showSnackbar } = useSnackbar();
  const [highlightedId, setHighlightedId] = useState(initialSelectedId);
  const [expandedEnIds, setExpandedEnIds] = useState({});
  const [showAllEnDefs, setShowAllEnDefs] = useState(false);
  const inputRef = useRef(null);
  const scrollContainerRef = useRef(null);
  const [isClosing, setIsClosing] = useState(false);

  const handleClose = React.useCallback(() => {
    if (isClosing) return;
    setIsClosing(true);
    setTimeout(() => {
      setIsClosing(false);
      onClose();
    }, 165);
  }, [isClosing, onClose]);

  const { meta, categories, entries } = mathDictionaryData;

  useEffect(() => {
    setMounted(true);
  }, []);

  // Sync initial query/category/selection whenever modal opens
  useEffect(() => {
    if (isOpen) {
      setIsClosing(false);
      setQuery(initialQuery || "");
      setActiveCategory(initialCategory || "all");
      setActiveLetter("ALL");
      setVisibleCount(PAGE_SIZE);
      setHighlightedId(initialSelectedId || null);
      // Focus search input smoothly
      const t = setTimeout(() => {
        inputRef.current?.focus();
      }, 60);
      return () => clearTimeout(t);
    }
  }, [isOpen, initialQuery, initialCategory, initialSelectedId]);

  // Body scroll lock & Escape close
  useEffect(() => {
    if (!isOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (e) => {
      if (e.key === "Escape") handleClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, handleClose]);

  const categoryMap = useMemo(() => {
    const map = {};
    for (const c of categories) map[c.id] = c;
    return map;
  }, [categories]);

  const categoryCounts = useMemo(() => {
    const counts = { all: entries.length };
    for (const e of entries) {
      counts[e.category] = (counts[e.category] || 0) + 1;
    }
    return counts;
  }, [entries]);

  const availableLetters = useMemo(() => {
    const set = new Set();
    for (const e of entries) {
      if (activeCategory === "all" || e.category === activeCategory) {
        set.add(e.letter);
      }
    }
    return set;
  }, [entries, activeCategory]);

  const filteredEntries = useMemo(() => {
    const list = searchDictionaryEntries(entries, {
      query,
      category: activeCategory,
      letter: activeLetter,
    });
    if (highlightedId) {
      const idx = list.findIndex((item) => item.id === highlightedId);
      if (idx > 0) {
        const picked = list[idx];
        return [picked, ...list.slice(0, idx), ...list.slice(idx + 1)];
      }
    }
    return list;
  }, [entries, query, activeCategory, activeLetter, highlightedId]);

  // Reset visible slice and scroll top when filters change
  useEffect(() => {
    setVisibleCount(PAGE_SIZE);
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollTop = 0;
    }
  }, [query, activeCategory, activeLetter]);

  const visibleEntries = useMemo(
    () => filteredEntries.slice(0, visibleCount),
    [filteredEntries, visibleCount]
  );

  const handleCopyTerm = async (entry) => {
    const text = `${entry.kh} | EN: ${entry.en} | FR: ${entry.fr}`;
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(entry.id);
      showSnackbar({
        message: `បានចម្លងពាក្យ «${entry.kh}»`,
        type: "success",
      });
      setTimeout(() => {
        setCopiedId((prev) => (prev === entry.id ? null : prev));
      }, 1600);
    } catch {
      showSnackbar({
        message: "មិនអាចចម្លងអត្ថបទបានទេ",
        type: "error",
      });
    }
  };

  const handleResetFilters = () => {
    setQuery("");
    setActiveCategory("all");
    setActiveLetter("ALL");
    setHighlightedId(null);
    inputRef.current?.focus();
  };

  if (!isOpen || !mounted) return null;

  return createPortal(
    <div
      className={`fixed inset-0 z-[9999] flex items-center justify-center bg-[#12080b]/75 p-2 sm:p-4 md:p-6 ${
        isClosing ? "animate-fade-out-fast pointer-events-none" : "animate-fade-fast"
      }`}
      onClick={handleClose}
      role="dialog"
      aria-modal="true"
      aria-label="បទានុក្រមគណិតវិទ្យាត្រីភាសា (ខ្មែរ អង់គ្លេស បារាំង)"
    >
      <div
        className={`surface-canvas relative flex h-[92vh] sm:h-[90vh] w-full max-w-5xl flex-col overflow-hidden rounded-[28px] border border-[var(--md-sys-color-outline-variant)] shadow-[0_32px_90px_-15px_rgba(22,0,2,0.55)] ${
          isClosing ? "animate-modal-exit" : "animate-modal-pop"
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Floating Studio Top Bar */}
        <div className="relative flex items-center justify-between gap-3 border-b border-[#160002]/[0.07] dark:border-white/10 bg-white dark:bg-[#1c1015] px-4 py-3.5 sm:px-6 sm:py-4">
          <div className="flex items-center gap-3 min-w-0">
            <div className="flex h-10 w-10 sm:h-11 sm:w-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#db073d] to-[#9c0329] text-white shadow-md shadow-[#db073d]/25">
              <BookA className="h-5 w-5 sm:h-6 sm:w-6" />
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-base sm:text-lg font-bold text-[#160002] dark:text-[#fbecee] truncate khmer-prose leading-snug">
                  {meta.titleKh}
                </h2>
                <span className="inline-flex items-center gap-1 rounded-full border border-[#fdbcbc] dark:border-[#db073d]/40 bg-[#ffe9e8] dark:bg-[#db073d]/20 px-2.5 py-0.5 text-[10px] sm:text-[11px] font-bold text-[#9c0329] dark:text-[#ff9eb3]">
                  <Languages className="h-3 w-3" />
                  ខ្មែរ • EN • FR
                </span>
              </div>
              <p className="text-xs text-[#47010d] dark:text-[#d8a7b1] truncate">
                {entries.length} ពាក្យបច្ចេកទេសគណិតវិទ្យាកម្រិតឧត្តមសិក្សា (A–Z) • ស្វែងរកបានទាំង ៣ ភាសា
              </p>
            </div>
          </div>

          <Tooltip label="បិទបទានុក្រម (Esc)" position="left">
            <button
              type="button"
              onClick={handleClose}
              aria-label="បិទបទានុក្រម"
              className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#ffd3d2] dark:border-[#4b2731] bg-white dark:bg-[#241319] text-[#47010d] dark:text-[#fbecee] hover:bg-[#ffe9e8] hover:text-[#db073d] active:scale-95 transition cursor-pointer"
            >
              <X className="h-4 w-4 sm:h-5 sm:w-5" />
            </button>
          </Tooltip>
        </div>

        {/* Sticky Search + Category Chips + A–Z Jump Bar */}
        <div className="space-y-2.5 border-b border-[#160002]/[0.07] dark:border-white/10 bg-white/95 dark:bg-[#1a0e13] px-4 py-3 sm:px-6">
          {/* Search Input Row */}
          <div className="flex flex-col sm:flex-row sm:items-center gap-2">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#db073d]" />
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setHighlightedId(null);
                }}
                placeholder="វាយពាក្យស្វែងរកជា ខ្មែរ / English / Français (ឧ. ដេរីវេ, derivative, dérivée, matrice)..."
                className="w-full rounded-2xl border border-[#160002]/[0.1] dark:border-white/12 bg-[#f7f3f4]/75 focus:bg-white dark:bg-[#12090c] py-2.5 pl-10 pr-10 text-xs sm:text-sm text-[#160002] dark:text-[#fbecee] placeholder:text-[#7e021f]/55 dark:placeholder:text-[#d8a7b1]/55 focus:border-[#db073d] focus:ring-2 focus:ring-[#db073d]/20 focus:outline-hidden transition"
              />
              {query && (
                <div className="absolute right-2.5 top-1/2 -translate-y-1/2">
                  <Tooltip label="លុបពាក្យស្វែងរក" position="top">
                    <button
                      type="button"
                      onClick={() => {
                        setQuery("");
                        setHighlightedId(null);
                        inputRef.current?.focus();
                      }}
                      aria-label="លុបពាក្យស្វែងរក"
                      className="rounded-lg p-1 text-[#7e021f] hover:bg-[#ffe9e8] transition cursor-pointer"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </Tooltip>
                </div>
              )}
            </div>

            <div className="flex flex-wrap items-center justify-between sm:justify-end gap-2 shrink-0">
              <button
                type="button"
                onClick={() => {
                  setShowAllEnDefs((v) => !v);
                  setExpandedEnIds({});
                }}
                className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-bold transition cursor-pointer ${
                  showAllEnDefs
                    ? "border-[#005c9e] bg-[#005c9e] text-white"
                    : "border-[#b6dcf8] dark:border-[#0085dd]/40 bg-[#f4faff] dark:bg-[#0085dd]/15 text-[#004c82] dark:text-[#9bd5ff] hover:bg-[#e8f4fd]"
                }`}
                title="បើក ឬលាក់ការពន្យល់ជាភាសាអង់គ្លេសលើគ្រប់កាត"
              >
                <Languages className="h-3.5 w-3.5" />
                <span>{showAllEnDefs ? "លាក់ពន្យល់ EN" : "ពន្យល់ EN"}</span>
              </button>
              <span className="inline-flex items-center gap-1.5 rounded-xl border border-[#ffd3d2] dark:border-[#4b2731] bg-[#fff5f5] dark:bg-[#241319] px-3 py-1.5 text-xs font-bold text-[#7e021f] dark:text-[#ff9eb3]">
                <Sparkles className="h-3.5 w-3.5 text-[#db073d]" />
                បង្ហាញ {filteredEntries.length} / {entries.length}
              </span>
              {(query || activeCategory !== "all" || activeLetter !== "ALL") && (
                <button
                  type="button"
                  onClick={handleResetFilters}
                  className="inline-flex items-center gap-1 rounded-xl border border-[#fdbcbc] dark:border-[#5b2c39] bg-white dark:bg-[#241319] px-2.5 py-1.5 text-xs font-bold text-[#7e021f] dark:text-[#ffb3c1] hover:bg-[#ffe9e8] transition cursor-pointer"
                  title="កំណត់ឡើងវិញ"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">សម្អាត</span>
                </button>
              )}
            </div>
          </div>

          {/* Category Filter Chips (M3 Filter Chips) */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5 no-scrollbar">
            {categories.map((cat) => {
              const isActive = activeCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => {
                    setActiveCategory(cat.id);
                    setActiveLetter("ALL");
                    setHighlightedId(null);
                  }}
                  className={`md-state-layer shrink-0 inline-flex h-8 items-center gap-1.5 rounded-lg px-3 text-xs font-bold transition cursor-pointer ${
                    isActive
                      ? "bg-[var(--md-sys-color-primary-container)] text-[var(--md-sys-color-on-primary-container)] border border-[#db073d]/25 shadow-2xs"
                      : "border border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface-container-low)] text-[var(--md-sys-color-on-surface)] hover:bg-[var(--md-sys-color-surface-container-high)]"
                  }`}
                >
                  {isActive && <Check className="h-3.5 w-3.5 text-[#db073d]" />}
                  <span>{cat.labelKh}</span>
                  <span
                    className={`rounded-full px-1.5 py-0.2 text-[10px] ${
                      isActive
                        ? "bg-[#db073d] text-white"
                        : "bg-[#ffe9e8] dark:bg-white/10 text-[#9c0329] dark:text-[#ff9eb3]"
                    }`}
                  >
                    {categoryCounts[cat.id] || 0}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Compact A–Z Quick Jump Ribbon */}
          <div className="flex items-center gap-1 overflow-x-auto pb-0.5 no-scrollbar">
            <button
              type="button"
              onClick={() => setActiveLetter("ALL")}
              className={`shrink-0 rounded-lg px-2 py-0.5 text-[11px] font-bold transition cursor-pointer ${
                activeLetter === "ALL"
                  ? "bg-[#7e021f] text-white"
                  : "border border-[#ffd3d2] dark:border-[#4b2731] bg-white dark:bg-[#221217] text-[#620116] dark:text-[#e6bfc5] hover:bg-[#ffe9e8]"
              }`}
            >
              A–Z
            </button>
            {ALPHABET.map((ltr) => {
              const hasEntries = availableLetters.has(ltr);
              const isSelected = activeLetter === ltr;
              return (
                <button
                  key={ltr}
                  type="button"
                  disabled={!hasEntries}
                  onClick={() => setActiveLetter(isSelected ? "ALL" : ltr)}
                  className={`h-6 w-6 shrink-0 rounded-lg text-[11px] font-bold transition ${
                    isSelected
                      ? "bg-[#db073d] text-white shadow-2xs cursor-pointer"
                      : hasEntries
                      ? "text-[#47010d] dark:text-[#e6bfc5] hover:bg-[#ffe9e8] dark:hover:bg-[#db073d]/25 cursor-pointer"
                      : "text-[#47010d]/25 dark:text-white/20 cursor-not-allowed"
                  }`}
                >
                  {ltr}
                </button>
              );
            })}
          </div>
        </div>

        {/* Scrollable Dictionary Entries Grid */}
        <div
          ref={scrollContainerRef}
          className="flex-1 overflow-y-auto px-4 py-4 sm:px-6 sm:py-5"
        >
          {filteredEntries.length === 0 ? (
            <div className="mx-auto max-w-lg rounded-2xl border border-dashed border-[#fdbcbc] dark:border-[#5b2c39] bg-white dark:bg-[#1f1116] p-8 text-center">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#ffe9e8] dark:bg-[#db073d]/20 text-[#db073d]">
                <Search className="h-6 w-6" />
              </div>
              <h3 className="mt-3 text-base font-bold text-[#160002] dark:text-[#fbecee]">
                រកមិនឃើញពាក្យ «{query}» ទេ
              </h3>
              <p className="mt-1.5 text-xs sm:text-sm text-[#620116] dark:text-[#d8a7b1] khmer-prose">
                សាកល្បងវាយពាក្យខ្លីៗជាភាសាខ្មែរ អង់គ្លេស ឬបារាំង (ដោយមិនចាំបាច់ដាក់សញ្ញាសំឡេងបារាំងក៏បាន ដូចជា «derivee» ឬ «integrale»)។
              </p>
              <div className="mt-4 flex flex-wrap items-center justify-center gap-1.5">
                {QUICK_SUGGESTIONS.map((word) => (
                  <button
                    key={word}
                    type="button"
                    onClick={() => {
                      setQuery(word);
                      setActiveCategory("all");
                      setActiveLetter("ALL");
                    }}
                    className="rounded-full border border-[#fdbcbc] dark:border-[#5b2c39] bg-[#fff5f5] dark:bg-[#2a151c] px-3 py-1 text-xs font-bold text-[#9c0329] dark:text-[#ff9eb3] hover:bg-[#ffe9e8] transition cursor-pointer"
                  >
                    {word}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                {visibleEntries.map((entry) => {
                  const catInfo = categoryMap[entry.category];
                  const catBadgeClass =
                    CATEGORY_BADGE_STYLES[entry.category] ||
                    CATEGORY_BADGE_STYLES.calculus;
                  const isHighlighted = highlightedId === entry.id;
                  const isCopied = copiedId === entry.id;

                  return (
                    <article
                      key={entry.id}
                      className={`group flex flex-col justify-between rounded-2xl p-4 ${
                        isHighlighted
                          ? "surface-card-elevated ring-2 ring-[#db073d]/35"
                          : "surface-card-interactive"
                      }`}
                    >
                      <div>
                        {/* Card Top Meta Row */}
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-1.5 min-w-0">
                            <span className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-[#ffe9e8] dark:bg-[#db073d]/20 text-[11px] font-bold text-[#9c0329] dark:text-[#ff9eb3]">
                              {entry.letter}
                            </span>
                            {catInfo && (
                              <span
                                className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[10px] font-bold truncate ${catBadgeClass}`}
                              >
                                {catInfo.labelKh}
                              </span>
                            )}
                          </div>

                          <button
                            type="button"
                            onClick={() => handleCopyTerm(entry)}
                            className={`inline-flex shrink-0 items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-bold transition cursor-pointer ${
                              isCopied
                                ? "border-[#009b5e] bg-[#e7f7f0] text-[#005936] dark:bg-[#009b5e]/20 dark:text-[#7de8bc]"
                                : "border-[#fdbcbc] dark:border-[#5b2c39] bg-[#fff5f5] dark:bg-white/10 text-[#7e021f] dark:text-[#ffb3c1] hover:bg-[#ffe9e8]"
                            }`}
                            title="ចម្លងពាក្យទាំង ៣ ភាសា"
                          >
                            {isCopied ? (
                              <>
                                <Check className="h-3.5 w-3.5" />
                                <span>បានចម្លង</span>
                              </>
                            ) : (
                              <>
                                <Copy className="h-3.5 w-3.5" />
                                <span>ចម្លង</span>
                              </>
                            )}
                          </button>
                        </div>

                        {/* Khmer Main Headword */}
                        <div className="mt-2.5 flex items-start gap-2">
                          <span className="mt-0.5 inline-flex shrink-0 items-center rounded-md bg-[#db073d] px-1.5 py-0.5 text-[10px] font-bold tracking-wider text-white">
                            KH
                          </span>
                          <h3 className="text-sm sm:text-base font-bold text-[#160002] dark:text-[#fbecee] leading-snug khmer-prose">
                            <MathText text={entry.kh} />
                          </h3>
                        </div>

                        {/* English & French Bilingual Badges (Larger & High Contrast) */}
                        <div className="mt-2.5 grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                          <div className="flex items-start gap-1.5 rounded-xl border border-[#0085dd]/15 dark:border-[#0085dd]/25 bg-[#f4faff] dark:bg-[#0085dd]/12 px-2.5 py-1.5">
                            <span className="mt-0.5 inline-flex shrink-0 items-center rounded bg-[#005c9e] px-1.5 py-0.5 text-[10px] font-bold tracking-wider text-white">
                              EN
                            </span>
                            <span className="text-[13px] font-bold text-[#003d6b] dark:text-[#a8dcff] leading-snug">
                              {entry.en}
                            </span>
                          </div>

                          <div className="flex items-start gap-1.5 rounded-xl border border-[#0097a8]/15 dark:border-[#0097a8]/25 bg-[#f2fbfc] dark:bg-[#0097a8]/12 px-2.5 py-1.5">
                            <span className="mt-0.5 inline-flex shrink-0 items-center rounded bg-[#006b78] px-1.5 py-0.5 text-[10px] font-bold tracking-wider text-white">
                              FR
                            </span>
                            <span className="text-[13px] font-bold text-[#004d57] dark:text-[#96ecf5] leading-snug">
                              {entry.fr}
                            </span>
                          </div>
                        </div>

                        {/* KaTeX Formula Box */}
                        {entry.formula && (
                          <div className="mt-2.5 overflow-x-auto rounded-xl border border-[#160002]/[0.05] dark:border-white/[0.07] bg-[#f7f3f4]/85 dark:bg-[#140b0f] px-3 py-2 text-xs sm:text-sm text-[#160002] dark:text-[#fbecee]">
                            <MathText text={entry.formula} />
                          </div>
                        )}

                        {/* Khmer Definition */}
                        <p className="mt-2.5 text-[13px] sm:text-sm text-[#160002] dark:text-[#f2dce0] leading-relaxed khmer-prose">
                          <MathText text={entry.defKh} />
                        </p>
                      </div>

                      {/* Collapsible English Definition (Hidden by Default for Cleaner Cards) */}
                      {entry.defEn && (() => {
                        const isEnShown = showAllEnDefs || !!expandedEnIds[entry.id];
                        return (
                          <div className="mt-2.5 border-t border-[#160002]/[0.06] dark:border-white/[0.08] pt-2">
                            <button
                              type="button"
                              onClick={() =>
                                setExpandedEnIds((prev) => ({
                                  ...prev,
                                  [entry.id]: !prev[entry.id],
                                }))
                              }
                              aria-expanded={isEnShown}
                              className="inline-flex items-center gap-1 text-xs font-bold text-[#004c82] dark:text-[#9bd5ff] hover:underline cursor-pointer"
                            >
                              <span>{isEnShown ? "លាក់ការពន្យល់ EN" : "មើលការពន្យល់ EN"}</span>
                              <ChevronDown
                                className={`h-3.5 w-3.5 transition-transform duration-150 ${
                                  isEnShown ? "rotate-180" : ""
                                }`}
                              />
                            </button>
                            {isEnShown && (
                              <p className="mt-1.5 rounded-xl bg-[#f8fafc] dark:bg-white/5 px-3 py-2 text-xs sm:text-[13px] font-medium text-[#1e293b] dark:text-[#e2d2d6] leading-relaxed animate-fade-fast">
                                <MathText text={entry.defEn} />
                              </p>
                            )}
                          </div>
                        );
                      })()}
                    </article>
                  );
                })}
              </div>

              {/* Load More Button */}
              {visibleCount < filteredEntries.length && (
                <div className="mt-5 flex justify-center">
                  <button
                    type="button"
                    onClick={() => setVisibleCount((c) => c + PAGE_SIZE)}
                    className="inline-flex items-center gap-2 rounded-2xl border border-[#fdbcbc] dark:border-[#5b2c39] bg-white dark:bg-[#241319] px-5 py-2.5 text-xs sm:text-sm font-bold text-[#9c0329] dark:text-[#ff9eb3] shadow-xs hover:bg-[#ffe9e8] transition cursor-pointer"
                  >
                    <ChevronDown className="h-4 w-4" />
                    <span>
                      បង្ហាញបន្ថែម ({filteredEntries.length - visibleCount} ពាក្យទៀត)
                    </span>
                  </button>
                </div>
              )}
            </>
          )}
        </div>

        {/* Subtle Footer Source Note */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#ffd3d2] dark:border-[#3e1f28] bg-white/95 dark:bg-[#1a0e13] px-4 py-2.5 sm:px-6 text-[11px] text-[#620116]/85 dark:text-[#cfa6ae]">
          <span className="truncate">{meta.sourceNoteKh}</span>
          <span className="shrink-0 font-semibold text-[#9c0329] dark:text-[#ff9eb3]">
            ចុច Esc ដើម្បីបិទ
          </span>
        </div>
      </div>
    </div>,
    document.body
  );
}
