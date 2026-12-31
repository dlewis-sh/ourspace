import React from "react";
import Link from "next/link";
import { desc, eq, or } from "drizzle-orm";
import { Check, Clock, Search, Star, UserCheck, UserPlus } from "lucide-react";
import { db } from "@/db";
import { friendships, users } from "@/db/schema";
import { requireUser } from "@/lib/auth";
import { formatClassicDate, isUserOnline } from "@/lib/format";
import { AppShell } from "@/components/AppShell";
import { Avatar } from "@/components/Avatar";
import { OnlineBadge } from "@/components/OnlineBadge";
import { acceptFriendRequestAction, sendFriendRequestAction } from "@/app/actions/friends";

export const dynamic = "force-dynamic";

export default async function BrowsePage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; online?: string }>;
}) {
  const viewer = await requireUser();
  const { q = "", online = "" } = await searchParams;
  const query = q.trim().toLowerCase();
  const onlyOnline = online === "1";

  const [allUsers, viewerFriendships] = await Promise.all([
    db.select().from(users).orderBy(desc(users.lastActiveAt)),
    db
      .select()
      .from(friendships)
      .where(or(eq(friendships.requesterId, viewer.id), eq(friendships.addresseeId, viewer.id))),
  ]);

  const relMap = new Map<
    string,
    { status: "friends" | "outgoing" | "incoming"; friendshipId: string }
  >();
  for (const f of viewerFriendships) {
    const otherId = f.requesterId === viewer.id ? f.addresseeId : f.requesterId;
    if (f.status === "accepted") {
      relMap.set(otherId, { status: "friends", friendshipId: f.id });
    } else if (f.requesterId === viewer.id) {
      relMap.set(otherId, { status: "outgoing", friendshipId: f.id });
    } else {
      relMap.set(otherId, { status: "incoming", friendshipId: f.id });
    }
  }

  const filtered = allUsers.filter((member) => {
    if (onlyOnline && !isUserOnline(member.lastActiveAt)) return false;
    if (!query) return true;
    const haystack = [
      member.displayName,
      member.username,
      member.location,
      member.headline,
      member.interestsMusic,
      member.interestsGeneral,
    ]
      .join(" ")
      .toLowerCase();
    return haystack.includes(query);
  });

  return (
    <AppShell user={viewer} activeNav="browse">
      <div className="space-y-4">
        <div className="os-box">
          <div className="os-box-header flex flex-wrap items-center justify-between gap-2">
            <span>Browse Friends &amp; Family ({filtered.length})</span>
            <span className="text-[11px] font-normal text-[#d5e8fb]">
              Private OurSpace Directory
            </span>
          </div>

          <form
            action="/browse"
            method="GET"
            className="p-3 bg-[#f5f9fe] border-b border-[#b1d0f0] flex flex-wrap items-center gap-2.5"
          >
            <input
              type="text"
              name="q"
              defaultValue={q}
              placeholder="Search by name, city, or favorite band..."
              className="os-input sm:max-w-xs"
            />
            <label className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-[#003399] cursor-pointer">
              <input
                type="checkbox"
                name="online"
                value="1"
                defaultChecked={onlyOnline}
                className="accent-[#003399]"
              />
              Online Now Only
            </label>
            <button type="submit" className="os-btn os-btn-primary">
              <Search className="w-3.5 h-3.5" />
              Filter
            </button>
            {(query || onlyOnline) && (
              <Link href="/browse" className="text-[12px] font-bold">
                Clear
              </Link>
            )}
          </form>

          <div className="p-4">
            {filtered.length === 0 ? (
              <p className="text-[12.5px] text-[#666] m-0">
                No members matched your search. Try clearing the filters!
              </p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                {filtered.map((member) => {
                  const isOnline = isUserOnline(member.lastActiveAt);
                  const rel = relMap.get(member.id);
                  const isSelf = member.id === viewer.id;

                  return (
                    <div
                      key={member.id}
                      className="border border-[#b1d0f0] bg-[#fcfdff] p-3 flex gap-3 items-start hover:border-[#003399] transition-colors"
                    >
                      <Link href={`/u/${member.username}`} className="shrink-0">
                        <Avatar src={member.avatarUrl} name={member.displayName} size={76} />
                      </Link>
                      <div className="min-w-0 flex-1 space-y-1 text-[11.5px]">
                        <div className="flex items-center gap-1.5">
                          <Link
                            href={`/u/${member.username}`}
                            className="font-bold text-[13px] truncate"
                          >
                            {member.displayName}
                          </Link>
                          {member.isDefaultFriend && (
                            <Star
                              className="w-3 h-3 text-[#ff6600] fill-[#ffcc99] shrink-0"
                              aria-label="Founder"
                            />
                          )}
                        </div>
                        {member.location && (
                          <div className="text-[#444] truncate">{member.location}</div>
                        )}
                        <div className="text-[#555]">
                          {member.moodEmoji} {member.moodText}
                        </div>
                        <div className="pt-0.5">
                          {isOnline ? (
                            <OnlineBadge compact />
                          ) : (
                            <span className="text-[10.5px] text-[#777]">
                              Last seen {formatClassicDate(member.lastActiveAt)}
                            </span>
                          )}
                        </div>

                        {!isSelf && (
                          <div className="pt-1">
                            {rel?.status === "friends" ? (
                              <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#137a13]">
                                <UserCheck className="w-3 h-3" />
                                Friends
                              </span>
                            ) : rel?.status === "outgoing" ? (
                              <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#cc5500]">
                                <Clock className="w-3 h-3" />
                                Request Sent
                              </span>
                            ) : rel?.status === "incoming" ? (
                              <form action={acceptFriendRequestAction}>
                                <input type="hidden" name="friendshipId" value={rel.friendshipId} />
                                <input
                                  type="hidden"
                                  name="targetUsername"
                                  value={member.username}
                                />
                                <button
                                  type="submit"
                                  className="os-btn os-btn-primary !py-0.5 !px-2 !text-[11px]"
                                >
                                  <Check className="w-3 h-3" />
                                  Accept Friend
                                </button>
                              </form>
                            ) : (
                              <form action={sendFriendRequestAction}>
                                <input type="hidden" name="targetUserId" value={member.id} />
                                <input
                                  type="hidden"
                                  name="targetUsername"
                                  value={member.username}
                                />
                                <button
                                  type="submit"
                                  className="os-btn !py-0.5 !px-2 !text-[11px]"
                                >
                                  <UserPlus className="w-3 h-3" />
                                  Add Friend
                                </button>
                              </form>
                            )}
                          </div>
                        )}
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
