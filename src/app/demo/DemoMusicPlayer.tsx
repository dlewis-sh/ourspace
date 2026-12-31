"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  Disc3,
  Music,
  Pause,
  Play,
  SkipBack,
  SkipForward,
  Volume2,
  VolumeX,
} from "lucide-react";
import { DEMO_TRACKS } from "@/lib/demo-data";

export function DemoMusicPlayer({ highlight = false }: { highlight?: boolean }) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [volume, setVolume] = useState(0.5);
  const [muted, setMuted] = useState(false);
  const [elapsed, setElapsed] = useState(0);

  const audioCtxRef = useRef<AudioContext | null>(null);
  const timerRef = useRef<number | null>(null);
  const stepRef = useRef(0);
  const volumeRef = useRef(volume);
  const mutedRef = useRef(muted);

  const currentTrack = DEMO_TRACKS[activeIndex] ?? DEMO_TRACKS[0];

  useEffect(() => {
    volumeRef.current = volume;
    mutedRef.current = muted;
  }, [volume, muted]);

  function stopSynth() {
    if (timerRef.current !== null) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
    setIsPlaying(false);
  }

  function playStep(trackIdx: number) {
    const track = DEMO_TRACKS[trackIdx] ?? DEMO_TRACKS[0];
    const ctx = audioCtxRef.current;
    if (!ctx) return;

    const gainLevel = mutedRef.current ? 0 : volumeRef.current * 0.14;
    const now = ctx.currentTime;
    const step = stepRef.current;
    const noteFreq = track.notes[step % track.notes.length];
    const bassFreq = track.bassNotes[Math.floor((step % track.notes.length) / 4) % track.bassNotes.length];

    // Lead retro synth note
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = track.wave;
    osc.frequency.setValueAtTime(noteFreq, now);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(Math.max(0.001, gainLevel), now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.28);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.3);

    // Warm bass pulse on every 4th step
    if (step % 4 === 0) {
      const bassOsc = ctx.createOscillator();
      const bassGain = ctx.createGain();
      bassOsc.type = "sine";
      bassOsc.frequency.setValueAtTime(bassFreq, now);
      bassGain.gain.setValueAtTime(0.001, now);
      bassGain.gain.exponentialRampToValueAtTime(Math.max(0.001, gainLevel * 1.15), now + 0.03);
      bassGain.gain.exponentialRampToValueAtTime(0.0008, now + 0.65);
      bassOsc.connect(bassGain);
      bassGain.connect(ctx.destination);
      bassOsc.start(now);
      bassOsc.stop(now + 0.68);
    }

    stepRef.current += 1;
  }

  function startSynth(trackIdx: number) {
    stopSynth();
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;

    if (!audioCtxRef.current) {
      audioCtxRef.current = new AudioCtx();
    }
    if (audioCtxRef.current.state === "suspended") {
      audioCtxRef.current.resume().catch(() => {});
    }

    const track = DEMO_TRACKS[trackIdx] ?? DEMO_TRACKS[0];
    const stepMs = Math.round((60 / track.bpm / 2) * 1000);
    stepRef.current = 0;
    setElapsed(0);
    setIsPlaying(true);

    playStep(trackIdx);
    timerRef.current = window.setInterval(() => {
      playStep(trackIdx);
      setElapsed((prev) => (prev + stepMs / 1000) % 60);
    }, stepMs);
  }

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearInterval(timerRef.current);
      }
      if (audioCtxRef.current) {
        audioCtxRef.current.close().catch(() => {});
        audioCtxRef.current = null;
      }
    };
  }, []);

  function handleTogglePlay() {
    if (isPlaying) {
      stopSynth();
    } else {
      startSynth(activeIndex);
    }
  }

  function switchTrack(nextIdx: number) {
    const normalized = (nextIdx + DEMO_TRACKS.length) % DEMO_TRACKS.length;
    setActiveIndex(normalized);
    setElapsed(0);
    if (isPlaying) {
      startSynth(normalized);
    }
  }

  const secs = Math.floor(elapsed);
  const timeLabel = `0:${secs.toString().padStart(2, "0")}/1:00`;

  return (
    <div
      id="tour-music"
      className={`os-box overflow-hidden transition-shadow ${
        highlight ? "ring-4 ring-[#ff6600] shadow-lg" : ""
      }`}
    >
      <div className="os-box-header flex items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 truncate">
          <Music className="w-3.5 h-3.5 shrink-0" />
          <span className="truncate">Tom&rsquo;s Music Player</span>
        </span>
        <span className="px-1.5 py-0.5 rounded-[2px] text-[10px] font-bold bg-[#002266] text-[#d5e8fb] border border-[#336699] shrink-0">
          Web Audio Demo
        </span>
      </div>

      <div
        className="p-3 text-white space-y-2.5"
        style={{
          background: "linear-gradient(180deg, #243047 0%, #141c2b 55%, #0e1420 100%)",
        }}
      >
        {/* Top LCD Display + Equalizer */}
        <div className="flex items-center gap-2.5 bg-[#09111d] border border-[#3a5278] p-2 rounded-[2px]">
          <div className="w-11 h-11 bg-[#162642] border border-[#4e6a96] flex items-center justify-center shrink-0 text-[#ffcc99]">
            <Disc3 className={`w-6 h-6 ${isPlaying ? "animate-spin" : ""}`} />
          </div>

          <div className="min-w-0 flex-1">
            <div className="flex items-center justify-between gap-1.5 mb-0.5">
              <span
                className="text-[9.5px] font-bold uppercase px-1.5 py-0.5 rounded-[2px] text-[#09111d]"
                style={{ backgroundColor: currentTrack.badgeColor }}
              >
                {currentTrack.badge}
              </span>
              <span className="text-[10px] font-mono text-[#7fa4d4]">
                Track {activeIndex + 1}/{DEMO_TRACKS.length}
              </span>
            </div>

            <div className="overflow-hidden whitespace-nowrap font-mono text-[12px] font-bold text-[#7ef9ff]">
              <span
                className={
                  isPlaying ? "os-lcd-marquee inline-block" : "inline-block truncate max-w-full"
                }
              >
                ♪ {currentTrack.artist} - {currentTrack.title} ♪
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

        {/* Transport Controls */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => switchTrack(activeIndex - 1)}
            aria-label="Previous demo track"
            className="w-7 h-7 rounded-[2px] bg-[#1e3152] hover:bg-[#2a4572] border border-[#4e6a96] flex items-center justify-center text-white cursor-pointer shrink-0"
          >
            <SkipBack className="w-3.5 h-3.5" />
          </button>

          <button
            type="button"
            onClick={handleTogglePlay}
            aria-label={isPlaying ? "Pause demo music" : "Play demo music"}
            className="w-8 h-8 rounded-[2px] bg-[#ff6600] hover:bg-[#ff7f2a] border border-[#ffaa55] flex items-center justify-center text-white cursor-pointer shrink-0"
          >
            {isPlaying ? (
              <Pause className="w-4 h-4 fill-current" />
            ) : (
              <Play className="w-4 h-4 fill-current ml-0.5" />
            )}
          </button>

          <button
            type="button"
            onClick={() => switchTrack(activeIndex + 1)}
            aria-label="Next demo track"
            className="w-7 h-7 rounded-[2px] bg-[#1e3152] hover:bg-[#2a4572] border border-[#4e6a96] flex items-center justify-center text-white cursor-pointer shrink-0"
          >
            <SkipForward className="w-3.5 h-3.5" />
          </button>

          <div className="flex-1 min-w-0 flex items-center gap-2">
            <div className="w-full h-1.5 bg-[#09111d] border border-[#3a5278] rounded-[1px] overflow-hidden">
              <div
                className="h-full bg-[#ff9933] transition-all duration-300"
                style={{ width: `${Math.min(100, (elapsed / 60) * 100)}%` }}
              />
            </div>
            <span className="text-[10px] font-mono text-[#9ec5f0] whitespace-nowrap">
              {timeLabel}
            </span>
          </div>
        </div>

        {/* Volume Row */}
        <div className="flex items-center justify-between gap-2 text-[10.5px] text-[#9ec5f0]">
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
            {isPlaying ? "PLAYING" : "TAP PLAY"}
          </span>
        </div>

        {/* Mini Playlist */}
        <div className="border-t border-[#2d3e5e] pt-2 space-y-1">
          {DEMO_TRACKS.map((track, idx) => {
            const active = idx === activeIndex;
            return (
              <button
                key={track.id}
                type="button"
                onClick={() => switchTrack(idx)}
                className={`w-full text-left px-2 py-1 rounded-[2px] flex items-center justify-between gap-2 text-[11px] cursor-pointer border ${
                  active
                    ? "bg-[#1c3259] border-[#6699cc] text-white font-bold"
                    : "bg-[#101827] border-transparent text-[#b8d4f4] hover:bg-[#19263e]"
                }`}
              >
                <span className="truncate">
                  <span className="font-mono text-[#ff9933] mr-1.5">{idx + 1}.</span>
                  {track.artist} - {track.title}
                </span>
                <span
                  className="text-[9px] uppercase font-bold px-1 rounded-[2px] text-[#09111d] shrink-0"
                  style={{ backgroundColor: track.badgeColor }}
                >
                  {track.badge}
                </span>
              </button>
            );
          })}
        </div>

        <p className="text-[10px] text-[#8eb0dc] m-0 leading-snug">
          Real profiles support instant song search, Spotify/YouTube/SoundCloud links, or direct MP3 uploads.
        </p>
      </div>
    </div>
  );
}
