import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { desc, eq } from "drizzle-orm";
import { ArrowLeft, Check, Trash2 } from "lucide-react";
import { db } from "@/db";
import { layoutComments, sharedLayouts, users } from "@/db/schema";
import { requireUser } from "@/lib/auth";
import { formatRelativeTime } from "@/lib/format";
import { buildProfileThemeCss } from "@/lib/css-sanitizer";
import { parseProfileTheme } from "@/lib/themes";
import { AppShell } from "@/components/AppShell";
import { Avatar } from "@/components/Avatar";
import { ClassicHtml } from "@/components/ClassicHtml";
import { OnlineBadge } from "@/components/OnlineBadge";
import { ProfileBlinkiesBar } from "@/components/ProfileBlinkiesBar";
import {
  applySharedLayoutAction,
  deleteLayoutCommentAction,
  deleteSharedLayoutAction,
} from "@/app/actions/themes";
import { LayoutCommentForm } from "./LayoutCommentForm";

export const dynamic = "force-dynamic";

export default async function LayoutDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const viewer = await requireUser();
  const { id } = await params;

  const rows = await db
    .select({
      layout: sharedLayouts,
      author: {
        id: users.id,
        username: users.username,
        displayName: users.displayName,
        avatarUrl: users.avatarUrl,
      },
    })
    .from(sharedLayouts)
    .innerJoin(users, eq(sharedLayouts.authorUserId, users.id))
    .where(eq(sharedLayouts.id, id))
    .limit(1);

  const row = rows[0];
  if (!row) notFound();

  const comments = await db
    .select({
      comment: layoutComments,
      author: {
        id: users.id,
        username: users.username,
        displayName: users.displayName,
        avatarUrl: users.avatarUrl,
      },
    })
    .from(layoutComments)
    .innerJoin(users, eq(layoutComments.authorUserId, users.id))
    .where(eq(layoutComments.layoutId, row.layout.id))
    .orderBy(desc(layoutComments.createdAt));

  const theme = parseProfileTheme(row.layout.themeJson);
  const previewCss = buildProfileThemeCss(
    theme,
    row.layout.customCss,
    "",
    ".layout-live-preview"
  );
  const canDelete = viewer.role === "admin" || viewer.id === row.layout.authorUserId;

  return (
    <AppShell user={viewer} activeNav="layouts">
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <Link href="/layouts" className="os-btn !py-1 !px-2.5">
            <ArrowLeft className="w-3.5 h-3.5" />
            Back to Layouts Gallery
          </Link>

          <div className="flex items-center gap-2">
            <form action={applySharedLayoutAction}>
              <input type="hidden" name="layoutId" value={row.layout.id} />
              <button type="submit" className="os-btn os-btn-orange">
                <Check className="w-4 h-4" />
                Apply This Layout to My Profile
              </button>
            </form>
            {canDelete && (
              <form action={deleteSharedLayoutAction}>
                <input type="hidden" name="layoutId" value={row.layout.id} />
                <button type="submit" className="os-btn os-btn-danger !py-1.5 !px-2.5 !text-[11px]">
                  <Trash2 className="w-3.5 h-3.5" />
                  Delete
                </button>
              </form>
            )}
          </div>
        </div>

        {/* Layout Info Header */}
        <div className="os-alert-box p-3.5">
          <h1 className="text-[17px] font-bold text-[#cc5500] m-0">{row.layout.title}</h1>
          <div className="text-[12px] text-[#555] mt-1">
            Created by{" "}
            <Link href={`/u/${row.author.username}`} className="font-bold">
              {row.author.displayName}
            </Link>{" "}
            · Applied {row.layout.usesCount} times · Posted{" "}
            {formatRelativeTime(row.layout.createdAt)}
          </div>
          {row.layout.description && (
            <p className="text-[12.5px] text-[#333] mt-1.5 mb-0">{row.layout.description}</p>
          )}
        </div>

        {/* FULL LIVE PREVIEW OF THIS LAYOUT */}
        <div className="os-box">
          <div className="os-box-header">Live Profile Preview (Exactly How Your Page Will Look)</div>
          <div className="p-3 bg-[#e5e5e5]">
            <style dangerouslySetInnerHTML={{ __html: previewCss }} />
            <div className="layout-live-preview space-y-4">
              {row.layout.customHtmlBanner && (
                <div className="os-box p-2.5">
                  <ClassicHtml html={row.layout.customHtmlBanner} />
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-start">
                <div className="md:col-span-5 space-y-3">
                  <div>
                    <h1 className="text-[19px] font-bold m-0">{viewer.displayName}</h1>
                    <ProfileBlinkiesBar badgeIds={theme.badges} />
                  </div>
                  <div className="flex gap-3 items-start">
                    <Avatar src={viewer.avatarUrl} name={viewer.displayName} size={110} />
                    <div className="text-[12px] space-y-1 min-w-0 flex-1 overflow-hidden">
                      <div className="overflow-hidden max-w-full">
                        <div className={theme.marqueeHeadline ? "os-marquee italic" : "italic"}>
                          &ldquo;{viewer.headline || "Welcome to my page!"}&rdquo;
                        </div>
                      </div>
                      <OnlineBadge />
                      <div>
                        <strong>Mood:</strong> {viewer.moodEmoji} {viewer.moodText}
                      </div>
                    </div>
                  </div>
                  <div className="os-box">
                    <div className="os-box-header">Contacting {viewer.displayName}</div>
                    <div className="p-2.5 grid grid-cols-2 gap-2 text-[11.5px] font-bold">
                      <span>Send Message</span>
                      <span>Add to Friends</span>
                      <span>Leave Comment</span>
                      <span>Add to Top 8</span>
                    </div>
                  </div>
                  <div className="os-box">
                    <div className="os-box-header">{viewer.displayName}&rsquo;s Interests</div>
                    <div className="p-1">
                      <table className="os-classic-table">
                        <tbody>
                          <tr>
                            <th>Music</th>
                            <td>Blink-182, Paramore, Fleetwood Mac</td>
                          </tr>
                          <tr>
                            <th>Movies</th>
                            <td>Napoleon Dynamite, The Matrix</td>
                          </tr>
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>

                <div className="md:col-span-7 space-y-3">
                  <div className="os-extended-banner">
                    {viewer.displayName} is in your extended network
                  </div>
                  <div>
                    <div className="os-orange-bar">{viewer.displayName}&rsquo;s Blurbs</div>
                    <div className="p-2.5 text-[12.5px] space-y-2">
                      <p className="m-0">
                        This is a live preview of <strong>{row.layout.title}</strong>! Click{" "}
                        <strong>Apply This Layout to My Profile</strong> above to switch your own
                        page to this style right away.
                      </p>
                    </div>
                  </div>
                  <div>
                    <div className="os-orange-bar">{viewer.displayName}&rsquo;s Friend Space</div>
                    <div className="p-2.5 text-[12px]">
                      Your Top {viewer.topFriendsLimit} friends grid &amp; classic comment wall
                      appear right here in matching colors!
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Layout Comments */}
        <div className="os-box">
          <div className="os-orange-bar">Comments on This Layout ({comments.length})</div>
          <div className="p-4 space-y-4">
            <LayoutCommentForm layoutId={row.layout.id} />

            {comments.length > 0 && (
              <div className="divide-y divide-[#d5e8fb] border-t border-[#d5e8fb] pt-2">
                {comments.map(({ comment, author }) => (
                  <div key={comment.id} className="py-2.5 flex gap-2.5 items-start">
                    <Link href={`/u/${author.username}`} className="shrink-0">
                      <Avatar src={author.avatarUrl} name={author.displayName} size={40} />
                    </Link>
                    <div className="min-w-0 flex-1 text-[12px]">
                      <div className="flex items-center justify-between gap-2">
                        <Link href={`/u/${author.username}`} className="font-bold">
                          {author.displayName}
                        </Link>
                        <div className="flex items-center gap-2 text-[11px]">
                          <span className="text-[#666]">
                            {formatRelativeTime(comment.createdAt)}
                          </span>
                          {(viewer.role === "admin" || author.id === viewer.id) && (
                            <form action={deleteLayoutCommentAction}>
                              <input type="hidden" name="commentId" value={comment.id} />
                              <input type="hidden" name="layoutId" value={row.layout.id} />
                              <button
                                type="submit"
                                className="text-[#cc0000] hover:underline bg-transparent border-0 p-0 cursor-pointer"
                              >
                                Delete
                              </button>
                            </form>
                          )}
                        </div>
                      </div>
                      <p className="m-0 mt-1 text-[#222] whitespace-pre-line">{comment.body}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </AppShell>
  );
}
