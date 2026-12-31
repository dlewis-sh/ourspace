"use server";

import crypto from "node:crypto";
import path from "node:path";
import { revalidatePath } from "next/cache";
import { and, asc, count, eq } from "drizzle-orm";
import { db } from "@/db";
import { profileTracks, users } from "@/db/schema";
import { requireUser } from "@/lib/auth";
import {
  fetchEmbedMetadata,
  isAllowedCoverUrl,
  isAllowedPreviewAudioUrl,
  MAX_PROFILE_TRACKS,
  parseMusicEmbedUrl,
} from "@/lib/music";
import {
  getExtensionForAudioFile,
  getExtensionForImageMime,
  MAX_AUDIO_BYTES,
  MAX_AVATAR_BYTES,
  storage,
} from "@/lib/storage";
import type { ActionState } from "./auth";

export async function addSearchedTrackAction(input: {
  sourceType: "preview" | "spotify";
  title: string;
  artist: string;
  coverUrl: string;
  audioUrl: string;
  embedUrl: string;
  sourceUrl: string;
}): Promise<{ ok: boolean; message: string }> {
  const user = await requireUser();

  const [existingCount] = await db
    .select({ value: count() })
    .from(profileTracks)
    .where(eq(profileTracks.userId, user.id));

  const currentCount = existingCount?.value ?? 0;
  if (currentCount >= MAX_PROFILE_TRACKS) {
    return {
      ok: false,
      message: `Your playlist already has ${MAX_PROFILE_TRACKS} songs. Remove one first!`,
    };
  }

  const title = input.title.trim().slice(0, 100);
  const artist = input.artist.trim().slice(0, 80);
  if (!title) {
    return { ok: false, message: "Invalid song selection." };
  }

  if (input.sourceType === "spotify") {
    const parsed = parseMusicEmbedUrl(input.sourceUrl);
    if (!parsed || parsed.sourceType !== "spotify") {
      return { ok: false, message: "Invalid Spotify track." };
    }
    await db.insert(profileTracks).values({
      id: crypto.randomUUID(),
      userId: user.id,
      sourceType: "spotify",
      title,
      artist,
      audioUrl: "",
      embedUrl: parsed.embedUrl,
      sourceUrl: parsed.sourceUrl,
      coverUrl: isAllowedCoverUrl(input.coverUrl) ? input.coverUrl : "",
      position: currentCount + 1,
      createdAt: Date.now(),
    });
  } else {
    if (!isAllowedPreviewAudioUrl(input.audioUrl)) {
      return { ok: false, message: "Invalid song preview audio source." };
    }
    await db.insert(profileTracks).values({
      id: crypto.randomUUID(),
      userId: user.id,
      sourceType: "preview",
      title,
      artist,
      audioUrl: input.audioUrl,
      embedUrl: "",
      sourceUrl: input.sourceUrl.startsWith("https://") ? input.sourceUrl : "",
      coverUrl: isAllowedCoverUrl(input.coverUrl) ? input.coverUrl : "",
      position: currentCount + 1,
      createdAt: Date.now(),
    });
  }

  revalidatePath("/settings/music");
  revalidatePath(`/u/${user.username}`);
  return { ok: true, message: `Added "${title}" to your profile!` };
}

export async function addEmbedTrackAction(
  _prevState: ActionState,
  formData: FormData
): Promise<ActionState> {
  const user = await requireUser();
  const url = String(formData.get("url") || "").trim();

  const parsed = parseMusicEmbedUrl(url);
  if (!parsed) {
    return {
      error: "Please paste a valid Spotify, YouTube, or SoundCloud link.",
    };
  }

  const [existingCount] = await db
    .select({ value: count() })
    .from(profileTracks)
    .where(eq(profileTracks.userId, user.id));

  const currentCount = existingCount?.value ?? 0;
  if (currentCount >= MAX_PROFILE_TRACKS) {
    return {
      error: `Your profile playlist already has ${MAX_PROFILE_TRACKS} songs. Remove one first!`,
    };
  }

  // Auto-fetch title, artist, and album cover art — zero manual typing needed!
  const meta = await fetchEmbedMetadata(parsed);

  await db.insert(profileTracks).values({
    id: crypto.randomUUID(),
    userId: user.id,
    sourceType: parsed.sourceType,
    title: meta.title,
    artist: meta.artist,
    audioUrl: "",
    embedUrl: parsed.embedUrl,
    sourceUrl: parsed.sourceUrl,
    coverUrl: meta.coverUrl,
    position: currentCount + 1,
    createdAt: Date.now(),
  });

  revalidatePath("/settings/music");
  revalidatePath(`/u/${user.username}`);
  return { success: `Added "${meta.title}" to your profile player!` };
}

