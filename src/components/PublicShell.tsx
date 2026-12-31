import React from "react";
import Link from "next/link";
import { Users } from "lucide-react";
import { siteConfig } from "@/lib/site-config";

export function PublicShell({
  subtitle = siteConfig.tagline,
  children,
}: {
  subtitle?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="os-shell flex flex-col">
      <header
        style={{ backgroundColor: "var(--os-nav-bg)" }}
        className="text-white px-4 sm:px-6 py-3 border-b border-[#001a4d] flex flex-wrap items-center justify-between gap-2"
      >
        <Link
          href="/login"
          className="flex items-center gap-2.5 text-white hover:text-[#ffcc99] hover:no-underline"
        >
          <span className="inline-flex items-center justify-center w-8 h-8 rounded-[3px] bg-white text-[#003399]">
            <Users className="w-5 h-5" />
          </span>
          <div>
            <div className="text-[20px] font-bold tracking-tight leading-none">
              {siteConfig.name}
              {siteConfig.suffix && (
                <span className="text-[#ffcc99] text-[12px] font-normal ml-1">
                  {siteConfig.suffix}
                </span>
              )}
            </div>
            <div className="text-[11px] text-[#b8d4f4] mt-0.5">{subtitle}</div>
          </div>
        </Link>
        <span className="text-[11px] bg-[#002266] border border-[#336699] px-2.5 py-1 rounded-[2px] text-[#ffcc99] font-semibold">
          {siteConfig.publicBadge}
        </span>
      </header>
      <div
        style={{ backgroundColor: "var(--os-subnav-bg)" }}
        className="h-2 border-b border-[#336699]"
      />
      <main className="flex-1 p-4 sm:p-8">{children}</main>
      <footer className="border-t border-[#cccccc] bg-[#f4f7fb] px-4 py-3 text-center text-[11px] text-[#666666]">
        {siteConfig.name} — Classic 2006 nostalgia, rebuilt privately for friends &amp; family. No
        ads. No algorithms.
      </footer>
    </div>
  );
}
