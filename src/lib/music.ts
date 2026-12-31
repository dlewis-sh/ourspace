export const MAX_PROFILE_TRACKS = 5;

export type EmbedSourceType = "youtube" | "spotify" | "soundcloud";

export interface ParsedMusicEmbed {
  sourceType: EmbedSourceType;
  embedUrl: string;
  sourceUrl: string;
  coverUrl: string;
}

const YOUTUBE_ID_RE = /^[a-zA-Z0-9_-]{11}$/;
const SPOTIFY_ID_RE = /^[a-zA-Z0-9]{10,32}$/;

/**
 * Strictly parses a user-supplied YouTube, Spotify, or SoundCloud link into a safe,
 * canonical iframe embed URL. Rejects arbitrary domains and unsafe schemes.
 */
export function parseMusicEmbedUrl(rawInput: string): ParsedMusicEmbed | null {
  const trimmed = rawInput.trim();
  if (!trimmed) return null;

  let url: URL;
  try {
    url = new URL(trimmed);
  } catch {
    return null;
  }

  if (url.protocol !== "https:" && url.protocol !== "http:") {
    return null;
  }

  const host = url.hostname.toLowerCase().replace(/^www\./, "");

  // 1) YouTube
  if (
    host === "youtube.com" ||
    host === "m.youtube.com" ||
    host === "music.youtube.com" ||
    host === "youtu.be"
  ) {
    let videoId: string | null = null;
    if (host === "youtu.be") {
      videoId = url.pathname.split("/").filter(Boolean)[0] ?? null;
    } else if (url.pathname === "/watch") {
      videoId = url.searchParams.get("v");
    } else if (
      url.pathname.startsWith("/embed/") ||
      url.pathname.startsWith("/shorts/") ||
      url.pathname.startsWith("/live/")
    ) {
      videoId = url.pathname.split("/").filter(Boolean)[1] ?? null;
    }

    if (videoId && YOUTUBE_ID_RE.test(videoId)) {
      return {
        sourceType: "youtube",
        embedUrl: `https://www.youtube-nocookie.com/embed/${videoId}?rel=0&modestbranding=1`,
        sourceUrl: `https://www.youtube.com/watch?v=${videoId}`,
        coverUrl: `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`,
      };
    }
    return null;
  }

  // 2) Spotify (open.spotify.com/track/ID, album/ID, playlist/ID, intl-xx/track/ID)
  if (host === "open.spotify.com") {
    const segments = url.pathname.split("/").filter(Boolean);
    const cleaned = segments[0]?.startsWith("intl-") ? segments.slice(1) : segments;
    const [kind, id] = cleaned;
    if (
      (kind === "track" || kind === "album" || kind === "playlist") &&
      id &&
      SPOTIFY_ID_RE.test(id)
    ) {
      return {
        sourceType: "spotify",
        embedUrl: `https://open.spotify.com/embed/${kind}/${id}?utm_source=generator&theme=0`,
        sourceUrl: `https://open.spotify.com/${kind}/${id}`,
        coverUrl: "",
      };
    }
    return null;
  }

  // 3) SoundCloud
  if (host === "soundcloud.com" || host === "m.soundcloud.com") {
    const segments = url.pathname.split("/").filter(Boolean);
    if (segments.length >= 2) {
      const cleanSource = `https://soundcloud.com/${segments[0]}/${segments[1]}`;
      return {
        sourceType: "soundcloud",
        embedUrl: `https://w.soundcloud.com/player/?url=${encodeURIComponent(
          cleanSource
        )}&color=%23ff6600&auto_play=false&hide_related=true&show_comments=false&show_user=true&show_reposts=false&show_teaser=false`,
        sourceUrl: cleanSource,
        coverUrl: "",
      };
    }
    return null;
  }

  return null;
}

/**
 * Automatically fetches song title, artist, and cover art via public oEmbed endpoints
 * so users only have to paste a Spotify / YouTube / SoundCloud link — zero manual typing!
 */
export async function fetchEmbedMetadata(parsed: ParsedMusicEmbed): Promise<{
  title: string;
  artist: string;
  coverUrl: string;
}> {
  const fallbackTitle =
    parsed.sourceType === "spotify"
      ? "Spotify Track"
      : parsed.sourceType === "youtube"
        ? "YouTube Song"
        : "SoundCloud Track";

  let oembedEndpoint = "";
  if (parsed.sourceType === "spotify") {
    oembedEndpoint = `https://open.spotify.com/oembed?url=${encodeURIComponent(parsed.sourceUrl)}`;
  } else if (parsed.sourceType === "youtube") {
    oembedEndpoint = `https://www.youtube.com/oembed?url=${encodeURIComponent(
      parsed.sourceUrl
    )}&format=json`;
  } else if (parsed.sourceType === "soundcloud") {
    oembedEndpoint = `https://soundcloud.com/oembed?url=${encodeURIComponent(
      parsed.sourceUrl
    )}&format=json`;
  }

  try {
    const res = await fetch(oembedEndpoint, {
      signal: AbortSignal.timeout(4500),
      headers: { "User-Agent": "OurSpace/1.0" },
    });
    if (!res.ok) {
      return { title: fallbackTitle, artist: "", coverUrl: parsed.coverUrl };
    }
    const data = (await res.json()) as {
      title?: string;
      author_name?: string;
      thumbnail_url?: string;
    };

    let title = (data.title || fallbackTitle).trim();
    let artist = (data.author_name || "").trim();

    // Clean up "Artist - Song Title" formatting common on YouTube/SoundCloud
    if (!artist && title.includes(" - ")) {
      const [left, ...rest] = title.split(" - ");
      if (left && rest.length > 0) {
        artist = left.trim();
        title = rest.join(" - ").trim();
      }
    } else if (parsed.sourceType === "youtube" && title.includes(" - ")) {
      const [left, ...rest] = title.split(" - ");
      if (left && rest.length > 0) {
        artist = left.trim();
        title = rest.join(" - ").replace(/\s*\(Official.*?\)/gi, "").trim();
      }
    }

    return {
      title: title.slice(0, 100) || fallbackTitle,
      artist: artist.slice(0, 80),
      coverUrl: (data.thumbnail_url || parsed.coverUrl || "").trim(),
    };
  } catch {
    return { title: fallbackTitle, artist: "", coverUrl: parsed.coverUrl };
  }
}

export function isAllowedPreviewAudioUrl(raw: string): boolean {
  try {
    const u = new URL(raw);
    if (u.protocol !== "https:") return false;
    const host = u.hostname.toLowerCase();
    return (
      host.endsWith(".mzstatic.com") ||
      host.endsWith(".apple.com") ||
      host === "p.scdn.co"
    );
  } catch {
    return false;
  }
}

export function isAllowedCoverUrl(raw: string): boolean {
  if (!raw) return true;
  if (raw.startsWith("/api/media/")) return true;
  try {
    const u = new URL(raw);
    return u.protocol === "https:";
  } catch {
    return false;
  }
}
