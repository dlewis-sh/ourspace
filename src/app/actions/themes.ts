"use server";

import crypto from "node:crypto";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { eq, sql } from "drizzle-orm";
import { db } from "@/db";
import { layoutComments, sharedLayouts, users } from "@/db/schema";
import { requireUser } from "@/lib/auth";
import { getExtensionForImageMime, MAX_AVATAR_BYTES, storage } from "@/lib/storage";
import { DEFAULT_THEME_CONFIG, parseProfileTheme } from "@/lib/themes";
import type { ActionState } from "./auth";

export async function saveProfileThemeAction(
  _prevState: ActionState,
  formData: FormData
): Promise<ActionState> {
  const user = await requireUser();

  const rawThemeJson = String(formData.get("themeJson") || "");
  const customCss = String(formData.get("customCss") || "").slice(0, 12_000);
  const customHtmlBanner = String(formData.get("customHtmlBanner") || "").slice(0, 3000);
  const removeWallpaper = formData.get("removeWallpaper") === "true";

  const parsed = parseProfileTheme(rawThemeJson);
  const previousTheme = parseProfileTheme(user.themeJson);

  let wallpaperUrl = removeWallpaper ? "" : parsed.wallpaperUrl || previousTheme.wallpaperUrl;

  const wallpaperFile = formData.get("wallpaper");
  if (wallpaperFile instanceof File && wallpaperFile.size > 0) {
    if (wallpaperFile.size > MAX_AVATAR_BYTES) {
      return { error: "Custom wallpaper image must be under 5 MB." };
    }
    const ext = getExtensionForImageMime(wallpaperFile.type);
    if (!ext) {
      return { error: "Wallpaper must be JPG, PNG, WebP, or GIF." };
    }
    const buffer = Buffer.from(await wallpaperFile.arrayBuffer());
    const rel = await storage.save("wallpapers", ext, buffer);
    if (previousTheme.wallpaperUrl.startsWith("/api/media/")) {
      await storage.remove(previousTheme.wallpaperUrl.slice("/api/media/".length));
    }
    wallpaperUrl = `/api/media/${rel}`;
  } else if (removeWallpaper && previousTheme.wallpaperUrl.startsWith("/api/media/")) {
    await storage.remove(previousTheme.wallpaperUrl.slice("/api/media/".length));
  }

  const finalTheme = {
    ...parsed,
    wallpaperUrl,
  };

  await db
    .update(users)
    .set({
      themeJson: JSON.stringify(finalTheme),
      customCss,
      customHtmlBanner,
    })
    .where(eq(users.id, user.id));

  revalidatePath("/settings/theme");
  revalidatePath("/home");
  revalidatePath(`/u/${user.username}`);
  return { success: "Profile theme saved! Visit your profile to admire your new look." };
}

export async function resetProfileThemeAction(): Promise<void> {
  const user = await requireUser();
  const prev = parseProfileTheme(user.themeJson);
  if (prev.wallpaperUrl.startsWith("/api/media/")) {
    await storage.remove(prev.wallpaperUrl.slice("/api/media/".length));
  }

  await db
    .update(users)
    .set({
      themeJson: JSON.stringify(DEFAULT_THEME_CONFIG),
      customCss: "",
      customHtmlBanner: "",
    })
    .where(eq(users.id, user.id));

  revalidatePath("/settings/theme");
  revalidatePath("/home");
  revalidatePath(`/u/${user.username}`);
}

export async function togglePlainViewDefaultAction(
  enabled: boolean
): Promise<{ ok: boolean }> {
  const user = await requireUser();
  await db
    .update(users)
    .set({ plainViewDefault: enabled })
    .where(eq(users.id, user.id));

  revalidatePath("/settings/theme");
  revalidatePath(`/u/${user.username}`);
  return { ok: true };
}

