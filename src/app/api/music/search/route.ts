import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";

export interface MusicSearchResult {
  id: string;
  sourceType: "preview" | "spotify";
  title: string;
  artist: string;
  album: string;
  coverUrl: string;
  audioUrl: string;
  embedUrl: string;
  sourceUrl: string;
}

async function searchSpotify(query: string): Promise<MusicSearchResult[] | null> {
  const clientId = process.env.SPOTIFY_CLIENT_ID;
  const clientSecret = process.env.SPOTIFY_CLIENT_SECRET;
  if (!clientId || !clientSecret) return null;

  try {
    const authHeader = Buffer.from(`${clientId}:${clientSecret}`).toString("base64");
    const tokenRes = await fetch("https://accounts.spotify.com/api/token", {
      method: "POST",
      headers: {
        Authorization: `Basic ${authHeader}`,
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: "grant_type=client_credentials",
      signal: AbortSignal.timeout(4500),
    });
    if (!tokenRes.ok) return null;
    const { access_token } = (await tokenRes.json()) as { access_token?: string };
    if (!access_token) return null;

    const searchRes = await fetch(
      `https://api.spotify.com/v1/search?q=${encodeURIComponent(query)}&type=track&limit=8`,
      {
        headers: { Authorization: `Bearer ${access_token}` },
        signal: AbortSignal.timeout(4500),
      }
    );
    if (!searchRes.ok) return null;
    const data = (await searchRes.json()) as {
      tracks?: {
        items?: Array<{
          id: string;
          name: string;
          artists: Array<{ name: string }>;
          album: { name: string; images: Array<{ url: string }> };
          preview_url: string | null;
          external_urls: { spotify: string };
        }>;
      };
    };

    const items = data.tracks?.items ?? [];
    return items.map((t) => ({
      id: `sp_${t.id}`,
      sourceType: "spotify" as const,
      title: t.name,
      artist: t.artists.map((a) => a.name).join(", "),
      album: t.album.name,
      coverUrl: t.album.images[1]?.url || t.album.images[0]?.url || "",
      audioUrl: t.preview_url || "",
      embedUrl: `https://open.spotify.com/embed/track/${t.id}?utm_source=generator&theme=0`,
      sourceUrl: t.external_urls.spotify,
    }));
  } catch {
    return null;
  }
}

async function searchItunes(query: string): Promise<MusicSearchResult[]> {
  const res = await fetch(
    `https://itunes.apple.com/search?term=${encodeURIComponent(
      query
    )}&media=music&entity=song&limit=10`,
    {
      signal: AbortSignal.timeout(5000),
      headers: { "User-Agent": "OurSpace/1.0" },
    }
  );
  if (!res.ok) return [];

  const data = (await res.json()) as {
    results?: Array<{
      trackId?: number;
      trackName?: string;
      artistName?: string;
      collectionName?: string;
      artworkUrl100?: string;
      previewUrl?: string;
      trackViewUrl?: string;
    }>;
  };

  return (data.results ?? [])
    .filter((r) => r.trackName && r.previewUrl)
    .slice(0, 8)
    .map((r) => ({
      id: `it_${r.trackId}`,
      sourceType: "preview" as const,
      title: r.trackName!,
      artist: r.artistName || "",
      album: r.collectionName || "",
      coverUrl: (r.artworkUrl100 || "").replace("100x100bb", "300x300bb"),
      audioUrl: r.previewUrl!,
      embedUrl: "",
      sourceUrl: r.trackViewUrl || "",
    }));
}

export async function GET(request: Request) {
  const user = await getCurrentUser({ touchActivity: false });
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const q = (searchParams.get("q") || "").trim();
  if (q.length < 2) {
    return NextResponse.json({ results: [], engine: "none" });
  }

  // Prefer Spotify live catalog if SPOTIFY_CLIENT_ID + SECRET are configured; otherwise use zero-config iTunes Search!
  const spotifyResults = await searchSpotify(q);
  if (spotifyResults && spotifyResults.length > 0) {
    return NextResponse.json({ results: spotifyResults, engine: "spotify" });
  }

  const itunesResults = await searchItunes(q);
  return NextResponse.json({ results: itunesResults, engine: "catalog" });
}
