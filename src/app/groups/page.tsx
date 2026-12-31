import React from "react";
import Link from "next/link";
import { desc, eq, sql } from "drizzle-orm";
import { Check, MessageSquare, Users } from "lucide-react";
import { db } from "@/db";
import { groupMembers, groups } from "@/db/schema";
import { requireUser } from "@/lib/auth";
import { AppShell } from "@/components/AppShell";
import { joinGroupAction } from "@/app/actions/groups";
import { CreateGroupForm } from "./CreateGroupForm";

export const dynamic = "force-dynamic";

export default async function GroupsPage() {
  const viewer = await requireUser();

  const [allGroups, myMemberships] = await Promise.all([
    db
      .select({
        group: groups,
        memberCount: sql<number>`(SELECT COUNT(*) FROM group_members WHERE group_members.group_id = ${groups.id})`,
        postCount: sql<number>`(SELECT COUNT(*) FROM group_posts WHERE group_posts.group_id = ${groups.id})`,
      })
      .from(groups)
      .orderBy(desc(groups.createdAt)),
    db.select({ groupId: groupMembers.groupId }).from(groupMembers).where(eq(groupMembers.userId, viewer.id)),
  ]);

  const joinedIds = new Set(myMemberships.map((m) => m.groupId));

  return (
    <AppShell user={viewer} activeNav="groups">
      <div className="space-y-4">
        <div className="os-alert-box p-3.5">
          <h1 className="text-[16px] font-bold text-[#cc5500] m-0 flex items-center gap-1.5">
            <Users className="w-4 h-4" />
            Family &amp; Interest Groups
          </h1>
          <p className="text-[12px] text-[#444] mt-1 mb-0">
            Cozy sub-spaces for trip planning, family recipes, book clubs, and cousins chat.
          </p>
        </div>

        <div className="os-box">
          <div className="os-box-header">Start a New Group</div>
          <div className="p-4">
            <CreateGroupForm />
          </div>
        </div>

        <div className="os-box">
          <div className="os-box-header">All Groups ({allGroups.length})</div>
          <div className="p-4">
            {allGroups.length === 0 ? (
              <p className="text-[12.5px] text-[#666] m-0">
                No groups yet! Start the first one above (like <em>Family Recipes</em> or{" "}
                <em>Summer Trip</em>).
              </p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                {allGroups.map(({ group, memberCount, postCount }) => {
                  const joined = joinedIds.has(group.id);
                  return (
                    <div
                      key={group.id}
                      className="border-2 border-[#b1d0f0] bg-[#fcfdff] p-3.5 flex flex-col justify-between gap-2.5"
                    >
                      <div>
                        <div className="flex items-start justify-between gap-2">
                          <Link
                            href={`/groups/${group.slug}`}
                            className="font-bold text-[14.5px] text-[#003399] inline-flex items-center gap-1.5"
                          >
                            <span className="text-[18px]">{group.iconEmoji}</span>
                            <span>{group.name}</span>
                          </Link>
                          <span className="text-[10px] bg-[#eef5fd] border border-[#b1d0f0] text-[#003399] px-1.5 py-0.5 font-bold shrink-0">
                            {group.category}
                          </span>
                        </div>
                        {group.description && (
                          <p className="text-[12px] text-[#444] mt-1.5 mb-0">{group.description}</p>
                        )}
                      </div>

                      <div className="pt-2 border-t border-[#d5e8fb] flex flex-wrap items-center justify-between gap-2 text-[11.5px]">
                        <div className="text-[#555] flex items-center gap-3">
                          <span>
                            <strong>{Number(memberCount) || 0}</strong> members
                          </span>
                          <span className="inline-flex items-center gap-1">
                            <MessageSquare className="w-3 h-3 text-[#ff6600]" />
                            {Number(postCount) || 0} posts
                          </span>
                        </div>

                        <div className="flex items-center gap-1.5">
                          <Link
                            href={`/groups/${group.slug}`}
                            className="os-btn !py-1 !px-2.5 !text-[11px]"
                          >
                            Open
                          </Link>
                          {joined ? (
                            <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#137a13] px-1.5">
                              <Check className="w-3 h-3" />
                              Joined
                            </span>
                          ) : (
                            <form action={joinGroupAction}>
                              <input type="hidden" name="groupId" value={group.id} />
                              <input type="hidden" name="slug" value={group.slug} />
                              <button
                                type="submit"
                                className="os-btn os-btn-orange !py-1 !px-2.5 !text-[11px]"
                              >
                                Join
                              </button>
                            </form>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </AppShell>
  );
}
