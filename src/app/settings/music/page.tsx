import React from "react";
import { asc, eq } from "drizzle-orm";
import { db } from "@/db";
import { profileTracks } from "@/db/schema";
import { requireUser } from "@/lib/auth";
import { AppShell } from "@/components/AppShell";
import { MusicStudio } from "./MusicStudio";

export const dynamic = "force-dynamic";

export default async function MusicSettingsPage() {
  const user = await requireUser();

  const tracks = await db
    .select()
    .from(profileTracks)
    .where(eq(profileTracks.userId, user.id))
    .orderBy(asc(profileTracks.position));

  return (
    <AppShell user={user} activeNav="music">
      <div className="space-y-4">
        <div className="os-alert-box p-3.5">
          <h1 className="text-[16px] font-bold text-[#cc5500] m-0">
            Profile Music Studio (Retro 2006 Audio Deck)
          </h1>
          <p className="text-[12px] text-[#444] mt-1 mb-0">
            Search any song and tap <strong>+ Add</strong>, paste a Spotify/YouTube/SoundCloud
            share link (title &amp; album art auto-fill!), or upload your own MP3s.
          </p>
        </div>

        <MusicStudio
          username={user.username}
          displayName={user.displayName}
          initialTracks={tracks}
          initialAutoplay={user.autoplayProfileMusic}
        />
      </div>
    </AppShell>
  );
}
