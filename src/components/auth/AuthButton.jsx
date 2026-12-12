"use client";

import React from "react";
import { LogOut } from "lucide-react";
import { useAuth } from "@/components/auth/AuthContext";
import Tooltip from "@/components/common/Tooltip";

export default function AuthButton() {
  const { user, isLoggedIn, openLoginModal, signOut } = useAuth();

  if (isLoggedIn && user) {
    const initial = (user.name || "U").charAt(0).toUpperCase();
    return (
      <div className="flex items-center gap-1.5 shrink-0">
        <Tooltip label={`${user.name} (${user.plan || "Free"})`} position="bottom">
          <div className="flex h-9 items-center gap-1.5 rounded-full border border-[#fdbcbc] bg-[#ffe9e8]/80 pl-1.5 pr-2 py-1 shrink-0 whitespace-nowrap">
            {user.picture ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={user.picture}
                alt={user.name}
                className="h-6 w-6 shrink-0 rounded-full object-cover"
              />
            ) : (
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#db073d] text-[11px] font-bold text-white">
                {initial}
              </span>
            )}
            <span className="rounded-full bg-white px-1.5 py-0.5 text-[9px] font-bold uppercase text-[#009b5e] shrink-0">
              {user.plan}
            </span>
          </div>
        </Tooltip>

        <Tooltip label="ចាកចេញពីគណនី" position="bottom">
          <button
            type="button"
            onClick={signOut}
            aria-label="ចាកចេញពីគណនី"
            className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-[#ffd3d2] bg-white text-[#7e021f] transition-all duration-150 hover:border-[#fdbcbc] hover:bg-[#ffe9e8] hover:text-[#db073d] active:scale-95 cursor-pointer"
          >
            <LogOut className="h-4 w-4" />
          </button>
        </Tooltip>
      </div>
    );
  }

  return (
    <Tooltip label="ចូលគណនី Google" position="bottom">
      <button
        type="button"
        onClick={openLoginModal}
        aria-label="ចូលគណនី Google"
        className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-[#ffd3d2] bg-white text-[#160002] shadow-2xs transition-all duration-150 hover:border-[#fdbcbc] hover:bg-[#ffe9e8] active:scale-95 cursor-pointer"
      >
        <svg className="h-4 w-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
          <path
            fill="#4285F4"
            d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
          />
          <path
            fill="#34A853"
            d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
          />
          <path
            fill="#FBBC05"
            d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
          />
          <path
            fill="#EA4335"
            d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
          />
        </svg>
      </button>
    </Tooltip>
  );
}
