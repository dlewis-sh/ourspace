import React from "react";
import { sanitizeClassicHtml } from "@/lib/sanitize";

export function ClassicHtml({
  html,
  className = "",
}: {
  html: string;
  className?: string;
}) {
  const clean = sanitizeClassicHtml(html);
  if (!clean) return null;
  return (
    <div
      className={`os-classic-html ${className}`}
      dangerouslySetInnerHTML={{ __html: clean }}
    />
  );
}
