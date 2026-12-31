"use server";

import crypto from "node:crypto";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { eq, sql } from "drizzle-orm";
import { z } from "zod";
import { db, ensureDb } from "@/db";
import { invites, statusUpdates, users } from "@/db/schema";
import {
  connectWithDefaultFriend,
  createSession,
  destroySession,
  generateInviteCode,
  hasAnyUsers,
  hashPassword,
  requireAdmin,
  verifyPassword,
} from "@/lib/auth";
import { getInitialsAvatarDataUrl } from "@/lib/format";
import { seedDemoFriends } from "@/lib/seed-demo";

export interface ActionState {
  error?: string;
  success?: string;
}

const usernameSchema = z
  .string()
  .trim()
  .toLowerCase()
  .min(3, "Username must be at least 3 characters.")
  .max(24, "Username must be at most 24 characters.")
  .regex(/^[a-z0-9_-]+$/, "Username can only use letters, numbers, underscores, and dashes.");

const setupSchema = z.object({
  displayName: z.string().trim().min(1, "Display name is required.").max(40),
  username: usernameSchema,
  email: z.string().trim().toLowerCase().email("Please enter a valid email address."),
  password: z.string().min(6, "Password must be at least 6 characters.").max(128),
  location: z.string().trim().max(60).optional().default(""),
  headline: z.string().trim().max(100).optional().default("Welcome to OurSpace!"),
  seedDemo: z.boolean().optional().default(true),
});

export async function setupFounderAction(
  _prevState: ActionState,
  formData: FormData
): Promise<ActionState> {
  await ensureDb();
  if (await hasAnyUsers()) {
    redirect("/login");
  }

  const parsed = setupSchema.safeParse({
    displayName: formData.get("displayName"),
    username: formData.get("username"),
    email: formData.get("email"),
    password: formData.get("password"),
    location: formData.get("location") || "",
    headline: formData.get("headline") || "Welcome to OurSpace!",
    seedDemo: formData.get("seedDemo") === "on",
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message || "Please check your inputs." };
  }

  const { displayName, username, email, password, location, headline, seedDemo } = parsed.data;
  const now = Date.now();
  const userId = crypto.randomUUID();

  await db.insert(users).values({
    id: userId,
    username,
    email,
    passwordHash: hashPassword(password),
    role: "admin",
    displayName,
    headline,
    avatarUrl: getInitialsAvatarDataUrl(displayName, "#003399"),
    location,
    moodText: "excited",
    moodEmoji: "🚀",
    statusText: "Just launched OurSpace for friends & family!",
    aboutMe: `Hey everyone! I'm ${displayName} — your automatic first friend (just like Tom in 2006!). Feel free to customize your profile, post a status update, and say hello!`,
    whoIdLikeToMeet: "All my favorite friends and family!",
    interestsGeneral: "Hanging out with friends & family, nostalgic 2006 internet vibes",
    detailsHereFor: "Friends & Family",
    isDefaultFriend: true,
    profileViews: 1,
    lastActiveAt: now,
    createdAt: now,
  });

  await db.insert(statusUpdates).values({
    id: crypto.randomUUID(),
    userId,
    content: "Just launched OurSpace for friends & family! Welcome aboard ✨",
    moodText: "excited",
    moodEmoji: "🚀",
    createdAt: now,
  });

  // Create one ready-to-share initial family invite code
  await db.insert(invites).values({
    id: crypto.randomUUID(),
    code: generateInviteCode(),
    label: "Friends & Family Welcome Link",
    createdByUserId: userId,
    maxUses: 10,
    usesCount: 0,
    revoked: false,
    expiresAt: null,
    createdAt: now,
  });

  if (seedDemo) {
    await seedDemoFriends(userId);
  }

  await createSession(userId);
  redirect("/home");
}

const loginSchema = z.object({
  identifier: z.string().trim().min(1, "Enter your email or username."),
  password: z.string().min(1, "Enter your password."),
});

export async function loginAction(
  _prevState: ActionState,
  formData: FormData
): Promise<ActionState> {
  await ensureDb();
  const parsed = loginSchema.safeParse({
    identifier: formData.get("identifier"),
    password: formData.get("password"),
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message || "Invalid login details." };
  }

  const identifier = parsed.data.identifier.toLowerCase();
  const [user] = await db
    .select()
    .from(users)
    .where(identifier.includes("@") ? eq(users.email, identifier) : eq(users.username, identifier))
    .limit(1);

  if (!user) {
    return { error: "Incorrect email/username or password." };
  }
  if (!user.passwordHash) {
    return {
      error:
        "This account uses third-party login (Google/GitHub/Discord). Sign in with your provider below or ask the admin for a reset link.",
    };
  }
  if (!verifyPassword(parsed.data.password, user.passwordHash)) {
    return { error: "Incorrect email/username or password." };
  }

  await createSession(user.id);
  redirect("/home");
}

