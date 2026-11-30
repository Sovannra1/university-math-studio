"use client";

import React from "react";
import Link from "next/link";
import { Menu, BookMarked, LayoutGrid, GraduationCap, ShieldCheck, Sigma } from "lucide-react";
import AuthButton from "@/components/auth/AuthButton";
import ThemeToggle from "@/components/theme/ThemeToggle";
import Tooltip from "@/components/common/Tooltip";
import { useAuth } from "@/components/auth/AuthContext";

export default function Header({
  subjectNameKh,
  subjectNameEn,
  lessonTitleKh,
  lessonTitleEn,
  onOpenMobileMenu,
  onOpenSymbols,
}) {
  const { isAdmin } = useAuth();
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
              <span className="truncate">
                {subjectNameKh} {subjectNameEn ? `(${subjectNameEn})` : ""}
              </span>
            </div>
            <h1 className="text-xs sm:text-lg font-bold text-[#160002] truncate khmer-prose">
              {lessonTitleKh || subjectNameKh || "សូមជ្រើសរើសមេរៀន"}
            </h1>
          </div>
        </div>

        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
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
      </div>
    </header>
  );
}
