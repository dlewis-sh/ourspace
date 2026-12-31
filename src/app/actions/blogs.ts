"use server";

import crypto from "node:crypto";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { and, eq } from "drizzle-orm";
import { db } from "@/db";
import { blogComments, blogPosts } from "@/db/schema";
import { requireUser } from "@/lib/auth";
import { BLOG_CATEGORIES } from "@/lib/blogs";
import { sanitizeClassicHtml } from "@/lib/sanitize";
import type { ActionState } from "./auth";

export async function saveBlogPostAction(
  _prevState: ActionState,
  formData: FormData
): Promise<ActionState> {
  const user = await requireUser();
  const postId = String(formData.get("postId") || "").trim();
  const title = String(formData.get("title") || "").trim();
  const rawCategory = String(formData.get("category") || "Life Updates").trim();
  const rawBody = String(formData.get("bodyHtml") || "").trim();
  const currentlyListening = String(formData.get("currentlyListening") || "").trim().slice(0, 120);
  const currentlyMood = String(formData.get("currentlyMood") || "").trim().slice(0, 80);
  const currentlyDrinking = String(formData.get("currentlyDrinking") || "").trim().slice(0, 80);
  const rawVisibility = String(formData.get("visibility") || "everyone");

  if (title.length < 2) {
    return { error: "Please enter a blog entry title (at least 2 characters)." };
  }
  const cleanBody = sanitizeClassicHtml(rawBody);
  if (!cleanBody) {
    return { error: "Blog entry body cannot be empty." };
  }

  const category = (BLOG_CATEGORIES as readonly string[]).includes(rawCategory)
    ? rawCategory
    : "Life Updates";
  const visibility: "everyone" | "friends" | "draft" =
    rawVisibility === "friends" || rawVisibility === "draft" ? rawVisibility : "everyone";

  const now = Date.now();
  let targetId = postId;

  if (postId) {
    const [existing] = await db
      .select()
      .from(blogPosts)
      .where(and(eq(blogPosts.id, postId), eq(blogPosts.authorUserId, user.id)))
      .limit(1);
    if (!existing) {
      return { error: "Blog post not found or you do not own it." };
    }
    await db
      .update(blogPosts)
      .set({
        title: title.slice(0, 140),
        category,
        bodyHtml: cleanBody,
        currentlyListening,
        currentlyMood,
        currentlyDrinking,
        visibility,
        updatedAt: now,
      })
      .where(eq(blogPosts.id, postId));
  } else {
    targetId = crypto.randomUUID();
    await db.insert(blogPosts).values({
      id: targetId,
      authorUserId: user.id,
      title: title.slice(0, 140),
      category,
      bodyHtml: cleanBody,
      currentlyListening,
      currentlyMood,
      currentlyDrinking,
      visibility,
      createdAt: now,
      updatedAt: now,
    });
  }

  revalidatePath("/blogs");
  revalidatePath(`/blogs/${targetId}`);
  revalidatePath(`/u/${user.username}`);
  redirect(`/blogs/${targetId}`);
}

export async function deleteBlogPostAction(formData: FormData): Promise<void> {
  const user = await requireUser();
  const postId = String(formData.get("postId") || "");
  if (!postId) return;

  const [post] = await db.select().from(blogPosts).where(eq(blogPosts.id, postId)).limit(1);
  if (!post) return;
  if (post.authorUserId !== user.id && user.role !== "admin") return;

  await db.delete(blogPosts).where(eq(blogPosts.id, post.id));
  revalidatePath("/blogs");
  revalidatePath(`/u/${user.username}`);
  redirect("/blogs");
}

export async function postBlogCommentAction(
  _prevState: ActionState,
  formData: FormData
): Promise<ActionState> {
  const user = await requireUser();
  const postId = String(formData.get("postId") || "");
  const rawBody = String(formData.get("body") || "").trim();
  const rawParentId = String(formData.get("parentId") || "").trim();

  if (!postId || !rawBody) {
    return { error: "Write a comment first." };
  }
  if (rawBody.length > 2500) {
    return { error: "Comment is too long (max 2,500 characters)." };
  }

  let resolvedParentId: string | null = null;
  if (rawParentId) {
    const [parent] = await db
      .select()
      .from(blogComments)
      .where(and(eq(blogComments.id, rawParentId), eq(blogComments.postId, postId)))
      .limit(1);
    if (parent) {
      resolvedParentId = parent.parentId ?? parent.id;
    }
  }

  await db.insert(blogComments).values({
    id: crypto.randomUUID(),
    postId,
    authorUserId: user.id,
    parentId: resolvedParentId,
    body: rawBody,
    createdAt: Date.now(),
  });

  revalidatePath(`/blogs/${postId}`);
  return { success: "Comment posted!" };
}

export async function deleteBlogCommentAction(formData: FormData): Promise<void> {
  const user = await requireUser();
  const commentId = String(formData.get("commentId") || "");
  const postId = String(formData.get("postId") || "");
  if (!commentId) return;

  const [comment] = await db
    .select()
    .from(blogComments)
    .where(eq(blogComments.id, commentId))
    .limit(1);
  if (!comment) return;
  if (comment.authorUserId !== user.id && user.role !== "admin") return;

  await db.delete(blogComments).where(eq(blogComments.parentId, comment.id));
  await db.delete(blogComments).where(eq(blogComments.id, comment.id));
  if (postId) revalidatePath(`/blogs/${postId}`);
}