export async function logoutAction(): Promise<void> {
  await destroySession();
  redirect("/login");
}

const inviteRegisterSchema = z.object({
  code: z.string().trim().toUpperCase().min(1, "Invite code is required."),
  displayName: z.string().trim().min(1, "Display name is required.").max(40),
  username: usernameSchema,
  email: z.string().trim().toLowerCase().email("Please enter a valid email address."),
  password: z.string().min(6, "Password must be at least 6 characters.").max(128),
  location: z.string().trim().max(60).optional().default(""),
});

export async function registerWithInviteAction(
  _prevState: ActionState,
  formData: FormData
): Promise<ActionState> {
  await ensureDb();
  const parsed = inviteRegisterSchema.safeParse({
    code: formData.get("code"),
    displayName: formData.get("displayName"),
    username: formData.get("username"),
    email: formData.get("email"),
    password: formData.get("password"),
    location: formData.get("location") || "",
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message || "Please check your registration details." };
  }

  const { code, displayName, username, email, password, location } = parsed.data;
  const now = Date.now();

  const [invite] = await db.select().from(invites).where(eq(invites.code, code)).limit(1);
  if (!invite || invite.revoked) {
    return { error: "That invite link is invalid or has been revoked." };
  }
  if (invite.expiresAt && invite.expiresAt < now) {
    return { error: "That invite link has expired." };
  }
  if (invite.maxUses !== null && invite.usesCount >= invite.maxUses) {
    return { error: "That invite link has already reached its maximum uses." };
  }

  const [existingUsername] = await db
    .select({ id: users.id })
    .from(users)
    .where(eq(users.username, username))
    .limit(1);
  if (existingUsername) {
    return { error: "That username is already taken. Try another!" };
  }

  const [existingEmail] = await db
    .select({ id: users.id })
    .from(users)
    .where(eq(users.email, email))
    .limit(1);
  if (existingEmail) {
    return { error: "An account with that email already exists." };
  }

  const userId = crypto.randomUUID();
  await db.insert(users).values({
    id: userId,
    username,
    email,
    passwordHash: hashPassword(password),
    role: "member",
    displayName,
    headline: "New to OurSpace!",
    avatarUrl: getInitialsAvatarDataUrl(displayName, "#6699CC"),
    location,
    moodText: "excited",
    moodEmoji: "✨",
    statusText: "Just joined OurSpace!",
    aboutMe: "",
    whoIdLikeToMeet: "",
    detailsHereFor: "Friends & Family",
    isDefaultFriend: false,
    profileViews: 1,
    lastActiveAt: now,
    createdAt: now,
  });

  await db
    .update(invites)
    .set({ usesCount: sql`${invites.usesCount} + 1` })
    .where(eq(invites.id, invite.id));

  await db.insert(statusUpdates).values({
    id: crypto.randomUUID(),
    userId,
    content: "Just joined OurSpace! Say hi 👋",
    moodText: "excited",
    moodEmoji: "✨",
    createdAt: now,
  });

  await connectWithDefaultFriend(userId);
  await createSession(userId);
  redirect("/home");
}

const createInviteSchema = z.object({
  label: z.string().trim().max(80).default(""),
  maxUses: z.string().optional().default("1"),
  expiresInDays: z.string().optional().default("14"),
});

export async function createInviteAction(
  _prevState: ActionState,
  formData: FormData
): Promise<ActionState> {
  const admin = await requireAdmin();
  const parsed = createInviteSchema.safeParse({
    label: formData.get("label") || "",
    maxUses: formData.get("maxUses") || "1",
    expiresInDays: formData.get("expiresInDays") || "14",
  });

  if (!parsed.success) {
    return { error: "Invalid invite settings." };
  }

  const maxUsesNum =
    parsed.data.maxUses === "unlimited" ? null : Math.max(1, Number(parsed.data.maxUses) || 1);
  const daysNum =
    parsed.data.expiresInDays === "never" ? null : Math.max(1, Number(parsed.data.expiresInDays) || 14);

  const now = Date.now();
  const expiresAt = daysNum ? now + daysNum * 24 * 60 * 60 * 1000 : null;
  const code = generateInviteCode();

  await db.insert(invites).values({
    id: crypto.randomUUID(),
    code,
    label: parsed.data.label || "Invite Link",
    createdByUserId: admin.id,
    maxUses: maxUsesNum,
    usesCount: 0,
    revoked: false,
    expiresAt,
    createdAt: now,
  });

  revalidatePath("/admin/invites");
  return { success: `Created invite code ${code}!` };
}

export async function toggleRevokeInviteAction(formData: FormData): Promise<void> {
  await requireAdmin();
  const inviteId = String(formData.get("inviteId") || "");
  const revoke = formData.get("revoke") === "true";
  if (!inviteId) return;

  await db.update(invites).set({ revoked: revoke }).where(eq(invites.id, inviteId));
  revalidatePath("/admin/invites");
}
