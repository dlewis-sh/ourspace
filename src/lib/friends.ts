import { and, asc, eq, inArray, or } from "drizzle-orm";
import { db, ensureDb } from "@/db";
import { friendships, topFriends, users, type User } from "@/db/schema";

export type RelationshipStatus =
  | "self"
  | "friends"
  | "outgoing_pending"
  | "incoming_pending"
  | "none";

export interface PublicMemberSummary {
  id: string;
  username: string;
  displayName: string;
  avatarUrl: string;
  location: string;
  moodText: string;
  moodEmoji: string;
  lastActiveAt: number;
  isDefaultFriend: boolean;
}

export async function getRelationshipStatus(
  viewerId: string,
  targetId: string
): Promise<{ status: RelationshipStatus; friendshipId?: string }> {
  await ensureDb();
  if (viewerId === targetId) return { status: "self" };

  const rows = await db
    .select()
    .from(friendships)
    .where(
      or(
        and(eq(friendships.requesterId, viewerId), eq(friendships.addresseeId, targetId)),
        and(eq(friendships.requesterId, targetId), eq(friendships.addresseeId, viewerId))
      )
    )
    .limit(1);

  const row = rows[0];
  if (!row) return { status: "none" };
  if (row.status === "accepted") return { status: "friends", friendshipId: row.id };
  if (row.requesterId === viewerId) return { status: "outgoing_pending", friendshipId: row.id };
  return { status: "incoming_pending", friendshipId: row.id };
}

export async function getAcceptedFriends(userId: string): Promise<PublicMemberSummary[]> {
  await ensureDb();
  const rows = await db
    .select()
    .from(friendships)
    .where(
      and(
        eq(friendships.status, "accepted"),
        or(eq(friendships.requesterId, userId), eq(friendships.addresseeId, userId))
      )
    );

  const friendIds = rows.map((r) => (r.requesterId === userId ? r.addresseeId : r.requesterId));
  if (friendIds.length === 0) return [];

  const members = await db
    .select({
      id: users.id,
      username: users.username,
      displayName: users.displayName,
      avatarUrl: users.avatarUrl,
      location: users.location,
      moodText: users.moodText,
      moodEmoji: users.moodEmoji,
      lastActiveAt: users.lastActiveAt,
      isDefaultFriend: users.isDefaultFriend,
    })
    .from(users)
    .where(inArray(users.id, friendIds))
    .orderBy(asc(users.displayName));

  return members;
}

export async function getPendingRequests(userId: string): Promise<{
  incoming: Array<{ friendshipId: string; createdAt: number; user: PublicMemberSummary }>;
  outgoing: Array<{ friendshipId: string; createdAt: number; user: PublicMemberSummary }>;
}> {
  await ensureDb();
  const rows = await db
    .select()
    .from(friendships)
    .where(
      and(
        eq(friendships.status, "pending"),
        or(eq(friendships.requesterId, userId), eq(friendships.addresseeId, userId))
      )
    );

  const otherIds = Array.from(
    new Set(rows.map((r) => (r.requesterId === userId ? r.addresseeId : r.requesterId)))
  );
  if (otherIds.length === 0) return { incoming: [], outgoing: [] };

  const memberRows = await db
    .select({
      id: users.id,
      username: users.username,
      displayName: users.displayName,
      avatarUrl: users.avatarUrl,
      location: users.location,
      moodText: users.moodText,
      moodEmoji: users.moodEmoji,
      lastActiveAt: users.lastActiveAt,
      isDefaultFriend: users.isDefaultFriend,
    })
    .from(users)
    .where(inArray(users.id, otherIds));

  const map = new Map(memberRows.map((m) => [m.id, m]));
  const incoming: Array<{ friendshipId: string; createdAt: number; user: PublicMemberSummary }> = [];
  const outgoing: Array<{ friendshipId: string; createdAt: number; user: PublicMemberSummary }> = [];

  for (const r of rows) {
    if (r.addresseeId === userId) {
      const u = map.get(r.requesterId);
      if (u) incoming.push({ friendshipId: r.id, createdAt: r.createdAt, user: u });
    } else {
      const u = map.get(r.addresseeId);
      if (u) outgoing.push({ friendshipId: r.id, createdAt: r.createdAt, user: u });
    }
  }

  return { incoming, outgoing };
}

export async function getTopFriendsForUser(
  user: Pick<User, "id" | "topFriendsLimit">
): Promise<Array<{ position: number; friend: PublicMemberSummary }>> {
  await ensureDb();
  const limit = [4, 8, 12, 16].includes(user.topFriendsLimit) ? user.topFriendsLimit : 8;

  const rows = await db
    .select({
      position: topFriends.position,
      friend: {
        id: users.id,
        username: users.username,
        displayName: users.displayName,
        avatarUrl: users.avatarUrl,
        location: users.location,
        moodText: users.moodText,
        moodEmoji: users.moodEmoji,
        lastActiveAt: users.lastActiveAt,
        isDefaultFriend: users.isDefaultFriend,
      },
    })
    .from(topFriends)
    .innerJoin(users, eq(topFriends.friendId, users.id))
    .where(eq(topFriends.userId, user.id))
    .orderBy(asc(topFriends.position))
    .limit(limit);

  return rows;
}
