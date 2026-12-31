import React from "react";
import Link from "next/link";
import { desc, eq, gt, isNull, or, sql } from "drizzle-orm";
import { Megaphone, MessageSquare, Pin, PlusCircle } from "lucide-react";
import { db } from "@/db";
import { bulletinComments, bulletins, users } from "@/db/schema";
import { requireUser } from "@/lib/auth";
import { formatClassicDate, formatRelativeTime } from "@/lib/format";
import { AppShell } from "@/components/AppShell";
import { Avatar } from "@/components/Avatar";

export const dynamic = "force-dynamic";

export default async function BulletinsPage() {
  const user = await requireUser();
  const now = Date.now();

  const rows = await db
    .select({
      bulletin: bulletins,
      author: {
        id: users.id,
        username: users.username,
        displayName: users.displayName,
        avatarUrl: users.avatarUrl,
      },
      replyCount: sql<number>`(SELECT COUNT(*) FROM bulletin_comments WHERE bulletin_comments.bulletin_id = ${bulletins.id})`,
    })
    .from(bulletins)
    .innerJoin(users, eq(bulletins.authorUserId, users.id))
    .where(or(isNull(bulletins.expiresAt), gt(bulletins.expiresAt, now)))
    .orderBy(desc(bulletins.pinned), desc(bulletins.createdAt));

  return (
    <AppShell user={user} activeNav="bulletins">
      <div className="space-y-4">
        <div className="os-alert-box p-3.5 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-[16px] font-bold text-[#cc5500] m-0 flex items-center gap-1.5">
              <Megaphone className="w-4 h-4" />
              OurSpace Bulletin Board
            </h1>
            <p className="text-[12px] text-[#444] mt-1 mb-0">
              Family events, nostalgic surveys, and quick group updates with threaded replies.
            </p>
          </div>
          <Link href="/bulletins/new" className="os-btn os-btn-orange">
            <PlusCircle className="w-3.5 h-3.5" />
            Post Bulletin
          </Link>
        </div>

        <div className="os-box">
          <div className="os-box-header flex items-center justify-between">
            <span>Active Bulletins ({rows.length})</span>
            <span className="text-[11px] font-normal text-[#d5e8fb]">
              Click any subject to read &amp; reply
            </span>
          </div>

          {rows.length === 0 ? (
            <div className="p-6 text-center space-y-2">
              <p className="text-[12.5px] text-[#555] m-0">
                No active bulletins right now. Start a classic 2006 survey or share weekend plans!
              </p>
              <Link href="/bulletins/new" className="os-btn os-btn-primary">
                Post the First Bulletin
              </Link>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-[12px]">
                <thead>
                  <tr className="bg-[#d5e8fb] text-[#003399] text-left">
                    <th className="p-2.5 border-b border-[#b1d0f0] w-44">From</th>
                    <th className="p-2.5 border-b border-[#b1d0f0]">Subject</th>
                    <th className="p-2.5 border-b border-[#b1d0f0] w-24 text-center">Replies</th>
                    <th className="p-2.5 border-b border-[#b1d0f0] w-32">Posted</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#d5e8fb]">
                  {rows.map(({ bulletin, author, replyCount }) => (
                    <tr
                      key={bulletin.id}
                      className={
                        bulletin.pinned ? "bg-[#fffaf0] hover:bg-[#fff4df]" : "hover:bg-[#f7fbff]"
                      }
                    >
                      <td className="p-2.5">
                        <Link
                          href={`/u/${author.username}`}
                          className="flex items-center gap-2 font-bold"
                        >
                          <Avatar src={author.avatarUrl} name={author.displayName} size={34} />
                          <span className="truncate max-w-[120px]">{author.displayName}</span>
                        </Link>
                      </td>
                      <td className="p-2.5">
                        <Link
                          href={`/bulletins/${bulletin.id}`}
                          className="font-bold text-[13px] inline-flex items-center gap-1.5"
                        >
                          {bulletin.pinned && (
                            <span className="inline-flex items-center gap-0.5 bg-[#ffcc99] border border-[#ff9933] text-[#993d00] px-1.5 py-0.5 text-[10px] uppercase">
                              <Pin className="w-2.5 h-2.5" />
                              Pinned
                            </span>
                          )}
                          <span>{bulletin.title}</span>
                        </Link>
                        {bulletin.expiresAt && (
                          <div className="text-[10.5px] text-[#777] mt-0.5">
                            Expires {formatClassicDate(bulletin.expiresAt)}
                          </div>
                        )}
                      </td>
                      <td className="p-2.5 text-center">
                        <Link
                          href={`/bulletins/${bulletin.id}#replies`}
                          className="inline-flex items-center gap-1 font-bold text-[#003399]"
                        >
                          <MessageSquare className="w-3.5 h-3.5 text-[#ff6600]" />
                          {Number(replyCount) || 0}
                        </Link>
                      </td>
                      <td className="p-2.5 text-[#666] whitespace-nowrap">
                        {formatRelativeTime(bulletin.createdAt)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </AppShell>
  );
}