export async function publishSharedLayoutAction(
  _prevState: ActionState,
  formData: FormData
): Promise<ActionState> {
  const user = await requireUser();
  const title = String(formData.get("title") || "").trim();
  const description = String(formData.get("description") || "").trim();
  const rawThemeJson = String(formData.get("themeJson") || user.themeJson || "");
  const customCss = String(formData.get("customCss") ?? user.customCss ?? "").slice(0, 12_000);
  const customHtmlBanner = String(
    formData.get("customHtmlBanner") ?? user.customHtmlBanner ?? ""
  ).slice(0, 3000);

  if (title.length < 2) {
    return { error: "Give your layout a fun title (at least 2 characters)." };
  }

  const parsed = parseProfileTheme(rawThemeJson);
  const now = Date.now();
  const id = crypto.randomUUID();

  await db.insert(sharedLayouts).values({
    id,
    authorUserId: user.id,
    title: title.slice(0, 80),
    description: description.slice(0, 400),
    themeJson: JSON.stringify(parsed),
    customCss,
    customHtmlBanner,
    usesCount: 0,
    createdAt: now,
    updatedAt: now,
  });

  revalidatePath("/layouts");
  redirect(`/layouts/${id}`);
}

export async function applySharedLayoutAction(formData: FormData): Promise<void> {
  const user = await requireUser();
  const layoutId = String(formData.get("layoutId") || "");
  if (!layoutId) return;

  const [layout] = await db
    .select()
    .from(sharedLayouts)
    .where(eq(sharedLayouts.id, layoutId))
    .limit(1);

  if (!layout) return;

  await db
    .update(users)
    .set({
      themeJson: layout.themeJson,
      customCss: layout.customCss,
      customHtmlBanner: layout.customHtmlBanner,
    })
    .where(eq(users.id, user.id));

  await db
    .update(sharedLayouts)
    .set({ usesCount: sql`${sharedLayouts.usesCount} + 1` })
    .where(eq(sharedLayouts.id, layout.id));

  revalidatePath("/layouts");
  revalidatePath(`/layouts/${layout.id}`);
  revalidatePath("/settings/theme");
  revalidatePath("/home");
  revalidatePath(`/u/${user.username}`);
  redirect(`/u/${user.username}`);
}

export async function deleteSharedLayoutAction(formData: FormData): Promise<void> {
  const user = await requireUser();
  const layoutId = String(formData.get("layoutId") || "");
  if (!layoutId) return;

  const [layout] = await db
    .select()
    .from(sharedLayouts)
    .where(eq(sharedLayouts.id, layoutId))
    .limit(1);

  if (!layout) return;
  if (layout.authorUserId !== user.id && user.role !== "admin") return;

  await db.delete(sharedLayouts).where(eq(sharedLayouts.id, layout.id));
  revalidatePath("/layouts");
  redirect("/layouts");
}

export async function postLayoutCommentAction(
  _prevState: ActionState,
  formData: FormData
): Promise<ActionState> {
  const user = await requireUser();
  const layoutId = String(formData.get("layoutId") || "");
  const body = String(formData.get("body") || "").trim();

  if (!layoutId || !body) {
    return { error: "Please write a comment first." };
  }
  if (body.length > 1500) {
    return { error: "Comment is too long (max 1,500 characters)." };
  }

  await db.insert(layoutComments).values({
    id: crypto.randomUUID(),
    layoutId,
    authorUserId: user.id,
    body,
    createdAt: Date.now(),
  });

  revalidatePath(`/layouts/${layoutId}`);
  return { success: "Comment posted!" };
}

export async function deleteLayoutCommentAction(formData: FormData): Promise<void> {
  const user = await requireUser();
  const commentId = String(formData.get("commentId") || "");
  const layoutId = String(formData.get("layoutId") || "");
  if (!commentId) return;

  const [comment] = await db
    .select()
    .from(layoutComments)
    .where(eq(layoutComments.id, commentId))
    .limit(1);

  if (!comment) return;
  if (comment.authorUserId !== user.id && user.role !== "admin") return;

  await db.delete(layoutComments).where(eq(layoutComments.id, comment.id));
  if (layoutId) revalidatePath(`/layouts/${layoutId}`);
}
