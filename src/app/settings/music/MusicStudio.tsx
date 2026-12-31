"use client";

import React, { useActionState, useEffect, useRef, useState, useTransition } from "react";
import Link from "next/link";
import {
  ArrowDown,
  ArrowUp,
  Disc3,
  GripVertical,
  Link2,
  Loader2,
  Music,
  Pause,
  Play,
  Plus,
  Search,
  Trash2,
  Upload,
} from "lucide-react";
import type { ProfileTrack } from "@/db/schema";
import { MAX_PROFILE_TRACKS } from "@/lib/music";
import type { MusicSearchResult } from "@/app/api/music/search/route";
import {
  addEmbedTrackAction,
  addSearchedTrackAction,
  addUploadedTrackAction,
  deleteProfileTrackAction,
  reorderProfileTracksAction,
  toggleAutoplayPreferenceAction,
} from "@/app/actions/music";
import type { ActionState } from "@/app/actions/auth";
import { ProfileMusicPlayer } from "@/components/ProfileMusicPlayer";
import { SaveToast } from "@/components/SaveToast";

const initialState: ActionState = {};

const SUGGESTED_SEARCHES = [
  "Mr. Brightside",
  "Blink-182",
  "Paramore",
  "Fleetwood Mac",
  "The Postal Service",
  "Taylor Swift",
];

