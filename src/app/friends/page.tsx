import React from "react";
import Link from "next/link";
import { Check, GripVertical, UserMinus, Users, X } from "lucide-react";
import { requireUser } from "@/lib/auth";
import { getAcceptedFriends, getPendingRequests } from "@/lib/friends";
import { formatRelativeTime, isUserOnline } from "@/lib/format";
import { AppShell } from "@/components/AppShell";
import { Avatar } from "@/components/Avatar";
import { OnlineBadge } from "@/components/OnlineBadge";
import {
  acceptFriendRequestAction,
  removeFriendOrRequestAction,
} from "@/app/actions/friends";

export const dynamic = "force-dynamic";

export default async function FriendsPage() {
  const user = await requireUser();
  const [{ incoming, outgoing }, friends] = await Promise.all([
    getPendingRequests(user.id),
    getAcceptedFriends(user.id),
  ]);

  return (
    <AppShell user={user} activeNav="friends">
      <div className="space-y-4">
        <div className="os-alert-box p-3.5 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-[16px] font-bold text-[#cc5500] m-0 flex items-center gap-1.5">
              <Users className="w-4 h-4" />
              My Friends &amp; Friend Requests
            </h1>
            <p className="text-[12px] text-[#444] mt-1 mb-0">
              Manage your friends list, approve requests, and arrange your classic Top{" "}
              {user.topFriendsLimit}.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link href="/settings/top-friends" className="os-btn os-btn-orange">
              <GripVertical className="w-3.5 h-3.5" />
              Edit Top {user.topFriendsLimit} Friends
            </Link>
            <Link href="/browse" className="os-btn os-btn-primary">
              Find Friends &amp; Family
            </Link>
          </div>
        </div>

        {/* Incoming Requests */}
        {incoming.length > 0 && (
          <div className="os-box">
            <div className="os-orange-bar">
              Pending Friend Requests ({incoming.length})
            </div>
            <div className="divide-y divide-[#f0d8b8]">
              {incoming.map((req) => (
                <div
                  key={req.friendshipId}
                  className="p-3 flex flex-wrap items-center justify-between gap-3 bg-[#fffdf8]"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <Link href={`/u/${req.user.username}`}>
                      <Avatar src={req.user.avatarUrl} name={req.user.displayName} size={60} />
                    </Link>
                    <div className="min-w-0">
                      <Link
                        href={`/u/${req.user.username}`}
                        className="font-bold text-[13.5px] block truncate"
                      >
                        {req.user.displayName}
                      </Link>
                      {req.user.location && (
                        <div className="text-[11.5px] text-[#555]">{req.user.location}</div>
                      )}
                      <div className="text-[11px] text-[#777]">
                        Sent {formatRelativeTime(req.createdAt)}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <form action={acceptFriendRequestAction}>
                      <input type="hidden" name="friendshipId" value={req.friendshipId} />
                      <input type="hidden" name="targetUsername" value={req.user.username} />
                      <button type="submit" className="os-btn os-btn-primary">
                        <Check className="w-3.5 h-3.5" />
                        Accept Friend
                      </button>
                    </form>
                    <form action={removeFriendOrRequestAction}>
                      <input type="hidden" name="targetUserId" value={req.user.id} />
                      <input type="hidden" name="targetUsername" value={req.user.username} />
                      <button type="submit" className="os-btn">
                        <X className="w-3.5 h-3.5" />
                        Decline
                      </button>
                    </form>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Outgoing Requests */}
        {outgoing.length > 0 && (
          <div className="os-box">
            <div className="os-box-header">Sent Requests Waiting Approval ({outgoing.length})</div>
            <div className="divide-y divide-[#d5e8fb]">
              {outgoing.map((req) => (
                <div
                  key={req.friendshipId}
                  className="p-3 flex flex-wrap items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3">
                    <Link href={`/u/${req.user.username}`}>
                      <Avatar src={req.user.avatarUrl} name={req.user.displayName} size={48} />
                    </Link>
                    <div>
                      <Link href={`/u/${req.user.username}`} className="font-bold text-[13px]">
                        {req.user.displayName}
                      </Link>
                      <div className="text-[11px] text-[#666]">
                        Requested {formatRelativeTime(req.createdAt)}
                      </div>
                    </div>
                  </div>
                  <form action={removeFriendOrRequestAction}>
                    <input type="hidden" name="targetUserId" value={req.user.id} />
                    <input type="hidden" name="targetUsername" value={req.user.username} />
                    <button type="submit" className="os-btn !text-[11px]">
                      Cancel Request
                    </button>
                  </form>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Accepted Friends Grid */}
        <div className="os-box">
          <div className="os-box-header">My Friends ({friends.length})</div>
          <div className="p-4">
            {friends.length === 0 ? (
              <p className="text-[12.5px] text-[#666] m-0">
                You don&rsquo;t have any friends added yet.{" "}
                <Link href="/browse" className="font-bold">
                  Browse members
                </Link>{" "}
                to send friend requests!
              </p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3.5">
                {friends.map((friend) => (
                  <div
                    key={friend.id}
                    className="border border-[#b1d0f0] bg-[#fcfdff] p-3 flex gap-3 items-start"
                  >
                    <Link href={`/u/${friend.username}`} className="shrink-0">
                      <Avatar src={friend.avatarUrl} name={friend.displayName} size={68} />
                    </Link>
                    <div className="min-w-0 flex-1 space-y-1 text-[11.5px]">
                      <Link
                        href={`/u/${friend.username}`}
                        className="font-bold text-[13px] block truncate"
                      >
                        {friend.displayName}
                      </Link>
                      {friend.location && (
                        <div className="text-[#555] truncate">{friend.location}</div>
                      )}
                      {isUserOnline(friend.lastActiveAt) && <OnlineBadge compact />}
                      <div className="pt-1">
                        <form action={removeFriendOrRequestAction}>
                          <input type="hidden" name="targetUserId" value={friend.id} />
                          <input type="hidden" name="targetUsername" value={friend.username} />
                          <button
                            type="submit"
                            className="text-[11px] text-[#990000] hover:underline bg-transparent border-0 p-0 cursor-pointer inline-flex items-center gap-1"
                          >
                            <UserMinus className="w-3 h-3" />
                            Remove
                          </button>
                        </form>
                      </div>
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
