import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { asc, eq } from "drizzle-orm";
import { ArrowLeft, Pin, Trash2 } from "lucide-react";
import { db } from "@/db";
import { bulletinComments, bulletins, users } from "@/db/schema";
import { requireUser } from "@/lib/auth";
import { formatClassicDate, formatRelativeTime } from "@/lib/format";
import { sanitizeClassicHtml } from "@/lib/sanitize";
import { AppShell } from "@/components/AppShell";
import { Avatar } from "@/components/Avatar";
import { ClassicHtml } from "@/components/ClassicHtml";
import { deleteBulletinAction, togglePinBulletinAction } from "@/app/actions/bulletins";
import { BulletinThread, type SerializedBulletinComment } from "./BulletinThread";

export const dynamic = "force-dynamic";

export default async function BulletinDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const viewer = await requireUser();
  const { id } = await params;

  const rows = await db
    .select({
      bulletin: bulletins,
      author: {
        id: users.id,
        username: users.username,
        displayName: users.displayName,
        avatarUrl: users.avatarUrl,
      },
    })
    .from(bulletins)
    .innerJoin(users, eq(bulletins.authorUserId, users.id))
    .where(eq(bulletins.id, id))
    .limit(1);

  const row = rows[0];
  if (!row) {
    notFound();
  }

  const allCommentRows = await db
    .select({
      comment: bulletinComments,
      author: {
        id: users.id,
        username: users.username,
        displayName: users.displayName,
        avatarUrl: users.avatarUrl,
      },
    })
    .from(bulletinComments)
    .innerJoin(users, eq(bulletinComments.authorUserId, users.id))
    .where(eq(bulletinComments.bulletinId, row.bulletin.id))
    .orderBy(asc(bulletinComments.createdAt));

  const repliesByParent = new Map<string, SerializedBulletinComment[]>();
  const topLevel: SerializedBulletinComment[] = [];

  for (const r of allCommentRows) {
    const serialized: SerializedBulletinComment = {
      id: r.comment.id,
      bodyHtml: sanitizeClassicHtml(r.comment.body),
      createdAt: r.comment.createdAt,
      createdLabel: formatRelativeTime(r.comment.createdAt),
      author: r.author,
      replies: [],
    };
    if (r.comment.parentId) {
      const list = repliesByParent.get(r.comment.parentId) ?? [];
      list.push(serialized);
      repliesByParent.set(r.comment.parentId, list);
    } else {
      topLevel.push(serialized);
    }
  }

  for (const c of topLevel) {
    c.replies = repliesByParent.get(c.id) ?? [];
  }

  const canManage = viewer.role === "admin" || viewer.id === row.bulletin.authorUserId;

  return (
    <AppShell user={viewer} activeNav="bulletins">
      <div className="max-w-3xl mx-auto space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <Link href="/bulletins" className="os-btn !py-1 !px-2.5">
            <ArrowLeft className="w-3.5 h-3.5" />
            Back to Bulletin Board
          </Link>

          <div className="flex items-center gap-2">
            {viewer.role === "admin" && (
              <form action={togglePinBulletinAction}>
                <input type="hidden" name="bulletinId" value={row.bulletin.id} />
                <input
                  type="hidden"
                  name="pinned"
                  value={row.bulletin.pinned ? "false" : "true"}
                />
                <button type="submit" className="os-btn !py-1 !px-2.5 !text-[11px]">
                  <Pin className="w-3 h-3" />
                  {row.bulletin.pinned ? "Unpin" : "Pin to Top"}
                </button>
              </form>
            )}
            {canManage && (
              <form action={deleteBulletinAction}>
                <input type="hidden" name="bulletinId" value={row.bulletin.id} />
                <button type="submit" className="os-btn os-btn-danger !py-1 !px-2.5 !text-[11px]">
                  <Trash2 className="w-3 h-3" />
                  Delete Bulletin
                </button>
              </form>
            )}
          </div>
        </div>

        <div className="os-box">
          <div className="os-box-header flex flex-wrap items-center justify-between gap-2">
            <span className="flex items-center gap-1.5">
              {row.bulletin.pinned && (
                <span className="bg-[#ffcc99] text-[#993d00] px-1.5 py-0.5 text-[10px] uppercase">
                  Pinned
                </span>
              )}
              {row.bulletin.title}
            </span>
            <span className="text-[11px] font-normal text-[#d5e8fb]">
              Posted {formatRelativeTime(row.bulletin.createdAt)}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-12">
            <div className="sm:col-span-3 bg-[#eef5fd] p-3 flex sm:flex-col items-center gap-2 sm:text-center border-b sm:border-b-0 sm:border-r border-[#b1d0f0]">
              <Link href={`/u/${row.author.username}`} className="font-bold text-[13px]">
                {row.author.displayName}
              </Link>
              <Link href={`/u/${row.author.username}`}>
                <Avatar src={row.author.avatarUrl} name={row.author.displayName} size={84} />
              </Link>
              {row.bulletin.expiresAt && (
                <span className="text-[10.5px] text-[#666]">
                  Expires {formatClassicDate(row.bulletin.expiresAt)}
                </span>
              )}
            </div>
            <div className="sm:col-span-9 p-4 text-[13px]">
              <ClassicHtml html={row.bulletin.body} />
            </div>
          </div>
        </div>

        <BulletinThread
          bulletinId={row.bulletin.id}
          viewerId={viewer.id}
          viewerIsAdmin={viewer.role === "admin"}
          comments={topLevel}
        />
      </div>
    </AppShell>
  );
}