export function MusicStudio({
  username,
  displayName,
  initialTracks,
  initialAutoplay,
}: {
  username: string;
  displayName: string;
  initialTracks: ProfileTrack[];
  initialAutoplay: boolean;
}) {
  const [tab, setTab] = useState<"search" | "link" | "upload">("search");
  const [linkState, linkAction, linkPending] = useActionState(addEmbedTrackAction, initialState);
  const [uploadState, uploadAction, uploadPending] = useActionState(
    addUploadedTrackAction,
    initialState
  );

  // Instant Song Search State
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<MusicSearchResult[]>([]);
  const [searching, setSearching] = useState(false);
  const [searchError, setSearchError] = useState<string | null>(null);
  const [searchFeedback, setSearchFeedback] = useState<string | null>(null);
  const [toastCount, setToastCount] = useState(0);
  const [previewingId, setPreviewingId] = useState<string | null>(null);
  const [addingId, setAddingId] = useState<string | null>(null);
  const previewAudioRef = useRef<HTMLAudioElement | null>(null);

  // Upload filename auto-fill
  const [audioFileName, setAudioFileName] = useState("");
  const [uploadTitle, setUploadTitle] = useState("");
  const [coverFileName, setCoverFileName] = useState("");

  // Playlist state
  const [tracks, setTracks] = useState<ProfileTrack[]>(initialTracks);
  const [dragIdx, setDragIdx] = useState<number | null>(null);
  const [autoplay, setAutoplay] = useState(initialAutoplay);
  const [isReordering, startReorderTransition] = useTransition();
  const [isTogglingAuto, startAutoTransition] = useTransition();

  useEffect(() => {
    setTracks(initialTracks);
  }, [initialTracks]);

  // Debounced live search as you type!
  useEffect(() => {
    const trimmed = query.trim();
    if (trimmed.length < 2) {
      setResults([]);
      setSearchError(null);
      return;
    }

    const controller = new AbortController();
    const timer = setTimeout(async () => {
      setSearching(true);
      setSearchError(null);
      try {
        const res = await fetch(`/api/music/search?q=${encodeURIComponent(trimmed)}`, {
          signal: controller.signal,
        });
        if (!res.ok) throw new Error("Search failed");
        const data = (await res.json()) as { results?: MusicSearchResult[] };
        setResults(data.results ?? []);
      } catch (err) {
        if ((err as Error).name !== "AbortError") {
          setSearchError("Could not search songs right now. Try again in a moment!");
        }
      } finally {
        setSearching(false);
      }
    }, 320);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [query]);

  // Clean up preview audio on unmount
  useEffect(() => {
    return () => {
      previewAudioRef.current?.pause();
    };
  }, []);

  const atLimit = tracks.length >= MAX_PROFILE_TRACKS;

  function togglePreview(item: MusicSearchResult) {
    if (!item.audioUrl) return;
    if (previewingId === item.id) {
      previewAudioRef.current?.pause();
      setPreviewingId(null);
      return;
    }
    if (!previewAudioRef.current) {
      previewAudioRef.current = new Audio();
      previewAudioRef.current.onended = () => setPreviewingId(null);
    }
    previewAudioRef.current.src = item.audioUrl;
    previewAudioRef.current.play().catch(() => setPreviewingId(null));
    setPreviewingId(item.id);
  }

  async function handleQuickAdd(item: MusicSearchResult) {
    if (atLimit) return;
    setAddingId(item.id);
    setSearchFeedback(null);
    previewAudioRef.current?.pause();
    setPreviewingId(null);
    try {
      const res = await addSearchedTrackAction({
        sourceType: item.sourceType,
        title: item.title,
        artist: item.artist,
        coverUrl: item.coverUrl,
        audioUrl: item.audioUrl,
        embedUrl: item.embedUrl,
        sourceUrl: item.sourceUrl,
      });
      setSearchFeedback(res.message);
      setToastCount((c) => c + 1);
    } finally {
      setAddingId(null);
    }
  }

  function moveTrack(from: number, to: number) {
    if (to < 0 || to >= tracks.length || from === to) return;
    const next = [...tracks];
    const [moved] = next.splice(from, 1);
    next.splice(to, 0, moved);
    setTracks(next);
    startReorderTransition(async () => {
      await reorderProfileTracksAction(next.map((t) => t.id));
    });
  }

  function handleAutoplayChange(checked: boolean) {
    setAutoplay(checked);
    startAutoTransition(async () => {
      await toggleAutoplayPreferenceAction(checked);
    });
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-start">
      <SaveToast
        success={searchFeedback || linkState.success || uploadState.success}
        error={searchError || linkState.error || uploadState.error}
        actionHref={`/u/${username}`}
        actionLabel="View Profile »"
        triggerKey={`${toastCount}-${linkState.success}-${uploadState.success}-${linkState.error}-${uploadState.error}`}
      />
      {/* LEFT COLUMN: Modern 1-Tap Song Picker */}
      <div className="md:col-span-7 space-y-4">
        <div className="os-box">
          <div className="os-box-header flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5">
              <Music className="w-3.5 h-3.5" />
              Pick Your Profile Song ({tracks.length} / {MAX_PROFILE_TRACKS})
            </span>
          </div>

          {/* 3 Clean Modern Tabs */}
          <div className="grid grid-cols-3 border-b border-[#b1d0f0] bg-[#eef5fd]">
            <button
              type="button"
              onClick={() => setTab("search")}
              className={`py-2 px-2 text-[12px] font-bold inline-flex items-center justify-center gap-1.5 border-0 cursor-pointer ${
                tab === "search"
                  ? "bg-white text-[#003399] border-b-2 border-[#ff6600]"
                  : "bg-transparent text-[#45688e] hover:text-[#003399]"
              }`}
            >
              <Search className="w-3.5 h-3.5" />
              Search Songs
            </button>
            <button
              type="button"
              onClick={() => setTab("link")}
              className={`py-2 px-2 text-[12px] font-bold inline-flex items-center justify-center gap-1.5 border-0 cursor-pointer ${
                tab === "link"
                  ? "bg-white text-[#003399] border-b-2 border-[#ff6600]"
                  : "bg-transparent text-[#45688e] hover:text-[#003399]"
              }`}
            >
              <Link2 className="w-3.5 h-3.5" />
              Paste Link
            </button>
            <button
              type="button"
              onClick={() => setTab("upload")}
              className={`py-2 px-2 text-[12px] font-bold inline-flex items-center justify-center gap-1.5 border-0 cursor-pointer ${
                tab === "upload"
                  ? "bg-white text-[#003399] border-b-2 border-[#ff6600]"
                  : "bg-transparent text-[#45688e] hover:text-[#003399]"
              }`}
            >
              <Upload className="w-3.5 h-3.5" />
              Upload MP3
            </button>
          </div>

          <div className="p-4">
            {atLimit && (
              <div className="mb-3 border border-[#ff9933] bg-[#fff8e7] text-[#993d00] px-3 py-2 text-[12px] font-semibold">
                Your playlist is full ({MAX_PROFILE_TRACKS} songs max). Remove a song on the right
                to swap in a new one!
              </div>
            )}

            {/* TAB 1: INSTANT SONG SEARCH (1-TAP PICK!) */}
            {tab === "search" && (
              <div className="space-y-3">
                <div className="relative">
                  <Search className="w-4 h-4 text-[#6699cc] absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="search"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Search any song or artist (e.g. Blink-182, Mr. Brightside)..."
                    className="os-input !pl-8 !py-2 !text-[13px]"
                  />
                  {searching && (
                    <Loader2 className="w-4 h-4 text-[#003399] animate-spin absolute right-2.5 top-1/2 -translate-y-1/2" />
                  )}
                </div>

                {/* Quick Tap Chips when search box is empty */}
                {query.trim().length < 2 && (
                  <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
                    <span className="text-[#555] font-semibold">Try:</span>
                    {SUGGESTED_SEARCHES.map((term) => (
                      <button
                        key={term}
                        type="button"
                        onClick={() => setQuery(term)}
                        className="os-btn !py-0.5 !px-2 !text-[11px]"
                      >
                        {term}
                      </button>
                    ))}
                  </div>
                )}

                {/* Live Results List */}
                {results.length > 0 && (
                  <div className="border border-[#b1d0f0] divide-y divide-[#d5e8fb] max-h-96 overflow-y-auto">
                    {results.map((item) => {
                      const isPreviewing = previewingId === item.id;
                      const isAdding = addingId === item.id;
                      return (
                        <div
                          key={item.id}
                          className="p-2.5 bg-white hover:bg-[#f7fbff] flex items-center justify-between gap-2.5"
                        >
                          <div className="flex items-center gap-2.5 min-w-0 flex-1">
                            {item.coverUrl ? (
                              // eslint-disable-next-line @next/next/no-img-element
                              <img
                                src={item.coverUrl}
                                alt={item.title}
                                className="w-11 h-11 object-cover border border-[#b1d0f0] shrink-0"
                              />
                            ) : (
                              <div className="w-11 h-11 bg-[#eef5fd] border border-[#b1d0f0] flex items-center justify-center shrink-0">
                                <Disc3 className="w-5 h-5 text-[#6699cc]" />
                              </div>
                            )}
                            <div className="min-w-0">
                              <div className="font-bold text-[12.5px] text-[#003399] truncate">
                                {item.title}
                              </div>
                              <div className="text-[11.5px] text-[#444] truncate">
                                {item.artist}
                              </div>
                              {item.album && (
                                <div className="text-[10.5px] text-[#777] truncate">
                                  {item.album}
                                </div>
                              )}
                            </div>
                          </div>

                          <div className="flex items-center gap-1.5 shrink-0">
                            {item.audioUrl && (
                              <button
                                type="button"
                                onClick={() => togglePreview(item)}
                                title={isPreviewing ? "Stop preview" : "Preview song"}
                                className="os-btn !p-1.5"
                              >
                                {isPreviewing ? (
                                  <Pause className="w-3.5 h-3.5 text-[#ff6600]" />
                                ) : (
                                  <Play className="w-3.5 h-3.5 text-[#003399]" />
                                )}
                              </button>
                            )}
                            <button
                              type="button"
                              disabled={atLimit || isAdding}
                              onClick={() => handleQuickAdd(item)}
                              className="os-btn os-btn-orange !py-1.5 !px-2.5 !text-[11.5px] disabled:opacity-45"
                            >
                              {isAdding ? (
                                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                              ) : (
                                <Plus className="w-3.5 h-3.5" />
                              )}
                              Add
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}

                {!searching && query.trim().length >= 2 && results.length === 0 && !searchError && (
                  <p className="text-[12px] text-[#666] m-0">
                    No matching songs found — try a different title or paste a Spotify/YouTube link
                    in the next tab!
                  </p>
                )}
              </div>
            )}

            {/* TAB 2: ONE-PASTE SPOTIFY / YOUTUBE / SOUNDCLOUD LINK (AUTO-FETCHES TITLE & ART!) */}
            {tab === "link" && (
              <form action={linkAction} className="space-y-3">
                <div>
                  <label
                    htmlFor="paste-url"
                    className="block text-[12px] font-bold text-[#003399] mb-1"
                  >
                    Paste a Spotify, YouTube, or SoundCloud Share Link
                  </label>
                  <div className="flex flex-col sm:flex-row gap-2">
                    <input
                      id="paste-url"
                      name="url"
                      type="url"
                      required
                      placeholder="https://open.spotify.com/track/... or youtube.com/watch?v=..."
                      className="os-input !py-2 flex-1"
                    />
                    <button
                      type="submit"
                      disabled={linkPending || atLimit}
                      className="os-btn os-btn-orange whitespace-nowrap disabled:opacity-50"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      {linkPending ? "Fetching Song..." : "Add Song"}
                    </button>
                  </div>
                  <p className="text-[11px] text-[#666] mt-1.5 mb-0">
                    Song title, artist, and album artwork are fetched automatically—just hit Share →
                    Copy Link in Spotify, YouTube, or SoundCloud and paste!
                  </p>
                </div>
              </form>
            )}

            {/* TAB 3: DIRECT MP3 / AUDIO UPLOAD */}
            {tab === "upload" && (
              <form action={uploadAction} className="space-y-3">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[12px] font-bold text-[#003399] mb-1">
                      Audio File (MP3, OGG, WAV, M4A) *
                    </label>
                    <label className="os-btn w-full cursor-pointer">
                      <Upload className="w-3.5 h-3.5" />
                      <span className="truncate">
                        {audioFileName || "Choose Audio (Max 15 MB)"}
                      </span>
                      <input
                        type="file"
                        name="audio"
                        required
                        accept=".mp3,.ogg,.wav,.m4a,audio/mpeg,audio/ogg,audio/wav,audio/mp4"
                        className="hidden"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (!file) return;
                          setAudioFileName(file.name);
                          if (!uploadTitle) {
                            setUploadTitle(
                              file.name.replace(/\.[^.]+$/, "").replace(/[_-]+/g, " ")
                            );
                          }
                        }}
                      />
                    </label>
                  </div>

                  <div>
                    <label className="block text-[12px] font-bold text-[#003399] mb-1">
                      Cover Art (Optional)
                    </label>
                    <label className="os-btn w-full cursor-pointer">
                      <Upload className="w-3.5 h-3.5" />
                      <span className="truncate">
                        {coverFileName || "Choose Image (Optional)"}
                      </span>
                      <input
                        type="file"
                        name="cover"
                        accept="image/jpeg,image/png,image/webp,image/gif"
                        className="hidden"
                        onChange={(e) => setCoverFileName(e.target.files?.[0]?.name || "")}
                      />
                    </label>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label
                      htmlFor="upload-title"
                      className="block text-[12px] font-bold text-[#003399] mb-1"
                    >
                      Song Title (auto-filled from filename)
                    </label>
                    <input
                      id="upload-title"
                      name="title"
                      maxLength={100}
                      value={uploadTitle}
                      onChange={(e) => setUploadTitle(e.target.value)}
                      placeholder="Auto-filled when you pick a file"
                      className="os-input"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="upload-artist"
                      className="block text-[12px] font-bold text-[#003399] mb-1"
                    >
                      Artist (Optional)
                    </label>
                    <input
                      id="upload-artist"
                      name="artist"
                      maxLength={80}
                      placeholder="Optional"
                      className="os-input"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={uploadPending || atLimit}
                  className="os-btn os-btn-orange disabled:opacity-50"
                >
                  <Upload className="w-3.5 h-3.5" />
                  {uploadPending ? "Uploading Audio..." : "Upload Song to Player"}
                </button>
              </form>
            )}
          </div>
        </div>

        {/* Viewer Playback Preference */}
        <div className="os-box">
          <div className="os-orange-bar">Browsing Playback Preference</div>
          <div className="p-4">
            <label className="flex items-start gap-2.5 cursor-pointer text-[12.5px]">
              <input
                type="checkbox"
                checked={autoplay}
                disabled={isTogglingAuto}
                onChange={(e) => handleAutoplayChange(e.target.checked)}
                className="mt-0.5 accent-[#003399]"
              />
              <span>
                <strong className="text-[#003399] block">
                  Auto-play profile songs when visiting friends &amp; family
                </strong>
                <span className="text-[11.5px] text-[#555]">
                  When enabled, profile songs start automatically just like 2006 (with a quick tap
                  banner if your phone browser pauses unmuted audio).
                </span>
              </span>
            </label>
          </div>
        </div>
      </div>

      {/* RIGHT COLUMN: Live Retro Player Preview & Reorderable Playlist */}
      <div className="md:col-span-5 space-y-4">
        <div>
          <div className="flex items-center justify-between mb-1.5">
            <span className="text-[12px] font-bold text-[#003399]">Live Player Preview</span>
            <Link href={`/u/${username}`} className="text-[11.5px] font-bold">
              View on Profile &raquo;
            </Link>
          </div>
          <ProfileMusicPlayer
            profileDisplayName={displayName}
            tracks={tracks}
            isOwnProfile={false}
            viewerAutoplay={false}
          />
        </div>

        <div className="os-box">
          <div className="os-box-header flex items-center justify-between">
            <span>
              Your Playlist ({tracks.length} / {MAX_PROFILE_TRACKS})
            </span>
            {isReordering && <span className="text-[10.5px] font-normal">Saving order...</span>}
          </div>
          <div className="p-3 space-y-2">
            {tracks.length === 0 ? (
              <p className="text-[12px] text-[#666] m-0">
                No tracks yet — search any song on the left and tap <strong>+ Add</strong>!
              </p>
            ) : (
              tracks.map((track, idx) => (
                <div
                  key={track.id}
                  draggable
                  onDragStart={() => setDragIdx(idx)}
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={() => {
                    if (dragIdx !== null) moveTrack(dragIdx, idx);
                    setDragIdx(null);
                  }}
                  onDragEnd={() => setDragIdx(null)}
                  className={`p-2 border bg-white flex items-center justify-between gap-2 cursor-grab active:cursor-grabbing ${
                    dragIdx === idx
                      ? "border-[#ff6600] bg-[#fff8e7]"
                      : "border-[#b1d0f0] hover:border-[#003399]"
                  }`}
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <GripVertical className="w-3.5 h-3.5 text-[#6699cc] shrink-0" />
                    <span className="font-bold text-[11.5px] text-[#cc5500] shrink-0">
                      #{idx + 1}
                    </span>
                    <div className="min-w-0">
                      <div className="font-bold text-[12px] text-[#003399] truncate">
                        {track.title}
                      </div>
                      <div className="text-[10.5px] text-[#666] truncate">
                        {track.artist || "Unknown artist"} · {track.sourceType.toUpperCase()}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      disabled={idx === 0}
                      onClick={() => moveTrack(idx, idx - 1)}
                      title="Move up"
                      className="os-btn !p-1 disabled:opacity-35"
                    >
                      <ArrowUp className="w-3 h-3" />
                    </button>
                    <button
                      type="button"
                      disabled={idx === tracks.length - 1}
                      onClick={() => moveTrack(idx, idx + 1)}
                      title="Move down"
                      className="os-btn !p-1 disabled:opacity-35"
                    >
                      <ArrowDown className="w-3 h-3" />
                    </button>
                    <form action={deleteProfileTrackAction}>
                      <input type="hidden" name="trackId" value={track.id} />
                      <button
                        type="submit"
                        title="Remove song"
                        className="os-btn !p-1 text-[#cc0000]"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </form>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