export async function addUploadedTrackAction(
  _prevState: ActionState,
  formData: FormData
): Promise<ActionState> {
  const user = await requireUser();
  const rawTitle = String(formData.get("title") || "").trim();
  const artist = String(formData.get("artist") || "").trim();
  const audioFile = formData.get("audio");
  const coverFile = formData.get("cover");

  if (!(audioFile instanceof File) || audioFile.size === 0) {
    return { error: "Please select an MP3, OGG, WAV, or M4A audio file to upload." };
  }
  if (audioFile.size > MAX_AUDIO_BYTES) {
    return { error: "Audio file must be 15 MB or smaller." };
  }

  const audioExt = getExtensionForAudioFile(audioFile.type, audioFile.name);
  if (!audioExt) {
    return { error: "Unsupported audio format. Please upload MP3, OGG, WAV, or M4A." };
  }

  // Auto-derive song title from filename if left blank
  const derivedTitle = path
    .basename(audioFile.name, path.extname(audioFile.name))
    .replace(/[_-]+/g, " ")
    .trim();
  const title = (rawTitle || derivedTitle || "Untitled Track").slice(0, 100);

  const [existingCount] = await db
    .select({ value: count() })
    .from(profileTracks)
    .where(eq(profileTracks.userId, user.id));

  const currentCount = existingCount?.value ?? 0;
  if (currentCount >= MAX_PROFILE_TRACKS) {
    return {
      error: `Your profile playlist already has ${MAX_PROFILE_TRACKS} songs. Remove one first!`,
    };
  }

  let coverUrl = "";
  if (coverFile instanceof File && coverFile.size > 0) {
    if (coverFile.size > MAX_AVATAR_BYTES) {
      return { error: "Cover art image must be under 5 MB." };
    }
    const coverExt = getExtensionForImageMime(coverFile.type);
    if (!coverExt) {
      return { error: "Cover art must be JPG, PNG, WebP, or GIF." };
    }
    const coverBuf = Buffer.from(await coverFile.arrayBuffer());
    const coverRel = await storage.save("music-covers", coverExt, coverBuf);
    coverUrl = `/api/media/${coverRel}`;
  }

  const audioBuf = Buffer.from(await audioFile.arrayBuffer());
  const audioRel = await storage.save("music", audioExt, audioBuf);

  await db.insert(profileTracks).values({
    id: crypto.randomUUID(),
    userId: user.id,
    sourceType: "upload",
    title,
    artist: artist.slice(0, 80),
    audioUrl: `/api/media/${audioRel}`,
    embedUrl: "",
    sourceUrl: "",
    coverUrl,
    position: currentCount + 1,
    createdAt: Date.now(),
  });

  revalidatePath("/settings/music");
  revalidatePath(`/u/${user.username}`);
  return { success: `Uploaded "${title}" to your profile player!` };
}

export async function deleteProfileTrackAction(formData: FormData): Promise<void> {
  const user = await requireUser();
  const trackId = String(formData.get("trackId") || "");
  if (!trackId) return;

  const [track] = await db
    .select()
    .from(profileTracks)
    .where(and(eq(profileTracks.id, trackId), eq(profileTracks.userId, user.id)))
    .limit(1);

  if (!track) return;

  if (track.audioUrl.startsWith("/api/media/")) {
    await storage.remove(track.audioUrl.slice("/api/media/".length));
  }
  if (track.coverUrl.startsWith("/api/media/")) {
    await storage.remove(track.coverUrl.slice("/api/media/".length));
  }

  await db.delete(profileTracks).where(eq(profileTracks.id, track.id));

  const remaining = await db
    .select()
    .from(profileTracks)
    .where(eq(profileTracks.userId, user.id))
    .orderBy(asc(profileTracks.position));

  for (let i = 0; i < remaining.length; i++) {
    await db
      .update(profileTracks)
      .set({ position: i + 1 })
      .where(eq(profileTracks.id, remaining[i].id));
  }

  revalidatePath("/settings/music");
  revalidatePath(`/u/${user.username}`);
}

export async function reorderProfileTracksAction(
  orderedTrackIds: string[]
): Promise<{ ok: boolean }> {
  const user = await requireUser();
  const existing = await db
    .select({ id: profileTracks.id })
    .from(profileTracks)
    .where(eq(profileTracks.userId, user.id));

  const validIds = new Set(existing.map((e) => e.id));
  const cleanOrder = orderedTrackIds.filter((id) => validIds.has(id));

  for (let i = 0; i < cleanOrder.length; i++) {
    await db
      .update(profileTracks)
      .set({ position: i + 1 })
      .where(and(eq(profileTracks.id, cleanOrder[i]), eq(profileTracks.userId, user.id)));
  }

  revalidatePath("/settings/music");
  revalidatePath(`/u/${user.username}`);
  return { ok: true };
}

export async function toggleAutoplayPreferenceAction(
  enabled: boolean
): Promise<{ ok: boolean; enabled: boolean }> {
  const user = await requireUser();
  await db
    .update(users)
    .set({ autoplayProfileMusic: enabled })
    .where(eq(users.id, user.id));

  revalidatePath("/settings/music");
  revalidatePath(`/u/${user.username}`);
  return { ok: true, enabled };
}
