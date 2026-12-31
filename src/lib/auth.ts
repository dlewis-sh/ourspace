import crypto from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { and, count, eq, gt } from "drizzle-orm";
import { db, ensureDb } from "@/db";
import { friendships, sessions, topFriends, users, type User } from "@/db/schema";

export const SESSION_COOKIE_NAME = "ourspace_session";
const SESSION_TTL_MS = 1000 * 60 * 60 * 24 * 30; // 30 days
const ACTIVITY_THROTTLE_MS = 1000 * 60; // update lastActiveAt at most once per minute

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${derived}`;
}

export function verifyPassword(password: string, storedHash: string): boolean {
  const parts = storedHash.split(":");
  if (parts.length !== 2) return false;
  const [salt, keyHex] = parts;
  const derived = crypto.scryptSync(password, salt, 64);
  const storedBuf = Buffer.from(keyHex, "hex");
  if (derived.length !== storedBuf.length) return false;
  return crypto.timingSafeEqual(derived, storedBuf);
}

function sha256(input: string): string {
  return crypto.createHash("sha256").update(input).digest("hex");
}

export function shouldUseSecureCookies(): boolean {
  if (process.env.COOKIE_SECURE === "true") return true;
  if (process.env.COOKIE_SECURE === "false") return false;
  return Boolean(process.env.APP_URL?.startsWith("https://"));
}

export async function createSession(userId: string): Promise<void> {
  await ensureDb();
  const token = crypto.randomBytes(32).toString("hex");
  const tokenHash = sha256(token);
  const now = Date.now();
  const expiresAt = now + SESSION_TTL_MS;

  await db.insert(sessions).values({
    id: crypto.randomUUID(),
    userId,
    tokenHash,
    expiresAt,
    createdAt: now,
  });

  await db.update(users).set({ lastActiveAt: now }).where(eq(users.id, userId));

  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: shouldUseSecureCookies(),
    path: "/",
    expires: new Date(expiresAt),
  });
}

export async function destroySession(): Promise<void> {
  await ensureDb();
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (token) {
    await db.delete(sessions).where(eq(sessions.tokenHash, sha256(token)));
  }
  cookieStore.delete(SESSION_COOKIE_NAME);
}

export async function hasAnyUsers(): Promise<boolean> {
  await ensureDb();
  const [result] = await db.select({ value: count() }).from(users);
  return (result?.value ?? 0) > 0;
}

export async function getCurrentUser(options?: { touchActivity?: boolean }): Promise<User | null> {
  await ensureDb();
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (!token) return null;

  const tokenHash = sha256(token);
  const now = Date.now();

  const rows = await db
    .select({ user: users, sessionId: sessions.id })
    .from(sessions)
    .innerJoin(users, eq(sessions.userId, users.id))
    .where(and(eq(sessions.tokenHash, tokenHash), gt(sessions.expiresAt, now)))
    .limit(1);

  const row = rows[0];
  if (!row) return null;

  if (options?.touchActivity !== false && now - row.user.lastActiveAt > ACTIVITY_THROTTLE_MS) {
    await db.update(users).set({ lastActiveAt: now }).where(eq(users.id, row.user.id));
    return { ...row.user, lastActiveAt: now };
  }

  return row.user;
}

export async function requireUser(): Promise<User> {
  const anyUsers = await hasAnyUsers();
  if (!anyUsers) {
    redirect("/setup");
  }
  const user = await getCurrentUser();
  if (!user) {
    redirect("/login");
  }
  return user;
}

export async function requireAdmin(): Promise<User> {
  const user = await requireUser();
  if (user.role !== "admin") {
    redirect("/home");
  }
  return user;
}

/**
 * Automatically connects a newly registered member with the default "Tom" friend
 * and places Tom at #1 in their Top 8.
 */
export async function connectWithDefaultFriend(newUserId: string): Promise<void> {
  const [defaultFriend] = await db
    .select()
    .from(users)
    .where(eq(users.isDefaultFriend, true))
    .limit(1);

  if (!defaultFriend || defaultFriend.id === newUserId) return;

  const now = Date.now();

  // Add accepted friendship
  await db
    .insert(friendships)
    .values({
      id: crypto.randomUUID(),
      requesterId: defaultFriend.id,
      addresseeId: newUserId,
      status: "accepted",
      createdAt: now,
    })
    .onConflictDoNothing();

  // Put "Tom" at position #1 in the new user's Top 8
  await db
    .insert(topFriends)
    .values({
      id: crypto.randomUUID(),
      userId: newUserId,
      friendId: defaultFriend.id,
      position: 1,
    })
    .onConflictDoNothing();
}

export function generateInviteCode(): string {
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  const bytes = crypto.randomBytes(8);
  let raw = "";
  for (let i = 0; i < 8; i++) {
    raw += alphabet[bytes[i] % alphabet.length];
  }
  return `${raw.slice(0, 4)}-${raw.slice(4)}`;
}
