"use client";

import React, { useEffect, useRef, useState, useTransition } from "react";
import Link from "next/link";
import {
  Disc3,
  ExternalLink,
  Music,
  Pause,
  Play,
  SkipBack,
  SkipForward,
  Volume2,
  VolumeX,
} from "lucide-react";
import type { ProfileTrack } from "@/db/schema";
import { toggleAutoplayPreferenceAction } from "@/app/actions/music";

interface ProfileMusicPlayerProps {
  profileDisplayName: string;
  tracks: ProfileTrack[];
  isOwnProfile: boolean;
  viewerAutoplay: boolean;
}

function formatSeconds(sec: number): string {
  if (!Number.isFinite(sec) || sec < 0) return "0:00";
  const mins = Math.floor(sec / 60);
  const rem = Math.floor(sec % 60);
  return `${mins}:${rem.toString().padStart(2, "0")}`;
}

const SOURCE_BADGES: Record<ProfileTrack["sourceType"], { label: string; color: string }> = {
  preview: { label: "Preview", color: "#38bdf8" },
  upload: { label: "MP3", color: "#ff9933" },
  youtube: { label: "YouTube", color: "#ef4444" },
  spotify: { label: "Spotify", color: "#22c55e" },
  soundcloud: { label: "SoundCloud", color: "#f97316" },
};

