"use server";

import crypto from "node:crypto";
import { revalidatePath } from "next/cache";
import { and, eq, or } from "drizzle-orm";
import { db } from "@/db";
import { friendships, topFriends, users } from "@/db/schema";
import { requireUser } from "@/lib/auth";
import { getAcceptedFriends } from "@/lib/friends";

export async function sendFriendRequestAction(formData: FormData): Promise<void> {
  const viewer = await requireUser();
  const targetUserId = String(formData.get("targetUserId") || "");
  const targetUsername = String(formData.get("targetUsername") || "");
  if (!targetUserId || targetUserId === viewer.id) return;

  const existing = await db
    .select()
    .from(friendships)
    .where(
      or(
        and(eq(friendships.requesterId, viewer.id), eq(friendships.addresseeId, targetUserId)),
        and(eq(friendships.requesterId, targetUserId), eq(friendships.addresseeId, viewer.id))
      )
    )
    .limit(1);

  if (existing[0]) {
    // If the target already sent us a request, accept it immediately!
    if (existing[0].status === "pending" && existing[0].requesterId === targetUserId) {
      await db
        .update(friendships)
        .set({ status: "accepted" })
        .where(eq(friendships.id, existing[0].id));
    }
  } else {
    await db.insert(friendships).values({
      id: crypto.randomUUID(),
      requesterId: viewer.id,
      addresseeId: targetUserId,
      status: "pending",
      createdAt: Date.now(),
    });
  }

  revalidatePath("/friends");
  revalidatePath("/browse");
  revalidatePath("/home");
  if (targetUsername) revalidatePath(`/u/${targetUsername}`);
}

export async function acceptFriendRequestAction(formData: FormData): Promise<void> {
  const viewer = await requireUser();
  const friendshipId = String(formData.get("friendshipId") || "");
  const targetUsername = String(formData.get("targetUsername") || "");
  if (!friendshipId) return;

  const [row] = await db
    .select()
    .from(friendships)
    .where(and(eq(friendships.id, friendshipId), eq(friendships.addresseeId, viewer.id)))
    .limit(1);

  if (!row) return;

  await db
    .update(friendships)
    .set({ status: "accepted" })
    .where(eq(friendships.id, row.id));

  revalidatePath("/friends");
  revalidatePath("/browse");
  revalidatePath("/home");
  revalidatePath(`/u/${viewer.username}`);
  if (targetUsername) revalidatePath(`/u/${targetUsername}`);
}

export async function removeFriendOrRequestAction(formData: FormData): Promise<void> {
  const viewer = await requireUser();
  const targetUserId = String(formData.get("targetUserId") || "");
  const targetUsername = String(formData.get("targetUsername") || "");
  if (!targetUserId) return;

  await db
    .delete(friendships)
    .where(
      or(
        and(eq(friendships.requesterId, viewer.id), eq(friendships.addresseeId, targetUserId)),
        and(eq(friendships.requesterId, targetUserId), eq(friendships.addresseeId, viewer.id))
      )
    );

  // Also clean up top_friends in both directions
  await db
    .delete(topFriends)
    .where(
      or(
        and(eq(topFriends.userId, viewer.id), eq(topFriends.friendId, targetUserId)),
        and(eq(topFriends.userId, targetUserId), eq(topFriends.friendId, viewer.id))
      )
    );

  revalidatePath("/friends");
  revalidatePath("/settings/top-friends");
  revalidatePath("/browse");
  revalidatePath("/home");
  revalidatePath(`/u/${viewer.username}`);
  if (targetUsername) revalidatePath(`/u/${targetUsername}`);
}

export async function saveTopFriendsAction(input: {
  friendIds: string[];
  limit: number;
}): Promise<{ ok: boolean; message: string }> {
  const user = await requireUser();
  const validLimit = [4, 8, 12, 16].includes(input.limit) ? input.limit : 8;

  const accepted = await getAcceptedFriends(user.id);
  const acceptedSet = new Set(accepted.map((f) => f.id));

  const dedupedValid = Array.from(new Set(input.friendIds))
    .filter((id) => acceptedSet.has(id))
    .slice(0, validLimit);

  await db
    .update(users)
    .set({ topFriendsLimit: validLimit })
    .where(eq(users.id, user.id));

  await db.delete(topFriends).where(eq(topFriends.userId, user.id));

  if (dedupedValid.length > 0) {
    await db.insert(topFriends).values(
      dedupedValid.map((friendId, idx) => ({
        id: crypto.randomUUID(),
        userId: user.id,
        friendId,
        position: idx + 1,
      }))
    );
  }

  revalidatePath("/settings/top-friends");
  revalidatePath(`/u/${user.username}`);
  return { ok: true, message: `Saved your Top ${validLimit} Friends!` };
}
