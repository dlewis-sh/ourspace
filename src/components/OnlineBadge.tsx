import React from "react";

export function OnlineBadge({ compact = false }: { compact?: boolean }) {
  return (
    <span
      className="inline-flex items-center gap-1 select-none"
      title="Active within the last 5 minutes"
    >
      <span className="os-online-pulse inline-flex items-center gap-1 rounded-[2px] border border-[#22a722] bg-[#f2fff2] px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#137a13]">
        <span className="inline-block h-2 w-2 rounded-full bg-[#22a722]" />
        {compact ? "Online" : "Online Now!"}
      </span>
    </span>
  );
}
