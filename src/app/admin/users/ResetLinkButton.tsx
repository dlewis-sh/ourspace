"use client";

import React, { useState, useTransition } from "react";
import { Check, Copy, KeyRound } from "lucide-react";
import { generatePasswordResetLinkAction } from "@/app/actions/admin";

export function ResetLinkButton({
  userId,
  displayName,
}: {
  userId: string;
  displayName: string;
}) {
  const [resetPath, setResetPath] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [isPending, startTransition] = useTransition();

  function handleGenerate() {
    setError(null);
    startTransition(async () => {
      const res = await generatePasswordResetLinkAction(userId);
      if (res.ok && res.resetPath) {
        setResetPath(res.resetPath);
      } else {
        setError(res.error || "Could not generate reset link.");
      }
    });
  }

  async function handleCopy() {
    if (!resetPath) return;
    const full =
      typeof window !== "undefined" ? `${window.location.origin}${resetPath}` : resetPath;
    try {
      await navigator.clipboard.writeText(full);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore clipboard errors
    }
  }

  return (
    <div className="space-y-1">
      <div className="flex flex-wrap items-center gap-1.5">
        <button
          type="button"
          onClick={handleGenerate}
          disabled={isPending}
          className="os-btn !py-1 !px-2 !text-[11px]"
          title={`Create a 24-hour one-time password reset link for ${displayName}`}
        >
          <KeyRound className="w-3 h-3 text-[#ff6600]" />
          {isPending ? "Generating..." : "Reset Link"}
        </button>

        {resetPath && (
          <button
            type="button"
            onClick={handleCopy}
            className="os-btn os-btn-orange !py-1 !px-2 !text-[11px]"
          >
            {copied ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
            {copied ? "Copied!" : "Copy 24h Link"}
          </button>
        )}
      </div>

      {resetPath && (
        <div className="text-[10.5px] font-mono bg-[#fff8e7] border border-[#f0c080] px-1.5 py-0.5 text-[#333] break-all">
          {resetPath}
        </div>
      )}
      {error && <div className="text-[11px] text-[#cc0000]">{error}</div>}
    </div>
  );
}
