"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { AlertCircle, CheckCircle2, X } from "lucide-react";

interface SaveToastProps {
  success?: string | null;
  error?: string | null;
  isPending?: boolean;
  actionHref?: string;
  actionLabel?: string;
  triggerKey?: number | string;
}

export function SaveToast({
  success,
  error,
  isPending = false,
  actionHref,
  actionLabel,
  triggerKey,
}: SaveToastProps) {
  const [visible, setVisible] = useState(false);

  const message = error || success || "";
  const isError = Boolean(error);

  useEffect(() => {
    if (isPending || !message) {
      setVisible(false);
      return;
    }
    setVisible(true);
    const timer = setTimeout(() => setVisible(false), 5000);
    return () => clearTimeout(timer);
  }, [message, isPending, triggerKey]);

  if (!visible || !message) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-4 left-1/2 -translate-x-1/2 z-50 w-[calc(100vw-24px)] max-w-md shadow-xl"
    >
      <div
        className={`flex items-center justify-between gap-2.5 px-3.5 py-2.5 rounded-[3px] border-2 text-[12.5px] font-bold ${
          isError
            ? "bg-[#fff0f0] border-[#cc0000] text-[#990000]"
            : "bg-[#f0fff4] border-[#22a722] text-[#116611]"
        }`}
      >
        <div className="flex items-center gap-2 min-w-0">
          {isError ? (
            <AlertCircle className="w-4 h-4 shrink-0" />
          ) : (
            <CheckCircle2 className="w-4 h-4 shrink-0" />
          )}
          <span className="leading-snug">{message}</span>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {!isError && actionHref && actionLabel && (
            <Link
              href={actionHref}
              className="os-btn os-btn-primary !py-1 !px-2 !text-[11px] whitespace-nowrap"
            >
              {actionLabel}
            </Link>
          )}
          <button
            type="button"
            onClick={() => setVisible(false)}
            aria-label="Dismiss notification"
            className="bg-transparent border-0 p-0.5 text-current opacity-70 hover:opacity-100 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
