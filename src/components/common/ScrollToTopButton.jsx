"use client";

import React, { useState, useEffect } from "react";
import { ArrowUp } from "lucide-react";
import Tooltip from "@/components/common/Tooltip";

export default function ScrollToTopButton() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setVisible(window.scrollY > 360);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <div
      className={`fixed bottom-20 right-4 md:bottom-6 md:right-6 z-40 transition-all duration-250 ease-[cubic-bezier(0.16,1,0.3,1)] ${
        visible
          ? "pointer-events-auto translate-y-0 opacity-100 scale-100"
          : "pointer-events-none translate-y-4 opacity-0 scale-90"
      }`}
    >
      <Tooltip label="ឡើងទៅខាងលើវិញ" position="left">
        <button
          type="button"
          onClick={scrollToTop}
          aria-label="ឡើងទៅខាងលើវិញ"
          className="md-state-layer inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-[var(--md-sys-color-primary-container)] text-[var(--md-sys-color-on-primary-container)] border border-[#fdbcbc]/70 dark:border-[#ff8fa3]/25 shadow-[0_6px_20px_-4px_rgba(219,7,61,0.28)] transition-all duration-150 hover:-translate-y-0.5 hover:shadow-[0_10px_24px_-4px_rgba(219,7,61,0.36)] active:scale-95 cursor-pointer"
        >
          <ArrowUp className="h-5 w-5" />
        </button>
      </Tooltip>
    </div>
  );
}
