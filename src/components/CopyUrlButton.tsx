"use client";

import React, { useState } from "react";
import { Check, Copy } from "lucide-react";

export function CopyUrlButton({
  value,
  label = "Copy",
  relativePath,
}: {
  value?: string;
  relativePath?: string;
  label?: string;
}) {
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    const text =
      value ??
      (typeof window !== "undefined" && relativePath
        ? `${window.location.origin}${relativePath}`
        : relativePath ?? "");
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Fallback ignored if clipboard blocked
    }
  }

  return (
    <button type="button" onClick={handleCopy} className="os-btn !py-1 !px-2 !text-[11px]">
      {copied ? <Check className="w-3 h-3 text-[#137a13]" /> : <Copy className="w-3 h-3" />}
      {copied ? "Copied!" : label}
    </button>
  );
}
