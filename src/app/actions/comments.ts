"use server";

import crypto from "node:crypto";
import { revalidatePath } from "next/cache";
import { and, eq } from "drizzle-orm";
import { db } from "@/db";
import { profileComments, users } from "@/db/schema";
import { requireUser } from "@/lib/auth";
import { getStickerByCode } from "@/lib/stickers";
import { getExtensionForImageMime, MAX_AVATAR_BYTES, storage } from "@/lib/storage";
import type { ActionState } from "./auth";

export async function postProfileCommentAction(
  _prevState: ActionState,
  formData: FormData
): Promise<ActionState> {
  const viewer = await requireUser();

  const profileUserId = String(formData.get("profileUserId") || "");
  const profileUsername = String(formData.get("profileUsername") || "");
  const rawBody = String(formData.get("body") || "").trim();
  const rawSticker = String(formData.get("stickerCode") || "").trim();
  const rawParentId = String(formData.get("parentId") || "").trim();

  if (!profileUserId) {
    return { error: "Missing profile target." };
  }

  const [targetUser] = await db
    .select()
    .from(users)
    .where(eq(users.id, profileUserId))
    .limit(1);

  if (!targetUser) {
    return { error: "That profile no longer exists." };
  }

  const validSticker = getStickerByCode(rawSticker)?.code ?? "";

  let imageUrl = "";
  const imageFile = formData.get("image");
  if (imageFile instanceof File && imageFile.size > 0) {
    if (imageFile.size > MAX_AVATAR_BYTES) {
      return { error: "Attached photo must be under 5 MB." };
    }
    const ext = getExtensionForImageMime(imageFile.type);
    if (!ext) {
      return { error: "Only JPG, PNG, WebP, and GIF images are allowed." };
    }
    const buffer = Buffer.from(await imageFile.arrayBuffer());
    const relPath = await storage.save("comments", ext, buffer);
    imageUrl = `/api/media/${relPath}`;
  }

  if (!rawBody && !validSticker && !imageUrl) {
    return { error: "Write a comment, pick a 2006 sticker, or attach a photo!" };
  }

  if (rawBody.length > 2500) {
    return { error: "Comment is too long (max 2,500 characters)." };
  }

  let resolvedParentId: string | null = null;
  if (rawParentId) {
    const [parent] = await db
      .select()
      .from(profileComments)
      .where(
        and(
          eq(profileComments.id, rawParentId),
          eq(profileComments.profileUserId, targetUser.id)
        )
      )
      .limit(1);
    if (parent) {
      // Keep threads clean at 1 reply level (replying to a reply attaches to root comment)
      resolvedParentId = parent.parentId ?? parent.id;
    }
  }

  const isOwnWall = viewer.id === targetUser.id;
  const approved = isOwnWall || !targetUser.requireCommentApproval;

  await db.insert(profileComments).values({
    id: crypto.randomUUID(),
    profileUserId: targetUser.id,
    authorUserId: viewer.id,
    parentId: resolvedParentId,
    body: rawBody,
    stickerCode: validSticker,
    imageUrl,
    approved,
    createdAt: Date.now(),
  });

  revalidatePath(`/u/${profileUsername || targetUser.username}`);
  revalidatePath("/home");

  return {
    success: approved
      ? resolvedParentId
        ? "Reply posted!"
        : "Comment posted to wall!"
      : "Comment submitted! It will appear once approved by the profile owner.",
  };
}

export async function approveProfileCommentAction(formData: FormData): Promise<void> {
  const viewer = await requireUser();
  const commentId = String(formData.get("commentId") || "");
  const profileUsername = String(formData.get("profileUsername") || "");
  if (!commentId) return;

  await db
    .update(profileComments)
    .set({ approved: true })
    .where(
      and(eq(profileComments.id, commentId), eq(profileComments.profileUserId, viewer.id))
    );

  if (profileUsername) revalidatePath(`/u/${profileUsername}`);
  revalidatePath("/home");
}

export async function deleteProfileCommentAction(formData: FormData): Promise<void> {
  const viewer = await requireUser();
  const commentId = String(formData.get("commentId") || "");
  const profileUsername = String(formData.get("profileUsername") || "");
  if (!commentId) return;

  const [comment] = await db
    .select()
    .from(profileComments)
    .where(eq(profileComments.id, commentId))
    .limit(1);

  if (!comment) return;

  const canDelete =
    viewer.role === "admin" ||
    comment.authorUserId === viewer.id ||
    comment.profileUserId === viewer.id;
  if (!canDelete) return;

  // Delete child replies first
  const children = await db
    .select()
    .from(profileComments)
    .where(eq(profileComments.parentId, comment.id));

  for (const child of children) {
    if (child.imageUrl.startsWith("/api/media/")) {
      await storage.remove(child.imageUrl.slice("/api/media/".length));
    }
  }
  await db.delete(profileComments).where(eq(profileComments.parentId, comment.id));

  if (comment.imageUrl.startsWith("/api/media/")) {
    await storage.remove(comment.imageUrl.slice("/api/media/".length));
  }
  await db.delete(profileComments).where(eq(profileComments.id, comment.id));

  if (profileUsername) revalidatePath(`/u/${profileUsername}`);
  revalidatePath("/home");
}
