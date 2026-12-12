"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import {
  Menu,
  BookMarked,
  LayoutGrid,
  GraduationCap,
  ShieldCheck,
  Sigma,
  MoreVertical,
  Sun,
  Moon,
  LogOut,
  LogIn,
  X,
} from "lucide-react";
import AuthButton from "@/components/auth/AuthButton";
import ThemeToggle from "@/components/theme/ThemeToggle";
import Tooltip from "@/components/common/Tooltip";
import { useAuth } from "@/components/auth/AuthContext";
import { useTheme } from "@/components/theme/ThemeContext";

export default function Header({
  subjectNameKh,
  subjectNameEn,
  lessonTitleKh,
  lessonTitleEn,
  onOpenMobileMenu,
  onOpenSymbols,
}) {
  const { user, isLoggedIn, isAdmin, openLoginModal, signOut } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const isDark = theme === "dark";
  const [mobileActionsOpen, setMobileActionsOpen] = useState(false);
  const mobileMenuRef = useRef(null);

  useEffect(() => {
    if (!mobileActionsOpen) return;
    const onOutsideClick = (e) => {
      if (mobileMenuRef.current && !mobileMenuRef.current.contains(e.target)) {
        setMobileActionsOpen(false);
      }
    };
    document.addEventListener("mousedown", onOutsideClick);
    document.addEventListener("touchstart", onOutsideClick);
    return () => {
      document.removeEventListener("mousedown", onOutsideClick);
      document.removeEventListener("touchstart", onOutsideClick);
    };
  }, [mobileActionsOpen]);

  return (
    <header className="fixed top-2.5 sm:top-3.5 inset-x-2.5 sm:inset-x-5 lg:inset-x-6 z-40 rounded-2xl ios-glass transition-all">
      <div className="flex items-center justify-between gap-2 sm:gap-3 px-2.5 py-2 sm:px-5 sm:py-3">
        <div className="flex items-center gap-2 sm:gap-3 min-w-0 flex-1">
          {/* Fixed Brand Logo & Web App Name */}
          <Link
            href="/"
            prefetch={true}
            className="flex items-center gap-2.5 shrink-0 group"
          >
            <div className="flex h-8 w-8 sm:h-10 sm:w-10 items-center justify-center rounded-xl bg-[#db073d] text-white shadow-xs transition-transform duration-150 group-hover:scale-105">
              <GraduationCap className="h-4 w-4 sm:h-5 sm:w-5" />
            </div>
            <div className="hidden sm:block">
              <div className="text-xs sm:text-sm font-bold text-[#160002] leading-tight group-hover:text-[#db073d] transition-colors">
                គណិតវិទ្យាសាកលវិទ្យាល័យ
              </div>
              <div className="text-[10px] sm:text-[11px] font-semibold text-[#7e021f] leading-tight">
                University Math Studio
              </div>
            </div>
          </Link>

          <div className="hidden sm:block h-8 w-px shrink-0 bg-[#ffd3d2]" />

          {/* Lesson Title */}
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1 text-[10px] sm:text-xs font-bold text-[#db073d]">
              <BookMarked className="h-3 w-3 sm:h-3.5 sm:w-3.5 shrink-0" />
              <span className="truncate">{subjectNameKh}</span>
            </div>
            <h1 className="text-xs sm:text-lg font-bold text-[#160002] truncate khmer-prose">
              {lessonTitleKh || subjectNameKh || "សូមជ្រើសរើសមេរៀន"}
            </h1>
          </div>
        </div>

        {/* Desktop Action Buttons */}
        <div className="hidden sm:flex items-center gap-1.5 sm:gap-2 shrink-0">
          {onOpenSymbols && (
            <Tooltip label="និមិត្តសញ្ញាគណិតវិទ្យា" position="bottom">
              <button
                type="button"
                onClick={onOpenSymbols}
                className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-[#ffd3d2] bg-[#fffafa] text-[#7e021f] transition-all duration-150 hover:border-[#fdbcbc] hover:bg-[#ffe9e8] hover:text-[#db073d] active:scale-95 cursor-pointer"
                aria-label="បើកតារាងនិមិត្តសញ្ញាគណិតវិទ្យា"
              >
                <Sigma className="h-4 w-4 text-[#db073d]" />
              </button>
            </Tooltip>
          )}
          <ThemeToggle />
          {isAdmin && (
            <Tooltip label="ផ្ទាំងគ្រប់គ្រង Admin" position="bottom">
              <Link
                href="/admin"
                className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-[#fdbcbc] bg-[#ffe9e8] text-[#9c0329] transition-all duration-150 hover:bg-[#ffd3d2] active:scale-95"
                aria-label="ផ្ទាំងគ្រប់គ្រង Admin"
              >
                <ShieldCheck className="h-4 w-4" />
              </Link>
            </Tooltip>
          )}
          <AuthButton />
          <Tooltip label="ត្រឡប់ទៅធ្នើរសៀវភៅ" position="bottom">
            <Link
              href="/"
              prefetch={true}
              className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-[#ffd3d2] bg-[#fffafa] text-[#7e021f] transition-all duration-150 hover:border-[#fdbcbc] hover:bg-[#ffe9e8] hover:text-[#db073d] active:scale-95"
              aria-label="ត្រឡប់ទៅធ្នើរសៀវភៅ"
            >
              <LayoutGrid className="h-4 w-4 text-[#db073d]" />
            </Link>
          </Tooltip>
          <Tooltip label="បើកមាតិកាសៀវភៅ" position="bottom" className="lg:hidden">
            <button
              type="button"
              onClick={onOpenMobileMenu}
              className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-[#fdbcbc] bg-[#fffafa] text-[#160002] transition-all duration-150 hover:bg-[#ffe9e8] active:scale-95 cursor-pointer"
              aria-label="បើកមាតិកាសៀវភៅ"
            >
              <Menu className="h-4 w-4" />
            </button>
          </Tooltip>
        </div>

        {/* Mobile Compact Controls: TOC + Single Overflow Button */}
        <div ref={mobileMenuRef} className="relative flex sm:hidden items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={onOpenMobileMenu}
            className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-[#fdbcbc] bg-[#fffafa] text-[#160002] active:scale-95 transition cursor-pointer"
            aria-label="បើកមាតិកាសៀវភៅ"
          >
            <Menu className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={() => setMobileActionsOpen((v) => !v)}
            className={`inline-flex h-9 w-9 items-center justify-center rounded-xl border transition active:scale-95 cursor-pointer ${
              mobileActionsOpen
                ? "border-[#db073d] bg-[#db073d] text-white"
                : "border-[#ffd3d2] bg-[#fffafa] text-[#7e021f]"
            }`}
            aria-label="បើកម៉ឺនុយមុខងារ"
            aria-expanded={mobileActionsOpen}
          >
            {mobileActionsOpen ? (
              <X className="h-4 w-4" />
            ) : (
              <MoreVertical className="h-4 w-4" />
            )}
          </button>

          {mobileActionsOpen && (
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

              <Link
                href="/"
                prefetch={true}
                onClick={() => setMobileActionsOpen(false)}
                className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-xs font-bold text-[#160002] hover:bg-[#ffe9e8] transition"
              >
                <LayoutGrid className="h-4 w-4 text-[#db073d]" />
                <span>ធ្នើរសៀវភៅ</span>
              </Link>

              {onOpenSymbols && (
                <button
                  type="button"
                  onClick={() => {
                    setMobileActionsOpen(false);
                    onOpenSymbols();
                  }}
                  className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-left text-xs font-bold text-[#160002] hover:bg-[#ffe9e8] transition cursor-pointer"
                >
                  <Sigma className="h-4 w-4 text-[#db073d]" />
                  <span>និមិត្តសញ្ញាគណិតវិទ្យា</span>
                </button>
              )}

              <button
                type="button"
                onClick={() => {
                  toggleTheme();
                  setMobileActionsOpen(false);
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
                  onClick={() => setMobileActionsOpen(false)}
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
                    setMobileActionsOpen(false);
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
                    setMobileActionsOpen(false);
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
  );
}
