import React from "react";
import { requireUser } from "@/lib/auth";
import { getAcceptedFriends, getTopFriendsForUser } from "@/lib/friends";
import { AppShell } from "@/components/AppShell";
import { TopFriendsManager } from "./TopFriendsManager";

export const dynamic = "force-dynamic";

export default async function TopFriendsSettingsPage() {
  const user = await requireUser();
  const [allFriends, currentTop] = await Promise.all([
    getAcceptedFriends(user.id),
    getTopFriendsForUser(user),
  ]);

  return (
    <AppShell user={user} activeNav="friends">
      <div className="space-y-4">
        <div className="os-alert-box p-3.5">
          <h1 className="text-[16px] font-bold text-[#cc5500] m-0">
            Arrange Your Top Friends (The Ultimate 2006 Decision!)
          </h1>
          <p className="text-[12px] text-[#444] mt-1 mb-0">
            Drag and drop friends to rank your Top 4, 8, 12, or 16—or use the arrow buttons on
            mobile. No Thanksgiving drama promised!
          </p>
        </div>

        <TopFriendsManager
          username={user.username}
          initialLimit={user.topFriendsLimit}
          initialTopIds={currentTop.map((t) => t.friend.id)}
          allFriends={allFriends}
        />
      </div>
    </AppShell>
  );
}
