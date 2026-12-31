"use server";

import crypto from "node:crypto";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { and, eq } from "drizzle-orm";
import { db } from "@/db";
import { groupMembers, groupPosts, groups } from "@/db/schema";
import { requireUser } from "@/lib/auth";
import type { ActionState } from "./auth";

function makeSlug(name: string): string {
  const base = name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 36);
  return base || `group-${crypto.randomBytes(3).toString("hex")}`;
}

export async function createGroupAction(
  _prevState: ActionState,
  formData: FormData
): Promise<ActionState> {
  const user = await requireUser();
  const name = String(formData.get("name") || "").trim();
  const description = String(formData.get("description") || "").trim();
  const category = String(formData.get("category") || "Family & Friends").trim();
  const iconEmoji = String(formData.get("iconEmoji") || "🏡").trim().slice(0, 6) || "🏡";

  if (name.length < 2) {
    return { error: "Group name must be at least 2 characters." };
  }

  let slug = makeSlug(name);
  const [exists] = await db.select({ id: groups.id }).from(groups).where(eq(groups.slug, slug)).limit(1);
  if (exists) {
    slug = `${slug}-${crypto.randomBytes(2).toString("hex")}`;
  }

  const now = Date.now();
  const id = crypto.randomUUID();

  await db.insert(groups).values({
    id,
    slug,
    name: name.slice(0, 80),
    description: description.slice(0, 500),
    category: category.slice(0, 40),
    iconEmoji,
    createdByUserId: user.id,
    createdAt: now,
  });

  await db.insert(groupMembers).values({
    id: crypto.randomUUID(),
    groupId: id,
    userId: user.id,
    role: "owner",
    joinedAt: now,
  });

  revalidatePath("/groups");
  redirect(`/groups/${slug}`);
}

export async function joinGroupAction(formData: FormData): Promise<void> {
  const user = await requireUser();
  const groupId = String(formData.get("groupId") || "");
  const slug = String(formData.get("slug") || "");
  if (!groupId) return;

  await db
    .insert(groupMembers)
    .values({
      id: crypto.randomUUID(),
      groupId,
      userId: user.id,
      role: "member",
      joinedAt: Date.now(),
    })
    .onConflictDoNothing();

  revalidatePath("/groups");
  if (slug) revalidatePath(`/groups/${slug}`);
}

export async function leaveGroupAction(formData: FormData): Promise<void> {
  const user = await requireUser();
  const groupId = String(formData.get("groupId") || "");
  const slug = String(formData.get("slug") || "");
  if (!groupId) return;

  await db
    .delete(groupMembers)
    .where(and(eq(groupMembers.groupId, groupId), eq(groupMembers.userId, user.id)));

  revalidatePath("/groups");
  if (slug) revalidatePath(`/groups/${slug}`);
}

export async function deleteGroupAction(formData: FormData): Promise<void> {
  const user = await requireUser();
  const groupId = String(formData.get("groupId") || "");
  if (!groupId) return;

  const [g] = await db.select().from(groups).where(eq(groups.id, groupId)).limit(1);
  if (!g) return;
  if (g.createdByUserId !== user.id && user.role !== "admin") return;

  await db.delete(groups).where(eq(groups.id, g.id));
  revalidatePath("/groups");
  redirect("/groups");
}

export async function postGroupMessageAction(
  _prevState: ActionState,
  formData: FormData
): Promise<ActionState> {
  const user = await requireUser();
  const groupId = String(formData.get("groupId") || "");
  const slug = String(formData.get("slug") || "");
  const body = String(formData.get("body") || "").trim();
  const rawParentId = String(formData.get("parentId") || "").trim();

  if (!groupId || !body) {
    return { error: "Please write a message first." };
  }
  if (body.length > 2500) {
    return { error: "Message is too long (max 2,500 characters)." };
  }

  // Auto-join user if they post directly to a family group
  await db
    .insert(groupMembers)
    .values({
      id: crypto.randomUUID(),
      groupId,
      userId: user.id,
      role: "member",
      joinedAt: Date.now(),
    })
    .onConflictDoNothing();

  let resolvedParentId: string | null = null;
  if (rawParentId) {
    const [parent] = await db
      .select()
      .from(groupPosts)
      .where(and(eq(groupPosts.id, rawParentId), eq(groupPosts.groupId, groupId)))
      .limit(1);
    if (parent) {
      resolvedParentId = parent.parentId ?? parent.id;
    }
  }

  await db.insert(groupPosts).values({
    id: crypto.randomUUID(),
    groupId,
    authorUserId: user.id,
    parentId: resolvedParentId,
    body,
    createdAt: Date.now(),
  });

  if (slug) revalidatePath(`/groups/${slug}`);
  revalidatePath("/groups");
  return { success: "Posted to group!" };
}

export async function deleteGroupPostAction(formData: FormData): Promise<void> {
  const user = await requireUser();
  const postId = String(formData.get("postId") || "");
  const slug = String(formData.get("slug") || "");
  if (!postId) return;

  const [post] = await db.select().from(groupPosts).where(eq(groupPosts.id, postId)).limit(1);
  if (!post) return;
  if (post.authorUserId !== user.id && user.role !== "admin") return;

  await db.delete(groupPosts).where(eq(groupPosts.parentId, post.id));
  await db.delete(groupPosts).where(eq(groupPosts.id, post.id));
  if (slug) revalidatePath(`/groups/${slug}`);
}
