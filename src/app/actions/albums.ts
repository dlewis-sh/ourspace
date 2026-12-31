"use server";

import crypto from "node:crypto";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { and, desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { photoAlbums, photoComments, photos, users } from "@/db/schema";
import { requireUser } from "@/lib/auth";
import { getExtensionForImageMime, MAX_AVATAR_BYTES, storage } from "@/lib/storage";
import type { ActionState } from "./auth";

export async function createAlbumAction(
  _prevState: ActionState,
  formData: FormData
): Promise<ActionState> {
  const user = await requireUser();
  const title = String(formData.get("title") || "").trim();
  const description = String(formData.get("description") || "").trim();

  if (title.length < 2) {
    return { error: "Album title must be at least 2 characters." };
  }

  const now = Date.now();
  const id = crypto.randomUUID();

  await db.insert(photoAlbums).values({
    id,
    userId: user.id,
    title: title.slice(0, 80),
    description: description.slice(0, 500),
    coverPhotoUrl: "",
    createdAt: now,
    updatedAt: now,
  });

  revalidatePath("/albums");
  redirect(`/albums/${id}`);
}

export async function uploadAlbumPhotosAction(
  _prevState: ActionState,
  formData: FormData
): Promise<ActionState> {
  const user = await requireUser();
  const albumId = String(formData.get("albumId") || "");
  const defaultCaption = String(formData.get("caption") || "").trim().slice(0, 300);

  const [album] = await db
    .select()
    .from(photoAlbums)
    .where(and(eq(photoAlbums.id, albumId), eq(photoAlbums.userId, user.id)))
    .limit(1);

  if (!album) {
    return { error: "Album not found or you do not own this album." };
  }

  const files = formData
    .getAll("photos")
    .filter((f): f is File => f instanceof File && f.size > 0);

  if (files.length === 0) {
    return { error: "Please select at least one photo to upload." };
  }
  if (files.length > 10) {
    return { error: "Upload up to 10 photos at a time." };
  }

  const savedUrls: string[] = [];
  const now = Date.now();

  for (const file of files) {
    if (file.size > MAX_AVATAR_BYTES) {
      return { error: `"${file.name}" is larger than 5 MB.` };
    }
    const ext = getExtensionForImageMime(file.type);
    if (!ext) {
      return { error: `"${file.name}" is not a supported image (JPG, PNG, WebP, GIF).` };
    }
    const buf = Buffer.from(await file.arrayBuffer());
    const rel = await storage.save("albums", ext, buf);
    const url = `/api/media/${rel}`;
    savedUrls.push(url);

    await db.insert(photos).values({
      id: crypto.randomUUID(),
      albumId: album.id,
      userId: user.id,
      imageUrl: url,
      caption: defaultCaption,
      createdAt: now,
    });
  }

  await db
    .update(photoAlbums)
    .set({
      coverPhotoUrl: album.coverPhotoUrl || savedUrls[0] || "",
      updatedAt: now,
    })
    .where(eq(photoAlbums.id, album.id));

  revalidatePath(`/albums/${album.id}`);
  revalidatePath("/albums");
  return {
    success: `Uploaded ${savedUrls.length} ${savedUrls.length === 1 ? "photo" : "photos"}!`,
  };
}

export async function updatePhotoCaptionAction(formData: FormData): Promise<void> {
  const user = await requireUser();
  const photoId = String(formData.get("photoId") || "");
  const albumId = String(formData.get("albumId") || "");
  const caption = String(formData.get("caption") || "").trim().slice(0, 300);
  if (!photoId) return;

  await db
    .update(photos)
    .set({ caption })
    .where(and(eq(photos.id, photoId), eq(photos.userId, user.id)));

  if (albumId) revalidatePath(`/albums/${albumId}`);
}

export async function setPhotoAsAvatarAction(formData: FormData): Promise<void> {
  const user = await requireUser();
  const photoId = String(formData.get("photoId") || "");
  const albumId = String(formData.get("albumId") || "");
  if (!photoId) return;

  const [photo] = await db
    .select()
    .from(photos)
    .where(and(eq(photos.id, photoId), eq(photos.userId, user.id)))
    .limit(1);

  if (!photo || !photo.imageUrl.startsWith("/api/media/")) return;

  const rel = photo.imageUrl.slice("/api/media/".length);
  const buf = await storage.read(rel);
  if (!buf) return;

  const ext = rel.split(".").pop() || "jpg";
  const newAvatarRel = await storage.save("avatars", ext, buf);

  if (user.avatarUrl.startsWith("/api/media/")) {
    await storage.remove(user.avatarUrl.slice("/api/media/".length));
  }

  await db
    .update(users)
    .set({ avatarUrl: `/api/media/${newAvatarRel}` })
    .where(eq(users.id, user.id));

  revalidatePath(`/u/${user.username}`);
  revalidatePath("/home");
  revalidatePath("/settings/profile");
  if (albumId) revalidatePath(`/albums/${albumId}`);
}

export async function deletePhotoAction(formData: FormData): Promise<void> {
  const user = await requireUser();
  const photoId = String(formData.get("photoId") || "");
  const albumId = String(formData.get("albumId") || "");
  if (!photoId) return;

  const [photo] = await db.select().from(photos).where(eq(photos.id, photoId)).limit(1);
  if (!photo) return;
  if (photo.userId !== user.id && user.role !== "admin") return;

  if (photo.imageUrl.startsWith("/api/media/")) {
    await storage.remove(photo.imageUrl.slice("/api/media/".length));
  }
  await db.delete(photos).where(eq(photos.id, photo.id));

  // Refresh album cover if deleted photo was the cover
  const [album] = await db
    .select()
    .from(photoAlbums)
    .where(eq(photoAlbums.id, photo.albumId))
    .limit(1);
  if (album && album.coverPhotoUrl === photo.imageUrl) {
    const [nextPhoto] = await db
      .select()
      .from(photos)
      .where(eq(photos.albumId, album.id))
      .orderBy(desc(photos.createdAt))
      .limit(1);
    await db
      .update(photoAlbums)
      .set({ coverPhotoUrl: nextPhoto?.imageUrl || "" })
      .where(eq(photoAlbums.id, album.id));
  }

  revalidatePath("/albums");
  if (albumId) revalidatePath(`/albums/${albumId}`);
}

export async function deleteAlbumAction(formData: FormData): Promise<void> {
  const user = await requireUser();
  const albumId = String(formData.get("albumId") || "");
  if (!albumId) return;

  const [album] = await db
    .select()
    .from(photoAlbums)
    .where(eq(photoAlbums.id, albumId))
    .limit(1);
  if (!album) return;
  if (album.userId !== user.id && user.role !== "admin") return;

  const albumPhotos = await db.select().from(photos).where(eq(photos.albumId, album.id));
  for (const p of albumPhotos) {
    if (p.imageUrl.startsWith("/api/media/")) {
      await storage.remove(p.imageUrl.slice("/api/media/".length));
    }
  }

  await db.delete(photoAlbums).where(eq(photoAlbums.id, album.id));
  revalidatePath("/albums");
  redirect("/albums");
}

export async function postPhotoCommentAction(
  _prevState: ActionState,
  formData: FormData
): Promise<ActionState> {
  const user = await requireUser();
  const photoId = String(formData.get("photoId") || "");
  const albumId = String(formData.get("albumId") || "");
  const body = String(formData.get("body") || "").trim();

  if (!photoId || !body) {
    return { error: "Please write a comment first." };
  }
  if (body.length > 1500) {
    return { error: "Comment is too long (max 1,500 characters)." };
  }

  await db.insert(photoComments).values({
    id: crypto.randomUUID(),
    photoId,
    authorUserId: user.id,
    parentId: null,
    body,
    createdAt: Date.now(),
  });

  if (albumId) revalidatePath(`/albums/${albumId}`);
  return { success: "Comment added!" };
}

export async function deletePhotoCommentAction(formData: FormData): Promise<void> {
  const user = await requireUser();
  const commentId = String(formData.get("commentId") || "");
  const albumId = String(formData.get("albumId") || "");
  if (!commentId) return;

  const [comment] = await db
    .select()
    .from(photoComments)
    .where(eq(photoComments.id, commentId))
    .limit(1);
  if (!comment) return;
  if (comment.authorUserId !== user.id && user.role !== "admin") return;

  await db.delete(photoComments).where(eq(photoComments.id, comment.id));
  if (albumId) revalidatePath(`/albums/${albumId}`);
}
