"use client";

import React from "react";
import { Sun, Moon } from "lucide-react";
import { useTheme } from "@/components/theme/ThemeContext";
import Tooltip from "@/components/common/Tooltip";

export default function ThemeToggle() {
  const { theme, toggleTheme } = useTheme();
  const isDark = theme === "dark";
  const label = isDark
    ? "ប្តូរទៅផ្ទៃភ្លឺ (Light Mode)"
    : "ប្តូរទៅផ្ទៃងងឹត (Dark Mode)";

  return (
    <Tooltip label={label} position="bottom">
      <button
        type="button"
        onClick={toggleTheme}
        className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-[#ffd3d2] bg-[#fffafa] text-[#7e021f] transition-all duration-150 hover:border-[#fdbcbc] hover:bg-[#ffe9e8] active:scale-95 cursor-pointer"
        aria-label={label}
      >
        {isDark ? (
          <Sun className="h-4 w-4 text-[#f59e0b]" />
        ) : (
          <Moon className="h-4 w-4 text-[#db073d]" />
        )}
      </button>
    </Tooltip>
  );
}
