"use server";

import crypto from "node:crypto";
import { revalidatePath } from "next/cache";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db";
import { statusUpdates, users } from "@/db/schema";
import { requireUser } from "@/lib/auth";
import { getExtensionForImageMime, MAX_AVATAR_BYTES, storage } from "@/lib/storage";
import type { ActionState } from "./auth";

const moodStatusSchema = z.object({
  moodText: z.string().trim().max(32).default("nostalgic"),
  moodEmoji: z.string().trim().max(8).default("✨"),
  statusText: z.string().trim().max(240).default(""),
});

export async function updateMoodStatusAction(
  _prevState: ActionState,
  formData: FormData
): Promise<ActionState> {
  const user = await requireUser();

  const parsed = moodStatusSchema.safeParse({
    moodText: formData.get("moodText") || "nostalgic",
    moodEmoji: formData.get("moodEmoji") || "✨",
    statusText: formData.get("statusText") || "",
  });

  if (!parsed.success) {
    return { error: "Status update is too long (max 240 characters)." };
  }

  const now = Date.now();
  const { moodText, moodEmoji, statusText } = parsed.data;

  await db
    .update(users)
    .set({
      moodText,
      moodEmoji,
      statusText,
      lastActiveAt: now,
    })
    .where(eq(users.id, user.id));

  if (statusText.length > 0) {
    await db.insert(statusUpdates).values({
      id: crypto.randomUUID(),
      userId: user.id,
      content: statusText,
      moodText,
      moodEmoji,
      createdAt: now,
    });
  }

  revalidatePath("/home");
  revalidatePath(`/u/${user.username}`);
  return { success: "Mood & status updated!" };
}

const profileSchema = z.object({
  displayName: z.string().trim().min(1, "Display name is required.").max(40),
  headline: z.string().trim().max(120).default(""),
  gender: z.string().trim().max(30).default(""),
  age: z.string().trim().max(10).default(""),
  location: z.string().trim().max(60).default(""),
  moodText: z.string().trim().max(32).default("nostalgic"),
  moodEmoji: z.string().trim().max(8).default("✨"),
  aboutMe: z.string().trim().max(4000).default(""),
  whoIdLikeToMeet: z.string().trim().max(2000).default(""),
  interestsGeneral: z.string().trim().max(1000).default(""),
  interestsMusic: z.string().trim().max(1000).default(""),
  interestsMovies: z.string().trim().max(1000).default(""),
  interestsTelevision: z.string().trim().max(1000).default(""),
  interestsBooks: z.string().trim().max(1000).default(""),
  interestsHeroes: z.string().trim().max(1000).default(""),
  detailsStatus: z.string().trim().max(40).default(""),
  detailsHereFor: z.string().trim().max(60).default("Friends & Family"),
  detailsHometown: z.string().trim().max(60).default(""),
  detailsZodiac: z.string().trim().max(30).default(""),
  detailsOccupation: z.string().trim().max(60).default(""),
  requireCommentApproval: z.boolean().default(false),
});

export async function updateProfileAction(
  _prevState: ActionState,
  formData: FormData
): Promise<ActionState> {
  const user = await requireUser();

  const parsed = profileSchema.safeParse({
    displayName: formData.get("displayName"),
    headline: formData.get("headline") || "",
    gender: formData.get("gender") || "",
    age: formData.get("age") || "",
    location: formData.get("location") || "",
    moodText: formData.get("moodText") || user.moodText,
    moodEmoji: formData.get("moodEmoji") || user.moodEmoji,
    aboutMe: formData.get("aboutMe") || "",
    whoIdLikeToMeet: formData.get("whoIdLikeToMeet") || "",
    interestsGeneral: formData.get("interestsGeneral") || "",
    interestsMusic: formData.get("interestsMusic") || "",
    interestsMovies: formData.get("interestsMovies") || "",
    interestsTelevision: formData.get("interestsTelevision") || "",
    interestsBooks: formData.get("interestsBooks") || "",
    interestsHeroes: formData.get("interestsHeroes") || "",
    detailsStatus: formData.get("detailsStatus") || "",
    detailsHereFor: formData.get("detailsHereFor") || "Friends & Family",
    detailsHometown: formData.get("detailsHometown") || "",
    detailsZodiac: formData.get("detailsZodiac") || "",
    detailsOccupation: formData.get("detailsOccupation") || "",
    requireCommentApproval: formData.get("requireCommentApproval") === "on",
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message || "Please check your profile fields." };
  }

  let newAvatarUrl = user.avatarUrl;
  const avatarFile = formData.get("avatar");
  if (avatarFile instanceof File && avatarFile.size > 0) {
    if (avatarFile.size > MAX_AVATAR_BYTES) {
      return { error: "Profile photo must be smaller than 5 MB." };
    }
    const ext = getExtensionForImageMime(avatarFile.type);
    if (!ext) {
      return { error: "Please upload a JPG, PNG, WebP, or GIF image." };
    }
    const buffer = Buffer.from(await avatarFile.arrayBuffer());
    const savedRelPath = await storage.save("avatars", ext, buffer);

    // Clean up previous uploaded local avatar if present
    if (user.avatarUrl.startsWith("/api/media/")) {
      const oldRel = user.avatarUrl.slice("/api/media/".length);
      await storage.remove(oldRel);
    }

    newAvatarUrl = `/api/media/${savedRelPath}`;
  }

  await db
    .update(users)
    .set({
      ...parsed.data,
      avatarUrl: newAvatarUrl,
      lastActiveAt: Date.now(),
    })
    .where(eq(users.id, user.id));

  revalidatePath("/home");
  revalidatePath(`/u/${user.username}`);
  revalidatePath("/settings/profile");
  revalidatePath("/browse");

  return { success: "Profile saved! Visit your profile page to see your changes." };
}
