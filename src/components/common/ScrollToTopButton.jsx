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
      className={`fixed bottom-6 right-6 z-40 transition-all duration-250 ease-[cubic-bezier(0.16,1,0.3,1)] ${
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
          className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-[#fdbcbc] bg-[#db073d] text-white shadow-lg transition-all duration-150 hover:-translate-y-0.5 hover:bg-[#bb0533] hover:shadow-xl active:scale-95 cursor-pointer"
        >
          <ArrowUp className="h-5 w-5" />
        </button>
      </Tooltip>
    </div>
  );
}
