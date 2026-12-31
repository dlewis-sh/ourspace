import React from "react";
import Link from "next/link";
import { desc, eq, sql } from "drizzle-orm";
import { Check, Eye, Palette, PlusCircle, Sparkles } from "lucide-react";
import { db } from "@/db";
import { sharedLayouts, users } from "@/db/schema";
import { requireUser } from "@/lib/auth";
import { formatRelativeTime } from "@/lib/format";
import { parseProfileTheme, THEME_PRESETS } from "@/lib/themes";
import { AppShell } from "@/components/AppShell";
import { applySharedLayoutAction } from "@/app/actions/themes";

export const dynamic = "force-dynamic";

export default async function LayoutsGalleryPage() {
  const user = await requireUser();

  const communityLayouts = await db
    .select({
      layout: sharedLayouts,
      author: {
        username: users.username,
        displayName: users.displayName,
      },
      commentCount: sql<number>`(SELECT COUNT(*) FROM layout_comments WHERE layout_comments.layout_id = ${sharedLayouts.id})`,
    })
    .from(sharedLayouts)
    .innerJoin(users, eq(sharedLayouts.authorUserId, users.id))
    .orderBy(desc(sharedLayouts.usesCount), desc(sharedLayouts.createdAt));

  return (
    <AppShell user={user} activeNav="layouts">
      <div className="space-y-5">
        <div className="os-alert-box p-3.5 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-[16px] font-bold text-[#cc5500] m-0 flex items-center gap-1.5">
              <Palette className="w-4 h-4" />
              OurSpace Profile Layouts Gallery
            </h1>
            <p className="text-[12px] text-[#444] mt-1 mb-0">
              Preview and apply custom profile themes created by friends &amp; family in one click
              — or design and share your own!
            </p>
          </div>
          <Link href="/settings/theme" className="os-btn os-btn-orange">
            <PlusCircle className="w-3.5 h-3.5" />
            Create / Edit My Theme
          </Link>
        </div>

        {/* Community Shared Layouts */}
        <div className="os-box">
          <div className="os-box-header flex items-center justify-between">
            <span>Shared by Friends &amp; Family ({communityLayouts.length})</span>
            <Link href="/settings/theme" className="text-[#fff2cc] text-[11px] font-bold">
              + Publish Yours
            </Link>
          </div>

          <div className="p-4">
            {communityLayouts.length === 0 ? (
              <div className="text-center py-4 space-y-2">
                <p className="text-[12.5px] text-[#555] m-0">
                  No custom family layouts have been shared yet! Design one in the Theme Studio and
                  click <strong>Share to Family Layout Gallery</strong> to be the first.
                </p>
                <Link href="/settings/theme" className="os-btn os-btn-primary">
                  Open Theme Studio
                </Link>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                {communityLayouts.map(({ layout, author, commentCount }) => {
                  const cfg = parseProfileTheme(layout.themeJson);
                  return (
                    <div
                      key={layout.id}
                      className="border-2 border-[#b1d0f0] bg-white flex flex-col overflow-hidden"
                    >
                      {/* Visual Mini-Banner Swatch */}
                      <div
                        className="p-3 border-b"
                        style={{
                          backgroundColor: cfg.canvasBg,
                          borderColor: cfg.boxBorder,
                        }}
                      >
                        <div
                          className="border p-2 text-[11px]"
                          style={{
                            backgroundColor: cfg.boxBg,
                            borderColor: cfg.boxBorder,
                            color: cfg.textColor,
                          }}
                        >
                          <div
                            className="px-1.5 py-0.5 font-bold text-[10px] mb-1.5"
                            style={{
                              backgroundColor: cfg.boxHeaderBg,
                              color: cfg.boxHeaderText,
                            }}
                          >
                            {layout.title}
                          </div>
                          <div
                            className="px-1.5 py-0.5 text-[10px] font-bold"
                            style={{
                              backgroundColor: cfg.accentBg,
                              color: cfg.accentText,
                            }}
                          >
                            About Me · Top 8
                          </div>
                        </div>
                      </div>

                      <div className="p-3 flex-1 flex flex-col justify-between gap-2 text-[12px]">
                        <div>
                          <Link
                            href={`/layouts/${layout.id}`}
                            className="font-bold text-[13.5px] block truncate"
                          >
                            {layout.title}
                          </Link>
                          <div className="text-[11px] text-[#666] mt-0.5">
                            by{" "}
                            <Link href={`/u/${author.username}`} className="font-semibold">
                              {author.displayName}
                            </Link>{" "}
                            · {formatRelativeTime(layout.createdAt)}
                          </div>
                          {layout.description && (
                            <p className="text-[11.5px] text-[#444] mt-1.5 mb-0 line-clamp-2">
                              {layout.description}
                            </p>
                          )}
                        </div>

                        <div className="pt-2 border-t border-[#e5effa] space-y-2">
                          <div className="flex items-center justify-between text-[11px] text-[#666]">
                            <span>Applied {layout.usesCount}x</span>
                            <span>{Number(commentCount) || 0} comments</span>
                          </div>
                          <div className="flex items-center gap-1.5">
                            <Link
                              href={`/layouts/${layout.id}`}
                              className="os-btn flex-1 !py-1 !text-[11px]"
                            >
                              <Eye className="w-3 h-3" />
                              Live Preview
                            </Link>
                            <form action={applySharedLayoutAction} className="flex-1">
                              <input type="hidden" name="layoutId" value={layout.id} />
                              <button
                                type="submit"
                                className="os-btn os-btn-orange w-full !py-1 !text-[11px]"
                              >
                                <Check className="w-3 h-3" />
                                Apply
                              </button>
                            </form>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Built-in Classic 2006 Starter Presets Reference */}
        <div className="os-box">
          <div className="os-orange-bar flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5" />
            Built-In Starter Presets (Available Inside Theme Studio)
          </div>
          <div className="p-4 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
            {THEME_PRESETS.map((preset) => (
              <Link
                key={preset.id}
                href="/settings/theme"
                className="border border-[#b1d0f0] p-3 bg-[#fcfdff] hover:border-[#003399] hover:no-underline flex flex-col justify-between gap-2"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-bold text-[12.5px] text-[#003399]">{preset.name}</span>
                  <div className="flex items-center gap-1">
                    {[
                      preset.config.canvasBg,
                      preset.config.boxHeaderBg,
                      preset.config.accentText,
                    ].map((hex, i) => (
                      <span
                        key={i}
                        className="w-3.5 h-3.5 rounded-full border border-black/25"
                        style={{ backgroundColor: hex }}
                      />
                    ))}
                  </div>
                </div>
                <span className="text-[11px] text-[#555]">{preset.tagline}</span>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </AppShell>
  );
}
