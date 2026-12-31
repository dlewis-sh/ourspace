import React from "react";
import { PROFILE_BLINKIES } from "@/lib/themes";

export function ProfileBlinkiesBar({ badgeIds }: { badgeIds: string[] }) {
  const badges = PROFILE_BLINKIES.filter((b) => badgeIds.includes(b.id));
  if (badges.length === 0) return null;

  return (
    <div className="flex flex-wrap gap-1.5 pt-1">
      {badges.map((b) => (
        <span
          key={b.id}
          className="inline-block px-2 py-0.5 text-[10px] font-bold tracking-wider uppercase rounded-[2px] select-none"
          style={{
            background: b.bg,
            color: b.color,
            border: `1.5px outset ${b.border}`,
            textShadow: "0 1px 1px rgba(0,0,0,0.45)",
          }}
        >
          {b.label}
        </span>
      ))}
    </div>
  );
}
