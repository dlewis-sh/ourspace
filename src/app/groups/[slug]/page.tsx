import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { asc, desc, eq } from "drizzle-orm";
import { ArrowLeft, Trash2, UserMinus, UserPlus } from "lucide-react";
import { db } from "@/db";
import { groupMembers, groupPosts, groups, users } from "@/db/schema";
import { requireUser } from "@/lib/auth";
import { formatRelativeTime } from "@/lib/format";
import { sanitizeClassicHtml } from "@/lib/sanitize";
import { AppShell } from "@/components/AppShell";
import { Avatar } from "@/components/Avatar";
import { deleteGroupAction, joinGroupAction, leaveGroupAction } from "@/app/actions/groups";
import { GroupWall, type SerializedGroupPost } from "./GroupWall";

export const dynamic = "force-dynamic";

export default async function GroupDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const viewer = await requireUser();
  const { slug } = await params;

  const [group] = await db.select().from(groups).where(eq(groups.slug, slug)).limit(1);
  if (!group) notFound();

  const [memberRows, postRows] = await Promise.all([
    db
      .select({
        role: groupMembers.role,
        user: {
          id: users.id,
          username: users.username,
          displayName: users.displayName,
          avatarUrl: users.avatarUrl,
        },
      })
      .from(groupMembers)
      .innerJoin(users, eq(groupMembers.userId, users.id))
      .where(eq(groupMembers.groupId, group.id))
      .orderBy(asc(groupMembers.joinedAt)),
    db
      .select({
        post: groupPosts,
        author: {
          id: users.id,
          username: users.username,
          displayName: users.displayName,
          avatarUrl: users.avatarUrl,
        },
      })
      .from(groupPosts)
      .innerJoin(users, eq(groupPosts.authorUserId, users.id))
      .where(eq(groupPosts.groupId, group.id))
      .orderBy(desc(groupPosts.createdAt)),
  ]);

  const isMember = memberRows.some((m) => m.user.id === viewer.id);
  const canDeleteGroup = viewer.role === "admin" || group.createdByUserId === viewer.id;

  const repliesByParent = new Map<string, SerializedGroupPost[]>();
  const topLevel: SerializedGroupPost[] = [];

  for (const r of postRows) {
    const item: SerializedGroupPost = {
      id: r.post.id,
      bodyHtml: sanitizeClassicHtml(r.post.body),
      createdLabel: formatRelativeTime(r.post.createdAt),
      author: r.author,
      replies: [],
    };
    if (r.post.parentId) {
      const list = repliesByParent.get(r.post.parentId) ?? [];
      list.unshift(item); // oldest replies first inside thread
      repliesByParent.set(r.post.parentId, list);
    } else {
      topLevel.push(item);
    }
  }
  for (const p of topLevel) {
    p.replies = repliesByParent.get(p.id) ?? [];
  }

  return (
    <AppShell user={viewer} activeNav="groups">
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <Link href="/groups" className="os-btn !py-1 !px-2.5">
            <ArrowLeft className="w-3.5 h-3.5" />
            All Groups
          </Link>

          <div className="flex items-center gap-2">
            {isMember ? (
              <form action={leaveGroupAction}>
                <input type="hidden" name="groupId" value={group.id} />
                <input type="hidden" name="slug" value={group.slug} />
                <button type="submit" className="os-btn !py-1 !px-2.5 !text-[11px]">
                  <UserMinus className="w-3.5 h-3.5" />
                  Leave Group
                </button>
              </form>
            ) : (
              <form action={joinGroupAction}>
                <input type="hidden" name="groupId" value={group.id} />
                <input type="hidden" name="slug" value={group.slug} />
                <button type="submit" className="os-btn os-btn-orange !py-1 !px-3 !text-[11.5px]">
                  <UserPlus className="w-3.5 h-3.5" />
                  Join Group
                </button>
              </form>
            )}
            {canDeleteGroup && (
              <form action={deleteGroupAction}>
                <input type="hidden" name="groupId" value={group.id} />
                <button type="submit" className="os-btn os-btn-danger !py-1 !px-2.5 !text-[11px]">
                  <Trash2 className="w-3.5 h-3.5" />
                  Delete Group
                </button>
              </form>
            )}
          </div>
        </div>

        <div className="os-alert-box p-3.5">
          <h1 className="text-[18px] font-bold text-[#cc5500] m-0 flex items-center gap-2">
            <span>{group.iconEmoji}</span>
            <span>{group.name}</span>
          </h1>
          <div className="text-[11.5px] text-[#555] mt-1">
            Category: <strong>{group.category}</strong> · {memberRows.length}{" "}
            {memberRows.length === 1 ? "member" : "members"}
          </div>
          {group.description && (
            <p className="text-[12.5px] text-[#333] mt-1.5 mb-0">{group.description}</p>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-start">
          {/* Group Roster Sidebar */}
          <div className="md:col-span-4 os-box">
            <div className="os-box-header">Members ({memberRows.length})</div>
            <div className="p-3 grid grid-cols-3 md:grid-cols-2 gap-2.5">
              {memberRows.map(({ user, role }) => (
                <Link
                  key={user.id}
                  href={`/u/${user.username}`}
                  className="flex flex-col items-center text-center"
                >
                  <Avatar src={user.avatarUrl} name={user.displayName} size={58} />
                  <span className="text-[11px] font-bold mt-1 truncate max-w-full">
                    {user.displayName}
                  </span>
                  {role === "owner" && (
                    <span className="text-[9.5px] text-[#cc5500] font-bold uppercase">Creator</span>
                  )}
                </Link>
              ))}
            </div>
          </div>

          {/* Group Discussion Wall */}
          <div className="md:col-span-8">
            <GroupWall
              groupId={group.id}
              slug={group.slug}
              viewerId={viewer.id}
              viewerIsAdmin={viewer.role === "admin"}
              posts={topLevel}
            />
          </div>
        </div>
      </div>
    </AppShell>
  );
}
