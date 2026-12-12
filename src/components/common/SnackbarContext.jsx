"use client";

import React, {
  createContext,
  useContext,
  useState,
  useCallback,
  useRef,
  useEffect,
} from "react";
import { CheckCircle2, Info, AlertCircle, X } from "lucide-react";

const SnackbarContext = createContext(null);

export function SnackbarProvider({ children }) {
  const [snackbar, setSnackbar] = useState(null);
  const timerRef = useRef(null);

  const dismissSnackbar = useCallback(() => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    setSnackbar(null);
  }, []);

  const showSnackbar = useCallback(
    ({ message, type = "info", duration = 3200, actionLabel, onAction }) => {
      if (!message) return;
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
      setSnackbar({
        id: Date.now(),
        message,
        type,
        actionLabel,
        onAction,
      });
      if (duration > 0) {
        timerRef.current = setTimeout(() => {
          setSnackbar(null);
          timerRef.current = null;
        }, duration);
      }
    },
    []
  );

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const Icon =
    snackbar?.type === "success"
      ? CheckCircle2
      : snackbar?.type === "error"
      ? AlertCircle
      : Info;

  const iconColor =
    snackbar?.type === "success"
      ? "text-[#4ade80] dark:text-[#007a49]"
      : snackbar?.type === "error"
      ? "text-[#ff6b8b] dark:text-[#db073d]"
      : "text-[#7de4f0] dark:text-[#007a88]";

  return (
    <SnackbarContext.Provider value={{ showSnackbar, dismissSnackbar }}>
      {children}

      {snackbar && (
        <div
          key={snackbar.id}
          role="status"
          aria-live="polite"
          className="fixed bottom-5 left-1/2 z-[110] w-[calc(100%-2rem)] max-w-md -translate-x-1/2 animate-md-snackbar"
        >
          <div className="flex items-center gap-3 rounded-2xl bg-[#251319] dark:bg-[#fbecee] px-4 py-3 text-xs sm:text-sm font-medium text-[#fbecee] dark:text-[#160002] shadow-xl ring-1 ring-white/10 dark:ring-[#160002]/10">
            <Icon className={`h-4.5 w-4.5 shrink-0 ${iconColor}`} />
            <span className="flex-1 khmer-prose leading-snug">
              {snackbar.message}
            </span>
            {snackbar.actionLabel && snackbar.onAction && (
              <button
                type="button"
                onClick={() => {
                  snackbar.onAction();
                  dismissSnackbar();
                }}
                className="md-state-layer shrink-0 rounded-lg px-2.5 py-1 text-xs font-bold text-[#ff8fa3] dark:text-[#db073d] cursor-pointer"
              >
                {snackbar.actionLabel}
              </button>
            )}
            <button
              type="button"
              onClick={dismissSnackbar}
              aria-label="បិទការជូនដំណឹង"
              className="md-state-layer inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-[#fbecee]/75 dark:text-[#160002]/70 hover:text-white dark:hover:text-[#160002] cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}
    </SnackbarContext.Provider>
  );
}

export function useSnackbar() {
  const ctx = useContext(SnackbarContext);
  if (!ctx) {
    return {
      showSnackbar: () => {},
      dismissSnackbar: () => {},
    };
  }
  return ctx;
}
