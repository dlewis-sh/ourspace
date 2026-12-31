"use server";

import crypto from "node:crypto";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { and, eq } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db";
import { announcements, bulletinComments, bulletins } from "@/db/schema";
import { requireAdmin, requireUser } from "@/lib/auth";
import type { ActionState } from "./auth";

const bulletinSchema = z.object({
  title: z.string().trim().min(2, "Please add a bulletin subject.").max(120),
  body: z.string().trim().min(1, "Bulletin message cannot be empty.").max(5000),
  duration: z.enum(["24h", "7d", "30d", "never"]).default("7d"),
  pinned: z.boolean().default(false),
});

export async function createBulletinAction(
  _prevState: ActionState,
  formData: FormData
): Promise<ActionState> {
  const user = await requireUser();

  const parsed = bulletinSchema.safeParse({
    title: formData.get("title"),
    body: formData.get("body"),
    duration: formData.get("duration") || "7d",
    pinned: user.role === "admin" && formData.get("pinned") === "on",
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message || "Invalid bulletin." };
  }

  const now = Date.now();
  const durationMap: Record<string, number | null> = {
    "24h": 1000 * 60 * 60 * 24,
    "7d": 1000 * 60 * 60 * 24 * 7,
    "30d": 1000 * 60 * 60 * 24 * 30,
    never: null,
  };
  const ttl = durationMap[parsed.data.duration];
  const expiresAt = ttl ? now + ttl : null;
  const id = crypto.randomUUID();

  await db.insert(bulletins).values({
    id,
    authorUserId: user.id,
    title: parsed.data.title,
    body: parsed.data.body,
    pinned: parsed.data.pinned,
    expiresAt,
    createdAt: now,
  });

  revalidatePath("/bulletins");
  revalidatePath("/home");
  redirect(`/bulletins/${id}`);
}

export async function deleteBulletinAction(formData: FormData): Promise<void> {
  const user = await requireUser();
  const bulletinId = String(formData.get("bulletinId") || "");
  if (!bulletinId) return;

  const [b] = await db.select().from(bulletins).where(eq(bulletins.id, bulletinId)).limit(1);
  if (!b) return;
  if (b.authorUserId !== user.id && user.role !== "admin") return;

  await db.delete(bulletins).where(eq(bulletins.id, bulletinId));
  revalidatePath("/bulletins");
  revalidatePath("/home");
  redirect("/bulletins");
}

export async function togglePinBulletinAction(formData: FormData): Promise<void> {
  await requireAdmin();
  const bulletinId = String(formData.get("bulletinId") || "");
  const pinned = formData.get("pinned") === "true";
  if (!bulletinId) return;

  await db.update(bulletins).set({ pinned }).where(eq(bulletins.id, bulletinId));
  revalidatePath("/bulletins");
  revalidatePath(`/bulletins/${bulletinId}`);
  revalidatePath("/home");
}

export async function postBulletinCommentAction(
  _prevState: ActionState,
  formData: FormData
): Promise<ActionState> {
  const user = await requireUser();
  const bulletinId = String(formData.get("bulletinId") || "");
  const rawBody = String(formData.get("body") || "").trim();
  const rawParentId = String(formData.get("parentId") || "").trim();

  if (!bulletinId || !rawBody) {
    return { error: "Please write a reply first." };
  }
  if (rawBody.length > 2500) {
    return { error: "Reply is too long (max 2,500 characters)." };
  }

  let resolvedParentId: string | null = null;
  if (rawParentId) {
    const [parent] = await db
      .select()
      .from(bulletinComments)
      .where(
        and(eq(bulletinComments.id, rawParentId), eq(bulletinComments.bulletinId, bulletinId))
      )
      .limit(1);
    if (parent) {
      resolvedParentId = parent.parentId ?? parent.id;
    }
  }

  await db.insert(bulletinComments).values({
    id: crypto.randomUUID(),
    bulletinId,
    authorUserId: user.id,
    parentId: resolvedParentId,
    body: rawBody,
    createdAt: Date.now(),
  });

  revalidatePath(`/bulletins/${bulletinId}`);
  revalidatePath("/bulletins");
  return { success: "Reply posted!" };
}

export async function deleteBulletinCommentAction(formData: FormData): Promise<void> {
  const user = await requireUser();
  const commentId = String(formData.get("commentId") || "");
  const bulletinId = String(formData.get("bulletinId") || "");
  if (!commentId) return;

  const [comment] = await db
    .select()
    .from(bulletinComments)
    .where(eq(bulletinComments.id, commentId))
    .limit(1);
  if (!comment) return;

  if (comment.authorUserId !== user.id && user.role !== "admin") return;

  await db.delete(bulletinComments).where(eq(bulletinComments.parentId, comment.id));
  await db.delete(bulletinComments).where(eq(bulletinComments.id, comment.id));

  if (bulletinId) revalidatePath(`/bulletins/${bulletinId}`);
  revalidatePath("/bulletins");
}

const announcementSchema = z.object({
  title: z.string().trim().min(1, "Announcement title is required.").max(120),
  body: z.string().trim().min(1, "Announcement message is required.").max(2000),
  active: z.boolean().default(true),
});

export async function saveAnnouncementAction(
  _prevState: ActionState,
  formData: FormData
): Promise<ActionState> {
  const admin = await requireAdmin();
  const id = String(formData.get("announcementId") || "").trim();

  const parsed = announcementSchema.safeParse({
    title: formData.get("title"),
    body: formData.get("body"),
    active: formData.get("active") === "on",
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message || "Invalid announcement." };
  }

  const now = Date.now();
  if (id) {
    await db
      .update(announcements)
      .set({
        title: parsed.data.title,
        body: parsed.data.body,
        active: parsed.data.active,
        updatedAt: now,
      })
      .where(eq(announcements.id, id));
  } else {
    // Deactivate any older announcements so the newest one is cleanly featured
    if (parsed.data.active) {
      await db.update(announcements).set({ active: false });
    }
    await db.insert(announcements).values({
      id: crypto.randomUUID(),
      title: parsed.data.title,
      body: parsed.data.body,
      active: parsed.data.active,
      createdByUserId: admin.id,
      updatedAt: now,
      createdAt: now,
    });
  }

  revalidatePath("/home");
  revalidatePath("/admin/users");
  return { success: "Family Announcement saved!" };
}
