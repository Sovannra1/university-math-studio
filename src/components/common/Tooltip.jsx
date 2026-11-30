"use client";

import React from "react";

const POSITION_CLASSES = {
  top: "bottom-full left-1/2 -translate-x-1/2 mb-2 origin-bottom group-hover/tip:-translate-y-0.5 group-focus-within/tip:-translate-y-0.5",
  bottom:
    "top-full left-1/2 -translate-x-1/2 mt-2 origin-top group-hover/tip:translate-y-0.5 group-focus-within/tip:translate-y-0.5",
  left: "right-full top-1/2 -translate-y-1/2 mr-2 origin-right group-hover/tip:-translate-x-0.5 group-focus-within/tip:-translate-x-0.5",
  right:
    "left-full top-1/2 -translate-y-1/2 ml-2 origin-left group-hover/tip:translate-x-0.5 group-focus-within/tip:translate-x-0.5",
};

const ARROW_CLASSES = {
  top: "top-full left-1/2 -translate-x-1/2 -mt-1 border-t-[#160002] dark:border-t-[#2c171f] border-x-transparent border-b-transparent",
  bottom:
    "bottom-full left-1/2 -translate-x-1/2 -mb-1 border-b-[#160002] dark:border-b-[#2c171f] border-x-transparent border-t-transparent",
  left: "left-full top-1/2 -translate-y-1/2 -ml-1 border-l-[#160002] dark:border-l-[#2c171f] border-y-transparent border-r-transparent",
  right:
    "right-full top-1/2 -translate-y-1/2 -mr-1 border-r-[#160002] dark:border-r-[#2c171f] border-y-transparent border-l-transparent",
};

/**
 * Modern floating tooltip wrapper for icon buttons and interactive controls.
 * Displays on desktop hover and keyboard focus-within without interfering with touch taps.
 */
export default function Tooltip({
  label,
  position = "bottom",
  className = "",
  children,
}) {
  if (!label) return children;

  const posClass = POSITION_CLASSES[position] || POSITION_CLASSES.bottom;
  const arrowClass = ARROW_CLASSES[position] || ARROW_CLASSES.bottom;

  return (
    <span className={`group/tip relative inline-flex ${className}`}>
      {children}
      <span
        role="tooltip"
        className={`pointer-events-none absolute z-[120] hidden sm:inline-flex items-center whitespace-nowrap rounded-lg bg-[#160002] dark:bg-[#2c171f] dark:border dark:border-[#fdbcbc]/25 px-2.5 py-1 text-[11px] font-bold leading-snug text-white dark:text-[#fbecee] shadow-lg opacity-0 scale-95 transition-all duration-150 ease-out group-hover/tip:opacity-100 group-hover/tip:scale-100 group-focus-within/tip:opacity-100 group-focus-within/tip:scale-100 ${posClass}`}
      >
        {label}
        <span
          aria-hidden="true"
          className={`absolute h-0 w-0 border-4 ${arrowClass}`}
        />
      </span>
    </span>
  );
}