export function ProfileMusicPlayer({
  profileDisplayName,
  tracks,
  isOwnProfile,
  viewerAutoplay,
}: ProfileMusicPlayerProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(0.8);
  const [muted, setMuted] = useState(false);
  const [autoplay, setAutoplay] = useState(viewerAutoplay);
  const [autoplayBlocked, setAutoplayBlocked] = useState(false);
  const [embedActive, setEmbedActive] = useState(viewerAutoplay);
  const [isTogglingAutoplay, startAutoplayTransition] = useTransition();

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const currentTrack = tracks[activeIndex] ?? null;

  useEffect(() => {
    if (activeIndex >= tracks.length && tracks.length > 0) {
      setActiveIndex(0);
    }
  }, [activeIndex, tracks.length]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.volume = muted ? 0 : volume;
  }, [volume, muted, activeIndex]);

  const isNativeAudio =
    currentTrack?.sourceType === "upload" || currentTrack?.sourceType === "preview";

  // Attempt browser-safe autoplay on native audio tracks if the viewer opted into autoplay
  useEffect(() => {
    setAutoplayBlocked(false);
    setCurrentTime(0);
    setDuration(0);

    if (!currentTrack) return;

    if (currentTrack.sourceType === "upload" || currentTrack.sourceType === "preview") {
      const audio = audioRef.current;
      if (!audio) return;
      audio.load();
      if (autoplay || isPlaying) {
        const playPromise = audio.play();
        if (playPromise) {
          playPromise
            .then(() => {
              setIsPlaying(true);
              setAutoplayBlocked(false);
            })
            .catch(() => {
              setIsPlaying(false);
              if (autoplay) setAutoplayBlocked(true);
            });
        }
      }
    } else {
      setIsPlaying(false);
      setEmbedActive(autoplay);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentTrack?.id]);

  function togglePlay() {
    if (!currentTrack) return;
    if (!isNativeAudio) {
      setEmbedActive((v) => !v);
      return;
    }
    const audio = audioRef.current;
    if (!audio) return;

    if (audio.paused) {
      audio
        .play()
        .then(() => {
          setIsPlaying(true);
          setAutoplayBlocked(false);
        })
        .catch(() => {
          setAutoplayBlocked(true);
        });
    } else {
      audio.pause();
      setIsPlaying(false);
    }
  }

  function handlePrev() {
    if (tracks.length <= 1) return;
    setActiveIndex((i) => (i - 1 + tracks.length) % tracks.length);
  }

  function handleNext() {
    if (tracks.length <= 1) return;
    setActiveIndex((i) => (i + 1) % tracks.length);
  }

  function handleSeek(e: React.ChangeEvent<HTMLInputElement>) {
    const val = Number(e.target.value);
    const audio = audioRef.current;
    if (audio && Number.isFinite(val)) {
      audio.currentTime = val;
      setCurrentTime(val);
    }
  }

  function handleToggleAutoplay() {
    const nextVal = !autoplay;
    setAutoplay(nextVal);
    startAutoplayTransition(async () => {
      await toggleAutoplayPreferenceAction(nextVal);
    });
  }

  // Empty state when user hasn't added any profile tracks yet
  if (tracks.length === 0) {
    return (
      <div className="os-box">
        <div className="os-box-header flex items-center justify-between">
          <span className="inline-flex items-center gap-1.5">
            <Music className="w-3.5 h-3.5" />
            {profileDisplayName}&rsquo;s Profile Song
          </span>
          {isOwnProfile && (
            <Link href="/settings/music" className="text-[#fff2cc] text-[11px] font-bold">
              + Add Music
            </Link>
          )}
        </div>
        <div className="p-3 bg-[#151c2c] text-[#b8d4f4] flex items-center justify-between gap-2 text-[11.5px]">
          <span className="italic text-[#9cb9dc]">
            {isOwnProfile
              ? "No profile song yet — upload an MP3 or add a YouTube/Spotify/SoundCloud track!"
              : `${profileDisplayName} hasn't picked a profile song yet.`}
          </span>
          {isOwnProfile && (
            <Link
              href="/settings/music"
              className="os-btn os-btn-orange !py-1 !px-2.5 !text-[11px] shrink-0"
            >
              Add Song
            </Link>
          )}
        </div>
      </div>
    );
  }

  const badge = SOURCE_BADGES[currentTrack.sourceType];
  const marqueeText = currentTrack.artist
    ? `${currentTrack.artist} — ${currentTrack.title}`
    : currentTrack.title;

  return (
    <div className="os-box overflow-hidden">
      {/* Classic Header */}
      <div className="os-box-header flex items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 truncate">
          <Music className="w-3.5 h-3.5 shrink-0" />
          <span className="truncate">{profileDisplayName}&rsquo;s Music Player</span>
        </span>
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            disabled={isTogglingAutoplay}
            onClick={handleToggleAutoplay}
            title="Toggle automatic playback when visiting profiles"
            className={`px-1.5 py-0.5 rounded-[2px] text-[10px] font-bold border cursor-pointer ${
              autoplay
                ? "bg-[#ffcc99] text-[#662200] border-[#ff9933]"
                : "bg-[#002266] text-[#d5e8fb] border-[#336699]"
            }`}
          >
            Auto-Play: {autoplay ? "ON" : "OFF"}
          </button>
          {isOwnProfile && (
            <Link href="/settings/music" className="text-[#fff2cc] text-[11px] font-bold">
              Edit
            </Link>
          )}
        </div>
      </div>

      {/* Retro Flash-Era Dark Metallic Deck */}
      <div
        className="p-3 text-white space-y-2.5"
        style={{
          background: "linear-gradient(180deg, #243047 0%, #141c2b 55%, #0e1420 100%)",
        }}
      >
        {/* Top LCD Display + Cover Art + Equalizer */}
        <div className="flex items-center gap-2.5 bg-[#09111d] border border-[#3a5278] p-2 rounded-[2px]">
          {currentTrack.coverUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={currentTrack.coverUrl}
              alt={currentTrack.title}
              className="w-11 h-11 object-cover border border-[#4e6a96] shrink-0"
            />
          ) : (
            <div className="w-11 h-11 bg-[#162642] border border-[#4e6a96] flex items-center justify-center shrink-0 text-[#ffcc99]">
              <Disc3 className={`w-6 h-6 ${isPlaying ? "animate-spin" : ""}`} />
            </div>
          )}

          <div className="min-w-0 flex-1">
            <div className="flex items-center justify-between gap-1.5 mb-0.5">
              <span
                className="text-[9.5px] font-bold uppercase px-1.5 py-0.2 rounded-[2px] text-[#09111d]"
                style={{ backgroundColor: badge.color }}
              >
                {badge.label}
              </span>
              <span className="text-[10px] font-mono text-[#7fa4d4]">
                Track {activeIndex + 1}/{tracks.length}
              </span>
            </div>

            {/* Retro LCD Marquee */}
            <div className="overflow-hidden whitespace-nowrap font-mono text-[12px] font-bold text-[#7ef9ff]">
              <span className={isPlaying ? "os-lcd-marquee inline-block" : "inline-block truncate max-w-full"}>
                ♪ {marqueeText} ♪
              </span>
            </div>
          </div>

          {/* Animated Retro Equalizer Bars */}
          <div className="flex items-end gap-0.5 h-6 shrink-0 px-1" aria-hidden="true">
            <span
              className={`w-1 rounded-t-[1px] bg-[#38bdf8] ${
                isPlaying ? "os-eq-bar-1" : "h-1.5 opacity-40"
              }`}
            />
            <span
              className={`w-1 rounded-t-[1px] bg-[#ffcc99] ${
                isPlaying ? "os-eq-bar-2" : "h-3 opacity-40"
              }`}
            />
            <span
              className={`w-1 rounded-t-[1px] bg-[#ff6600] ${
                isPlaying ? "os-eq-bar-3" : "h-2 opacity-40"
              }`}
            />
            <span
              className={`w-1 rounded-t-[1px] bg-[#7ef9ff] ${
                isPlaying ? "os-eq-bar-4" : "h-1 opacity-40"
              }`}
            />
          </div>
        </div>

        {/* Autoplay Blocked Gentle Notice */}
        {autoplayBlocked && isNativeAudio && (
          <button
            type="button"
            onClick={togglePlay}
            className="w-full text-left bg-[#3d2908] border border-[#ff9933] text-[#ffdd99] px-2.5 py-1.5 text-[11px] font-semibold cursor-pointer rounded-[2px]"
          >
            🔇 Your browser paused autoplay — tap ▶ to play {profileDisplayName}&rsquo;s song!
          </button>
        )}

        {/* NATIVE AUDIO (SEARCHED SONG PREVIEW OR UPLOADED MP3) CUSTOM RETRO CONTROLS */}
        {isNativeAudio ? (
          <div className="space-y-2">
            <audio
              ref={audioRef}
              src={currentTrack.audioUrl}
              preload="metadata"
              onLoadedMetadata={(e) => setDuration(e.currentTarget.duration || 0)}
              onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime || 0)}
              onEnded={() => {
                if (tracks.length > 1) {
                  setActiveIndex((i) => (i + 1) % tracks.length);
                } else {
                  setIsPlaying(false);
                }
              }}
              onPause={() => setIsPlaying(false)}
              onPlay={() => setIsPlaying(true)}
            />

            {/* Transport + Scrubber */}
            <div className="flex items-center gap-2">
              {tracks.length > 1 && (
                <button
                  type="button"
                  onClick={handlePrev}
                  aria-label="Previous track"
                  className="w-7 h-7 rounded-[2px] bg-[#1e3152] hover:bg-[#2a4572] border border-[#4e6a96] flex items-center justify-center text-white cursor-pointer shrink-0"
                >
                  <SkipBack className="w-3.5 h-3.5" />
                </button>
              )}

              <button
                type="button"
                onClick={togglePlay}
                aria-label={isPlaying ? "Pause song" : "Play song"}
                className="w-8 h-8 rounded-[2px] bg-[#ff6600] hover:bg-[#ff7f2a] border border-[#ffaa55] flex items-center justify-center text-white cursor-pointer shrink-0 shadow-xs"
              >
                {isPlaying ? (
                  <Pause className="w-4 h-4 fill-current" />
                ) : (
                  <Play className="w-4 h-4 fill-current ml-0.5" />
                )}
              </button>

              {tracks.length > 1 && (
                <button
                  type="button"
                  onClick={handleNext}
                  aria-label="Next track"
                  className="w-7 h-7 rounded-[2px] bg-[#1e3152] hover:bg-[#2a4572] border border-[#4e6a96] flex items-center justify-center text-white cursor-pointer shrink-0"
                >
                  <SkipForward className="w-3.5 h-3.5" />
                </button>
              )}

              <div className="flex-1 min-w-0 flex items-center gap-2">
                <input
                  type="range"
                  min={0}
                  max={duration || 100}
                  step={0.5}
                  value={Math.min(currentTime, duration || 100)}
                  onChange={handleSeek}
                  aria-label="Seek timeline"
                  className="w-full accent-[#ff9933] cursor-pointer h-1.5"
                />
                <span className="text-[10px] font-mono text-[#9ec5f0] whitespace-nowrap">
                  {formatSeconds(currentTime)}/{formatSeconds(duration)}
                </span>
              </div>
            </div>

            {/* Volume Row */}
            <div className="flex items-center justify-between gap-2 pt-0.5 text-[10.5px] text-[#9ec5f0]">
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setMuted((m) => !m)}
                  aria-label={muted ? "Unmute" : "Mute"}
                  className="bg-transparent border-0 p-0 text-[#9ec5f0] hover:text-white cursor-pointer"
                >
                  {muted || volume === 0 ? (
                    <VolumeX className="w-3.5 h-3.5" />
                  ) : (
                    <Volume2 className="w-3.5 h-3.5" />
                  )}
                </button>
                <input
                  type="range"
                  min={0}
                  max={1}
                  step={0.05}
                  value={muted ? 0 : volume}
                  onChange={(e) => {
                    setMuted(false);
                    setVolume(Number(e.target.value));
                  }}
                  aria-label="Volume"
                  className="w-20 accent-[#6699cc] cursor-pointer h-1"
                />
              </div>
              <span className="font-mono text-[10px] text-[#7fa4d4]">
                {isPlaying ? "PLAYING" : "READY"}
              </span>
            </div>
          </div>
        ) : (
          /* EMBEDDED YOUTUBE / SPOTIFY / SOUNDCLOUD IN MATCHING RETRO CHROME */
          <div className="space-y-2">
            {!embedActive ? (
              <div className="flex items-center justify-between gap-2 bg-[#0b1322] border border-[#2f4568] p-2.5 rounded-[2px]">
                <button
                  type="button"
                  onClick={() => setEmbedActive(true)}
                  className="os-btn os-btn-orange !py-1.5 !px-3"
                >
                  <Play className="w-3.5 h-3.5 fill-current" />
                  Load &amp; Play {badge.label}
                </button>
                <div className="flex items-center gap-1.5">
                  {tracks.length > 1 && (
                    <>
                      <button
                        type="button"
                        onClick={handlePrev}
                        aria-label="Previous track"
                        className="w-7 h-7 rounded-[2px] bg-[#1e3152] border border-[#4e6a96] flex items-center justify-center text-white cursor-pointer"
                      >
                        <SkipBack className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={handleNext}
                        aria-label="Next track"
                        className="w-7 h-7 rounded-[2px] bg-[#1e3152] border border-[#4e6a96] flex items-center justify-center text-white cursor-pointer"
                      >
                        <SkipForward className="w-3.5 h-3.5" />
                      </button>
                    </>
                  )}
                  {currentTrack.sourceUrl && (
                    <a
                      href={currentTrack.sourceUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      title="Open original link"
                      className="text-[#9ec5f0] hover:text-white p-1"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  )}
                </div>
              </div>
            ) : (
              <div className="space-y-1.5">
                <div className="border border-[#3a5278] bg-black overflow-hidden rounded-[2px]">
                  <iframe
                    key={currentTrack.id}
                    src={currentTrack.embedUrl}
                    title={marqueeText}
                    width="100%"
                    height={
                      currentTrack.sourceType === "spotify"
                        ? 152
                        : currentTrack.sourceType === "soundcloud"
                          ? 130
                          : 185
                    }
                    allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
                    loading="lazy"
                    className="block border-0"
                  />
                </div>
                <div className="flex items-center justify-between text-[10.5px]">
                  <button
                    type="button"
                    onClick={() => setEmbedActive(false)}
                    className="text-[#9ec5f0] hover:text-white underline bg-transparent border-0 p-0 cursor-pointer"
                  >
                    Hide Player
                  </button>
                  {tracks.length > 1 && (
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={handlePrev}
                        className="text-[#ffcc99] hover:underline bg-transparent border-0 p-0 cursor-pointer font-bold"
                      >
                        « Prev
                      </button>
                      <button
                        type="button"
                        onClick={handleNext}
                        className="text-[#ffcc99] hover:underline bg-transparent border-0 p-0 cursor-pointer font-bold"
                      >
                        Next »
                      </button>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Mini-Playlist Drawer (when 2–5 tracks exist) */}
        {tracks.length > 1 && (
          <div className="border-t border-[#2d3e5e] pt-2 space-y-1">
            {tracks.map((track, idx) => {
              const active = idx === activeIndex;
              const tBadge = SOURCE_BADGES[track.sourceType];
              return (
                <button
                  key={track.id}
                  type="button"
                  onClick={() => setActiveIndex(idx)}
                  className={`w-full text-left px-2 py-1 rounded-[2px] flex items-center justify-between gap-2 text-[11px] cursor-pointer border ${
                    active
                      ? "bg-[#1c3259] border-[#6699cc] text-white font-bold"
                      : "bg-[#101827] border-transparent text-[#b8d4f4] hover:bg-[#19263e]"
                  }`}
                >
                  <span className="truncate">
                    <span className="font-mono text-[#ff9933] mr-1.5">{idx + 1}.</span>
                    {track.artist ? `${track.artist} — ` : ""}
                    {track.title}
                  </span>
                  <span
                    className="text-[9px] uppercase font-bold px-1 rounded-[2px] text-[#09111d] shrink-0"
                    style={{ backgroundColor: tBadge.color }}
                  >
                    {tBadge.label}
                  </span>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
