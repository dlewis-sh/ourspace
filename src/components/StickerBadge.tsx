import React from "react";
import { getStickerByCode } from "@/lib/stickers";

export function StickerBadge({ code }: { code?: string | null }) {
  const sticker = getStickerByCode(code);
  if (!sticker) return null;

  return (
    <div
      className="inline-flex items-center gap-1.5 px-3 py-1.5 my-1 rounded-[2px] font-bold text-[11px] tracking-wider uppercase shadow-xs select-none"
      style={{
        background: sticker.bg,
        border: `2px outset ${sticker.border}`,
        color: sticker.color,
        textShadow: "0 1px 1px rgba(0,0,0,0.45)",
      }}
    >
      <span className="text-[14px] leading-none">{sticker.emoji}</span>
      <span>{sticker.text}</span>
    </div>
  );
}
