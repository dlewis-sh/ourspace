"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Code2,
  Compass,
  ExternalLink,
  Eye,
  EyeOff,
  GripVertical,
  Heart,
  LogIn,
  Mail,
  MessageSquare,
  Newspaper,
  Palette,
  RotateCcw,
  Send,
  Share2,
  Sparkles,
  Star,
  UserCheck,
  Users,
  X,
} from "lucide-react";
import {
  DEMO_BLOGS,
  DEMO_PROFILE,
  INITIAL_DEMO_BULLETINS,
  INITIAL_DEMO_COMMENTS,
  INITIAL_DEMO_FRIENDS,
  makeDemoAvatarSvg,
  type DemoBulletin,
  type DemoComment,
  type DemoFriend,
} from "@/lib/demo-data";
import { THEME_PRESETS, type ProfileThemeConfig } from "@/lib/themes";
import { buildProfileThemeCss } from "@/lib/css-sanitizer";
import { RETRO_STICKERS } from "@/lib/stickers";
import { siteConfig } from "@/lib/site-config";
import { Avatar } from "@/components/Avatar";
import { OnlineBadge } from "@/components/OnlineBadge";
import { ProfileBlinkiesBar } from "@/components/ProfileBlinkiesBar";
import { SparkleCursor } from "@/components/SparkleCursor";
import { StickerBadge } from "@/components/StickerBadge";
import { DemoMusicPlayer } from "./DemoMusicPlayer";

type DemoTab = "profile" | "bulletins" | "blogs";

interface TourStep {
  id: string;
  title: string;
  summary: string;
  tab: DemoTab;
  targetId: string;
}

const TOUR_STEPS: TourStep[] = [
  {
    id: "welcome",
    title: "1. Classic 2006 Profile (Zero Algorithms)",
    summary:
      "Every member gets a classic two-column profile with status, mood, interests, blinkies, and safe 2006 HTML blurbs. No algorithmic feeds, no ads, no tracking.",
    tab: "profile",
    targetId: "tour-profile-top",
  },
  {
    id: "themes",
    title: "2. Live Theme Studio & Plain View Escape",
    summary:
      "Click any of the 7 built-in presets below, toggle the sparkle cursor, or test scoped Custom CSS live. Hit 'Plain View' anytime if a friend's glitter theme gets too wild!",
    tab: "profile",
    targetId: "tour-theme-bar",
  },
  {
    id: "music",
    title: "3. Retro Flash-Era Profile Music Player",
    summary:
      "Tap Play on Tom's Music Player to hear the built-in synth demo and watch the retro equalizer come alive. Real profiles support song search, Spotify/YouTube/SoundCloud links, or MP3 uploads.",
    tab: "profile",
    targetId: "tour-music",
  },
  {
    id: "top8",
    title: "4. Interactive Top 8 Friends",
    summary:
      "Drag and drop Tom's Top 8 (or tap the arrows on mobile) to shuffle the rankings live right here. Nothing is saved to the server, so play around freely!",
    tab: "profile",
    targetId: "tour-top8",
  },
  {
    id: "wall",
    title: "5. Comment Wall, Stickers & Bulletins",
    summary:
      "Try leaving a test wall comment with a 2006 sticker below, or click the Bulletins & Blogs tabs in the blue nav bar to explore chronological feeds.",
    tab: "profile",
    targetId: "tour-comments",
  },
];

const GITHUB_URL = "https://github.com/dlewis-sh/ourspace";

export function DemoTourClient() {
  const [activeTab, setActiveTab] = useState<DemoTab>("profile");
  const [tourOpen, setTourOpen] = useState(true);
  const [tourStepIndex, setTourStepIndex] = useState(0);

  // Live theme sandbox state
  const [selectedPresetId, setSelectedPresetId] = useState<string>("classic-2006");
  const [plainView, setPlainView] = useState(false);
  const [sparkleOverride, setSparkleOverride] = useState<boolean | null>(null);
  const [showCssSandbox, setShowCssSandbox] = useState(false);
  const [customCss, setCustomCss] = useState(
    "/* Try editing live scoped CSS! */\n.os-box {\n  border-style: solid;\n}"
  );

  // Interactive Top 8 state
  const [friends, setFriends] = useState<DemoFriend[]>(INITIAL_DEMO_FRIENDS);
  const [draggedId, setDraggedId] = useState<string | null>(null);
  const [selectedFriend, setSelectedFriend] = useState<DemoFriend | null>(null);

  // Interactive Comment Wall state
  const [comments, setComments] = useState<DemoComment[]>(INITIAL_DEMO_COMMENTS);
  const [commentAuthor, setCommentAuthor] = useState("");
  const [commentBody, setCommentBody] = useState("");
  const [selectedSticker, setSelectedSticker] = useState<string>("");
  const [commentToast, setCommentToast] = useState<string | null>(null);

  // Interactive Bulletins state
  const [bulletins, setBulletins] = useState<DemoBulletin[]>(INITIAL_DEMO_BULLETINS);
  const [bulletinSubject, setBulletinSubject] = useState("");
  const [bulletinBody, setBulletinBody] = useState("");

  // Active blog reader state
  const [expandedBlogId, setExpandedBlogId] = useState<string>(DEMO_BLOGS[0].id);

  const activePreset = useMemo(
    () => THEME_PRESETS.find((p) => p.id === selectedPresetId) ?? THEME_PRESETS[0],
    [selectedPresetId]
  );

  const effectiveTheme: ProfileThemeConfig = useMemo(
    () => ({
      ...activePreset.config,
      sparkleCursor:
        sparkleOverride !== null ? sparkleOverride : activePreset.config.sparkleCursor,
    }),
    [activePreset, sparkleOverride]
  );

  const showCustomTheme =
    !plainView &&
    (selectedPresetId !== "classic-2006" ||
      effectiveTheme.sparkleCursor ||
      customCss.trim().length > 0);

  const scopedThemeCss = useMemo(() => {
    if (!showCustomTheme) return "";
    return buildProfileThemeCss(effectiveTheme, customCss, "", ".profile-canvas");
  }, [showCustomTheme, effectiveTheme, customCss]);

  const currentTourStep = TOUR_STEPS[tourStepIndex] ?? TOUR_STEPS[0];

  function goToTourStep(nextIdx: number) {
    const clamped = Math.max(0, Math.min(TOUR_STEPS.length - 1, nextIdx));
    const step = TOUR_STEPS[clamped];
    setTourStepIndex(clamped);
    setActiveTab(step.tab);
    setTourOpen(true);

    window.setTimeout(() => {
      const el = document.getElementById(step.targetId);
      if (el) {
        el.scrollIntoView({ behavior: "smooth", block: "center" });
      }
    }, 60);
  }

  function handleSelectPreset(presetId: string) {
    setSelectedPresetId(presetId);
    setPlainView(false);
    setSparkleOverride(null);
  }

  function moveFriend(index: number, direction: -1 | 1) {
    const target = index + direction;
    if (target < 0 || target >= friends.length) return;
    setFriends((prev) => {
      const next = [...prev];
      const [item] = next.splice(index, 1);
      next.splice(target, 0, item);
      return next;
    });
  }

  function handleDropFriend(targetId: string) {
    if (!draggedId || draggedId === targetId) return;
    setFriends((prev) => {
      const fromIdx = prev.findIndex((f) => f.id === draggedId);
      const toIdx = prev.findIndex((f) => f.id === targetId);
      if (fromIdx === -1 || toIdx === -1) return prev;
      const next = [...prev];
      const [moved] = next.splice(fromIdx, 1);
      next.splice(toIdx, 0, moved);
      return next;
    });
    setDraggedId(null);
  }

  function handlePostDemoComment(e: React.FormEvent) {
    e.preventDefault();
    const trimmedBody = commentBody.trim();
    if (!trimmedBody && !selectedSticker) return;

    const cleanName = commentAuthor.trim() || "Guest Visitor";
    const newComment: DemoComment = {
      id: `demo-c-${Date.now()}`,
      authorName: cleanName.slice(0, 28),
      authorUsername: "guest",
      authorBg: "#003399",
      authorEmoji: "🌟",
      body: trimmedBody,
      stickerCode: selectedSticker || null,
      createdLabel: "Just now (demo)",
    };

    setComments((prev) => [newComment, ...prev]);
    setCommentBody("");
    setSelectedSticker("");
    setCommentToast("Comment posted in your browser sandbox!");
    window.setTimeout(() => setCommentToast(null), 3500);
  }

  function handlePostDemoBulletin(e: React.FormEvent) {
    e.preventDefault();
    if (!bulletinSubject.trim() || !bulletinBody.trim()) return;
    const nextBulletin: DemoBulletin = {
      id: `demo-b-${Date.now()}`,
      authorName: commentAuthor.trim() || "Guest Visitor",
      authorBg: "#003399",
      authorEmoji: "🌟",
      subject: bulletinSubject.trim().slice(0, 100),
      body: bulletinBody.trim().slice(0, 400),
      createdLabel: "Just now (demo)",
      repliesCount: 0,
    };
    setBulletins((prev) => [prev[0], nextBulletin, ...prev.slice(1)]);
    setBulletinSubject("");
    setBulletinBody("");
  }

  function resetDemo() {
    setSelectedPresetId("classic-2006");
    setPlainView(false);
    setSparkleOverride(null);
    setCustomCss("/* Try editing live scoped CSS! */\n.os-box {\n  border-style: solid;\n}");
    setFriends(INITIAL_DEMO_FRIENDS);
    setComments(INITIAL_DEMO_COMMENTS);
    setBulletins(INITIAL_DEMO_BULLETINS);
    setSelectedFriend(null);
  }

  return (
    <div className="os-shell flex flex-col">
      {/* Classic Top Blue Bar (Demo Mode) */}
      <header
        style={{ backgroundColor: "var(--os-nav-bg)" }}
        className="text-white px-3 sm:px-5 py-2.5 border-b border-[#001a4d]"
      >
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex items-center gap-2.5">
            <Link
              href="/demo"
              className="flex items-center gap-2 text-white hover:text-[#ffcc99] hover:no-underline"
            >
              <span className="inline-flex items-center justify-center w-7 h-7 rounded-[3px] bg-white text-[#003399]">
                <Users className="w-4 h-4" />
              </span>
              <div>
                <div className="text-[18px] font-bold tracking-tight leading-none">
                  {siteConfig.name}
                  <span className="text-[#ffcc99] text-[11px] font-normal ml-1">demo</span>
                </div>
                <div className="text-[10.5px] text-[#b8d4f4] mt-0.5">
                  Interactive 2006 Tour · No Login Required
                </div>
              </div>
            </Link>
          </div>

          <div className="flex flex-wrap items-center gap-2 text-[11.5px]">
            <a
              href={GITHUB_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 bg-[#002266] hover:bg-[#001a4d] text-[#ffcc99] hover:text-white border border-[#336699] px-2.5 py-1 rounded-[2px] font-bold hover:no-underline"
            >
              <Star className="w-3.5 h-3.5" />
              GitHub Repo
              <ExternalLink className="w-3 h-3 opacity-80" />
            </a>
            <Link
              href="/login"
              className="inline-flex items-center gap-1 bg-[#ff6600] hover:bg-[#ff7a1f] text-white border border-[#ffaa55] px-2.5 py-1 rounded-[2px] font-bold hover:no-underline"
            >
              <LogIn className="w-3.5 h-3.5" />
              Sign In / Invite Code
            </Link>
          </div>
        </div>
      </header>

      {/* Classic Sub-Nav Bar (Interactive Demo Views) */}
      <nav
        style={{ backgroundColor: "var(--os-subnav-bg)" }}
        className="px-3 sm:px-5 py-1.5 border-b border-[#336699] flex flex-wrap items-center justify-between gap-2 text-[12px] font-bold"
      >
        <div className="flex flex-wrap items-center gap-1 sm:gap-2">
          <button
            type="button"
            onClick={() => setActiveTab("profile")}
            className={`px-2.5 py-1 rounded-[2px] cursor-pointer border-0 font-bold text-[12px] inline-flex items-center gap-1 ${
              activeTab === "profile"
                ? "bg-[#003399] text-white"
                : "bg-transparent text-white hover:bg-[#5285bd]"
            }`}
          >
            <Users className="w-3.5 h-3.5" />
            Tom&rsquo;s Profile
          </button>
          <span className="text-[#cce0f5] select-none">|</span>
          <button
            type="button"
            onClick={() => setActiveTab("bulletins")}
            className={`px-2.5 py-1 rounded-[2px] cursor-pointer border-0 font-bold text-[12px] inline-flex items-center gap-1 ${
              activeTab === "bulletins"
                ? "bg-[#003399] text-white"
                : "bg-transparent text-white hover:bg-[#5285bd]"
            }`}
          >
            <Newspaper className="w-3.5 h-3.5" />
            Bulletins ({bulletins.length})
          </button>
          <span className="text-[#cce0f5] select-none">|</span>
          <button
            type="button"
            onClick={() => setActiveTab("blogs")}
            className={`px-2.5 py-1 rounded-[2px] cursor-pointer border-0 font-bold text-[12px] inline-flex items-center gap-1 ${
              activeTab === "blogs"
                ? "bg-[#003399] text-white"
                : "bg-transparent text-white hover:bg-[#5285bd]"
            }`}
          >
            <BookOpen className="w-3.5 h-3.5" />
            Blogs ({DEMO_BLOGS.length})
          </button>
        </div>

        <div className="flex items-center gap-2">
          {!tourOpen && (
            <button
              type="button"
              onClick={() => setTourOpen(true)}
              className="px-2 py-0.5 rounded-[2px] bg-[#fff8e7] text-[#993d00] border border-[#ff9933] text-[11px] font-bold cursor-pointer inline-flex items-center gap-1"
            >
              <Compass className="w-3 h-3" />
              Show Tour
            </button>
          )}
          <button
            type="button"
            onClick={resetDemo}
            title="Reset demo theme, Top 8, and comments"
            className="px-2 py-0.5 rounded-[2px] bg-[#002266] text-[#d5e8fb] hover:text-white border border-[#336699] text-[11px] font-bold cursor-pointer inline-flex items-center gap-1"
          >
            <RotateCcw className="w-3 h-3" />
            Reset Demo
          </button>
        </div>
      </nav>

      {/* Main Content */}
      <main className="flex-1 p-3 sm:p-5 space-y-4">
        {/* Guided Tour Banner */}
        {tourOpen && (
          <div className="os-alert-box p-3 sm:p-3.5 space-y-2.5">
            <div className="flex items-start justify-between gap-2">
              <div className="space-y-1 min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1 bg-[#ff6600] text-white text-[10px] font-bold uppercase px-1.5 py-0.5 rounded-[2px]">
                    <Compass className="w-3 h-3" />
                    Guided Tour · Step {tourStepIndex + 1} of {TOUR_STEPS.length}
                  </span>
                  <strong className="text-[13px] text-[#993d00]">
                    {currentTourStep.title}
                  </strong>
                </div>
                <p className="text-[12px] text-[#333] m-0 leading-relaxed">
                  {currentTourStep.summary}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setTourOpen(false)}
                aria-label="Close guided tour"
                className="text-[#993d00] hover:text-[#662200] bg-transparent border-0 p-1 cursor-pointer shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-[#f0c896]">
              <div className="flex flex-wrap items-center gap-1">
                {TOUR_STEPS.map((step, idx) => (
                  <button
                    key={step.id}
                    type="button"
                    onClick={() => goToTourStep(idx)}
                    className={`px-2 py-0.5 text-[11px] font-bold rounded-[2px] border cursor-pointer ${
                      idx === tourStepIndex
                        ? "bg-[#ff6600] text-white border-[#cc5500]"
                        : "bg-white text-[#993d00] border-[#e6b37e] hover:bg-[#ffedd5]"
                    }`}
                  >
                    {idx + 1}
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  disabled={tourStepIndex === 0}
                  onClick={() => goToTourStep(tourStepIndex - 1)}
                  className="os-btn !py-1 !px-2.5 !text-[11px] disabled:opacity-45"
                >
                  <ArrowLeft className="w-3 h-3" />
                  Prev
                </button>
                {tourStepIndex < TOUR_STEPS.length - 1 ? (
                  <button
                    type="button"
                    onClick={() => goToTourStep(tourStepIndex + 1)}
                    className="os-btn os-btn-orange !py-1 !px-2.5 !text-[11px]"
                  >
                    Next Stop
                    <ArrowRight className="w-3 h-3" />
                  </button>
                ) : (
                  <a
                    href={GITHUB_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="os-btn os-btn-primary !py-1 !px-2.5 !text-[11px]"
                  >
                    <Star className="w-3 h-3" />
                    Explore on GitHub
                  </a>
                )}
              </div>
            </div>
          </div>
        )}

        {/* ================= TAB 1: INTERACTIVE PROFILE SANDBOX ================= */}
        {activeTab === "profile" && (
          <div className="space-y-3">
            {/* Live Theme & Customization Switcher */}
            <div
              id="tour-theme-bar"
              className={`bg-[#f4f8fd] border-2 border-[#6699cc] p-3 space-y-2.5 transition-shadow ${
                tourOpen && currentTourStep.id === "themes"
                  ? "ring-4 ring-[#ff6600] shadow-md"
                  : ""
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-1.5 text-[12px] font-bold text-[#003399]">
                  <Palette className="w-4 h-4 text-[#ff6600]" />
                  <span>Try Live Profile Themes:</span>
                </div>
                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() =>
                      setSparkleOverride((prev) =>
                        prev === null ? !activePreset.config.sparkleCursor : !prev
                      )
                    }
                    className={`os-btn !py-1 !px-2 !text-[11px] ${
                      effectiveTheme.sparkleCursor && !plainView
                        ? "!bg-[#fdf2f8] !border-[#db2777] !text-[#9d174d]"
                        : ""
                    }`}
                  >
                    <Sparkles className="w-3 h-3" />
                    Sparkles: {effectiveTheme.sparkleCursor && !plainView ? "ON" : "OFF"}
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowCssSandbox((v) => !v)}
                    className="os-btn !py-1 !px-2 !text-[11px]"
                  >
                    <Code2 className="w-3 h-3" />
                    {showCssSandbox ? "Hide Custom CSS" : "Try Live CSS"}
                  </button>
                  <button
                    type="button"
                    onClick={() => setPlainView((v) => !v)}
                    className={`os-btn !py-1 !px-2 !text-[11px] ${
                      plainView ? "os-btn-orange" : ""
                    }`}
                  >
                    {plainView ? (
                      <>
                        <Eye className="w-3 h-3" />
                        Show Theme
                      </>
                    ) : (
                      <>
                        <EyeOff className="w-3 h-3" />
                        Plain View
                      </>
                    )}
                  </button>
                </div>
              </div>

              <div className="flex flex-wrap gap-1.5">
                {THEME_PRESETS.map((preset) => {
                  const active = selectedPresetId === preset.id && !plainView;
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => handleSelectPreset(preset.id)}
                      className={`px-2.5 py-1 rounded-[2px] text-[11.5px] font-bold border cursor-pointer inline-flex items-center gap-1.5 transition-all ${
                        active
                          ? "bg-[#003399] text-white border-[#001a4d]"
                          : "bg-white text-[#003399] border-[#99bce0] hover:bg-[#e8f2fc]"
                      }`}
                    >
                      <span
                        className="w-2.5 h-2.5 rounded-full border border-black/25 shrink-0"
                        style={{ backgroundColor: preset.config.boxHeaderBg }}
                      />
                      {preset.name}
                    </button>
                  );
                })}
              </div>

              {showCssSandbox && (
                <div className="pt-1 space-y-1.5">
                  <div className="text-[11px] text-[#335577]">
                    Edit safe CSS below (automatically sanitized &amp; scoped to{" "}
                    <code>.profile-canvas</code> so it can never break the navbar):
                  </div>
                  <textarea
                    rows={3}
                    value={customCss}
                    onChange={(e) => {
                      setPlainView(false);
                      setCustomCss(e.target.value);
                    }}
                    className="os-textarea font-mono !text-[12px]"
                  />
                </div>
              )}
            </div>

            {showCustomTheme && (
              <>
                <style dangerouslySetInnerHTML={{ __html: scopedThemeCss }} />
                <SparkleCursor enabled={effectiveTheme.sparkleCursor} />
              </>
            )}

            {/* Authentic Scoped Profile Canvas */}
            <div className="profile-canvas space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-start">
                {/* ================= LEFT COLUMN ================= */}
                <div className="md:col-span-5 space-y-4">
                  {/* Identity Block */}
                  <div
                    id="tour-profile-top"
                    className={`space-y-2.5 rounded-[2px] transition-shadow ${
                      tourOpen && currentTourStep.id === "welcome"
                        ? "ring-4 ring-[#ff6600] p-2"
                        : ""
                    }`}
                  >
                    <div className="flex flex-wrap items-center gap-2">
                      <h1 className="text-[20px] font-bold m-0 leading-tight">
                        {DEMO_PROFILE.displayName}
                      </h1>
                      <span className="inline-flex items-center gap-0.5 bg-[#ffcc99] border border-[#ff9933] text-[#993d00] px-1.5 py-0.5 text-[10px] font-bold uppercase">
                        <Star className="w-2.5 h-2.5 fill-current" />
                        Founder
                      </span>
                    </div>

                    {showCustomTheme && (
                      <ProfileBlinkiesBar badgeIds={effectiveTheme.badges} />
                    )}

                    <div className="flex flex-col sm:flex-row gap-3.5 items-start">
                      <div className="shrink-0">
                        <Avatar
                          src={DEMO_PROFILE.avatarUrl}
                          name={DEMO_PROFILE.displayName}
                          size={148}
                        />
                        <div className="text-[11px] mt-1.5 flex items-center gap-2">
                          <span className="opacity-75">View My:</span>
                          <button
                            type="button"
                            onClick={() => setActiveTab("bulletins")}
                            className="bg-transparent border-0 p-0 font-bold underline cursor-pointer text-inherit"
                          >
                            Bulletins
                          </button>
                          <span className="opacity-50">|</span>
                          <button
                            type="button"
                            onClick={() => setActiveTab("blogs")}
                            className="bg-transparent border-0 p-0 font-bold underline cursor-pointer text-inherit"
                          >
                            Blog
                          </button>
                        </div>
                      </div>

                      <div className="text-[12px] space-y-1.5 min-w-0 flex-1 overflow-hidden">
                        <div className="overflow-hidden max-w-full">
                          <div
                            className={
                              showCustomTheme && effectiveTheme.marqueeHeadline
                                ? "os-marquee italic font-semibold"
                                : "italic font-semibold"
                            }
                          >
                            &ldquo;{DEMO_PROFILE.headline}&rdquo;
                          </div>
                        </div>

                        <div className="space-y-0.5 pt-1">
                          <div>{DEMO_PROFILE.gender}</div>
                          <div>{DEMO_PROFILE.age} years old</div>
                          <div>{DEMO_PROFILE.location}</div>
                        </div>

                        <div className="pt-1">
                          <OnlineBadge />
                        </div>

                        <div className="pt-1 text-[11.5px]">
                          <strong>Mood:</strong> {DEMO_PROFILE.moodEmoji}{" "}
                          {DEMO_PROFILE.moodText}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Contacting Tom Box */}
                  <div className="os-box">
                    <div className="os-box-header">
                      Contacting {DEMO_PROFILE.displayName}
                    </div>
                    <div className="p-2.5 grid grid-cols-2 gap-x-3 gap-y-2 text-[11.5px] font-bold">
                      <a
                        href="#tour-comments"
                        className="inline-flex items-center gap-1.5"
                      >
                        <MessageSquare className="w-3.5 h-3.5 text-[#ff6600]" />
                        Leave Comment
                      </a>
                      <span className="inline-flex items-center gap-1.5 text-[#137a13]">
                        <UserCheck className="w-3.5 h-3.5" />
                        Everyone&rsquo;s Friend
                      </span>
                      <button
                        type="button"
                        onClick={() => setActiveTab("bulletins")}
                        className="inline-flex items-center gap-1.5 bg-transparent border-0 p-0 font-bold text-[11.5px] cursor-pointer text-left text-inherit hover:underline"
                      >
                        <Share2 className="w-3.5 h-3.5 text-[#336699]" />
                        Read Bulletins
                      </button>
                      <a
                        href="#tour-top8"
                        className="inline-flex items-center gap-1.5"
                      >
                        <Heart className="w-3.5 h-3.5 text-[#cc0066]" />
                        Shuffle Top 8
                      </a>
                      <a
                        href={GITHUB_URL}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5"
                      >
                        <Star className="w-3.5 h-3.5 text-[#ff6600]" />
                        Star on GitHub
                      </a>
                      <Link
                        href="/login"
                        className="inline-flex items-center gap-1.5"
                      >
                        <Mail className="w-3.5 h-3.5 text-[#336699]" />
                        Join / Sign In
                      </Link>
                    </div>
                  </div>

                  {/* Interactive Retro Flash-Era Music Player */}
                  <DemoMusicPlayer
                    highlight={tourOpen && currentTourStep.id === "music"}
                  />

                  {/* Classic Two-Tone Interests Table */}
                  <div className="os-box">
                    <div className="os-box-header">
                      {DEMO_PROFILE.displayName}&rsquo;s Interests
                    </div>
                    <div className="p-1">
                      <table className="os-classic-table">
                        <tbody>
                          {DEMO_PROFILE.interests.map((row) => (
                            <tr key={row.label}>
                              <th>{row.label}</th>
                              <td>{row.value}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>

                  {/* Classic Two-Tone Details Table */}
                  <div className="os-box">
                    <div className="os-box-header">
                      {DEMO_PROFILE.displayName}&rsquo;s Details
                    </div>
                    <div className="p-1">
                      <table className="os-classic-table">
                        <tbody>
                          {DEMO_PROFILE.details.map((row) => (
                            <tr key={row.label}>
                              <th>{row.label}</th>
                              <td>{row.value}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>

                {/* ================= RIGHT COLUMN ================= */}
                <div className="md:col-span-7 space-y-4">
                  {/* Extended Network Banner */}
                  <div className="os-extended-banner">
                    <span>Tom is in your extended network (Demo Mode)</span>
                  </div>

                  {/* Status Strip */}
                  <div className="os-alert-box px-3.5 py-2.5 text-[12.5px]">
                    <strong className="text-[#cc5500]">Tom is:</strong>{" "}
                    <span>{DEMO_PROFILE.statusText}</span>
                  </div>

                  {/* Latest Blog Entries */}
                  <div className="px-1 space-y-1.5 text-[12.5px]">
                    <div className="font-bold">
                      Tom&rsquo;s Latest Blog Entry{" "}
                      <span className="font-normal text-[11.5px]">
                        [
                        <button
                          type="button"
                          onClick={() => setActiveTab("blogs")}
                          className="bg-transparent border-0 p-0 font-semibold underline cursor-pointer text-inherit"
                        >
                          View All Blog Entries
                        </button>
                        ]
                      </span>
                    </div>
                    <ul className="m-0 pl-0 list-none space-y-1">
                      {DEMO_BLOGS.map((blog) => (
                        <li key={blog.id} className="text-[12px]">
                          <span className="font-semibold">{blog.title}</span>{" "}
                          <span className="opacity-70 text-[11px]">
                            ({blog.category})
                          </span>{" "}
                          (
                          <button
                            type="button"
                            onClick={() => {
                              setExpandedBlogId(blog.id);
                              setActiveTab("blogs");
                            }}
                            className="bg-transparent border-0 p-0 font-bold underline cursor-pointer text-inherit"
                          >
                            view more
                          </button>
                          )
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Blurbs */}
                  <div className="space-y-3">
                    <div className="os-orange-bar">Tom&rsquo;s Blurbs</div>
                    <div className="px-2 space-y-4 text-[12.5px]">
                      <div>
                        <h2 className="text-[13px] font-bold text-[#ff6600] m-0 mb-1">
                          About me:
                        </h2>
                        <div
                          className="space-y-2"
                          dangerouslySetInnerHTML={{
                            __html: DEMO_PROFILE.aboutMeHtml,
                          }}
                        />
                      </div>
                      <div>
                        <h2 className="text-[13px] font-bold text-[#ff6600] m-0 mb-1">
                          Who I&rsquo;d like to meet:
                        </h2>
                        <div
                          dangerouslySetInnerHTML={{
                            __html: DEMO_PROFILE.whoIdLikeToMeetHtml,
                          }}
                        />
                      </div>
                    </div>
                  </div>

                  {/* Interactive Top 8 Friend Space */}
                  <div
                    id="tour-top8"
                    className={`space-y-2.5 pt-2 rounded-[2px] transition-shadow ${
                      tourOpen && currentTourStep.id === "top8"
                        ? "ring-4 ring-[#ff6600] p-2"
                        : ""
                    }`}
                  >
                    <div className="os-orange-bar flex flex-wrap items-center justify-between gap-2">
                      <span>Tom&rsquo;s Friend Space</span>
                      <span className="text-[11px] font-semibold inline-flex items-center gap-1">
                        <GripVertical className="w-3 h-3" />
                        Drag or tap arrows to reorder Top 8!
                      </span>
                    </div>

                    <div className="px-2 space-y-3">
                      <div className="text-[12.5px] font-bold">
                        Tom has <span className="text-[#cc0000]">8</span> friends
                        in this demo.
                      </div>

                      {selectedFriend && (
                        <div className="os-alert-box p-2.5 flex items-center justify-between gap-2 text-[12px]">
                          <div>
                            <strong>{selectedFriend.displayName}</strong>{" "}
                            <span className="opacity-75">
                              (@{selectedFriend.username})
                            </span>
                            : &ldquo;{selectedFriend.tagline}&rdquo;
                          </div>
                          <button
                            type="button"
                            onClick={() => setSelectedFriend(null)}
                            className="bg-transparent border-0 p-0.5 cursor-pointer text-[#993d00]"
                            aria-label="Close friend card"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      )}

                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                        {friends.map((friend, idx) => (
                          <div
                            key={friend.id}
                            draggable
                            onDragStart={() => setDraggedId(friend.id)}
                            onDragOver={(e) => e.preventDefault()}
                            onDrop={() => handleDropFriend(friend.id)}
                            className={`flex flex-col items-center text-center p-1.5 rounded-[2px] border transition-all cursor-grab active:cursor-grabbing ${
                              draggedId === friend.id
                                ? "opacity-50 border-dashed border-[#ff6600]"
                                : "border-transparent hover:border-[#6699cc]/60"
                            }`}
                          >
                            <div className="flex items-center gap-1 mb-1 max-w-full">
                              <span className="text-[10px] font-mono opacity-70">
                                #{idx + 1}
                              </span>
                              <button
                                type="button"
                                onClick={() => setSelectedFriend(friend)}
                                className="text-[11.5px] font-bold truncate bg-transparent border-0 p-0 cursor-pointer text-inherit hover:underline"
                              >
                                {friend.displayName}
                              </button>
                            </div>
                            <button
                              type="button"
                              onClick={() => setSelectedFriend(friend)}
                              className="bg-transparent border-0 p-0 cursor-pointer"
                            >
                              <Avatar
                                src={makeDemoAvatarSvg(
                                  friend.displayName,
                                  friend.avatarBg,
                                  friend.avatarAccent,
                                  friend.emoji
                                )}
                                name={friend.displayName}
                                size={92}
                              />
                            </button>
                            <div className="mt-1 flex items-center gap-1">
                              <button
                                type="button"
                                disabled={idx === 0}
                                onClick={() => moveFriend(idx, -1)}
                                aria-label={`Move ${friend.displayName} up`}
                                className="px-1.5 py-0.5 text-[10px] font-bold border border-[#6699cc] bg-white text-[#003399] rounded-[2px] cursor-pointer disabled:opacity-35"
                              >
                                ←
                              </button>
                              <button
                                type="button"
                                disabled={idx === friends.length - 1}
                                onClick={() => moveFriend(idx, 1)}
                                aria-label={`Move ${friend.displayName} down`}
                                className="px-1.5 py-0.5 text-[10px] font-bold border border-[#6699cc] bg-white text-[#003399] rounded-[2px] cursor-pointer disabled:opacity-35"
                              >
                                →
                              </button>
                            </div>
                            {friend.online && (
                              <span className="mt-1">
                                <OnlineBadge compact />
                              </span>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Interactive Comment Wall + 2006 Stickers */}
                  <div
                    id="tour-comments"
                    className={`space-y-3 pt-2 rounded-[2px] transition-shadow ${
                      tourOpen && currentTourStep.id === "wall"
                        ? "ring-4 ring-[#ff6600] p-2"
                        : ""
                    }`}
                  >
                    <div className="os-orange-bar flex items-center justify-between">
                      <span>Tom&rsquo;s Friends Comments</span>
                      <span className="text-[11px] font-normal">
                        Displaying {comments.length} of {comments.length} comments
                      </span>
                    </div>

                    {/* Interactive Demo Comment Composer */}
                    <form
                      onSubmit={handlePostDemoComment}
                      className="os-box p-3 space-y-2.5"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <strong className="text-[12px]">
                          Leave a Demo Wall Comment (browser sandbox):
                        </strong>
                        {commentToast && (
                          <span className="text-[11px] font-bold text-[#137a13]">
                            ✓ {commentToast}
                          </span>
                        )}
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                        <input
                          type="text"
                          value={commentAuthor}
                          onChange={(e) => setCommentAuthor(e.target.value)}
                          placeholder="Your name (optional)"
                          className="os-input sm:col-span-1"
                        />
                        <input
                          type="text"
                          value={commentBody}
                          onChange={(e) => setCommentBody(e.target.value)}
                          placeholder="Say hi, drop a PC4PC, or pick a 2006 sticker..."
                          className="os-input sm:col-span-2"
                        />
                      </div>

                      {/* Built-in 2006 Sticker Picker */}
                      <div className="space-y-1">
                        <div className="text-[11px] opacity-80 font-semibold">
                          Optional 2006 Sticker:
                        </div>
                        <div className="flex flex-wrap gap-1.5">
                          {RETRO_STICKERS.map((sticker) => {
                            const active = selectedSticker === sticker.code;
                            return (
                              <button
                                key={sticker.code}
                                type="button"
                                onClick={() =>
                                  setSelectedSticker(active ? "" : sticker.code)
                                }
                                className={`px-2 py-1 text-[10.5px] font-bold rounded-[2px] border cursor-pointer ${
                                  active
                                    ? "bg-[#003399] text-white border-[#001a4d]"
                                    : "bg-white text-[#222] border-[#99bce0] hover:bg-[#eef6ff]"
                                }`}
                              >
                                {sticker.emoji} {sticker.label}
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[10.5px] opacity-75">
                          Sandbox only — resets when you refresh.
                        </span>
                        <button
                          type="submit"
                          className="os-btn os-btn-orange !py-1.5 !px-3"
                        >
                          <Send className="w-3.5 h-3.5" />
                          Post Demo Comment
                        </button>
                      </div>
                    </form>

                    {/* Classic Two-Column Comment Table */}
                    <div className="space-y-2.5">
                      {comments.map((c) => (
                        <div
                          key={c.id}
                          className="os-box grid grid-cols-1 sm:grid-cols-12 overflow-hidden"
                        >
                          <div className="sm:col-span-3 p-2.5 flex sm:flex-col items-center gap-2 text-center border-b sm:border-b-0 sm:border-r border-[#6699cc]/40 bg-black/[0.03]">
                            <Avatar
                              src={makeDemoAvatarSvg(
                                c.authorName,
                                c.authorBg,
                                "#1e293b",
                                c.authorEmoji
                              )}
                              name={c.authorName}
                              size={64}
                            />
                            <div className="text-[11.5px] font-bold truncate max-w-full">
                              {c.authorName}
                            </div>
                          </div>
                          <div className="sm:col-span-9 p-2.5 space-y-2 text-[12px]">
                            <div className="text-[10.5px] opacity-70 font-semibold">
                              {c.createdLabel}
                            </div>
                            {c.stickerCode && <StickerBadge code={c.stickerCode} />}
                            {c.body && <p className="m-0 leading-relaxed">{c.body}</p>}

                            {c.replies && c.replies.length > 0 && (
                              <div className="mt-2 pl-3 border-l-2 border-[#ff9933] space-y-1.5">
                                {c.replies.map((reply) => (
                                  <div key={reply.id} className="text-[11.5px]">
                                    <strong>{reply.authorName}</strong>{" "}
                                    <span className="opacity-65 text-[10.5px]">
                                      ({reply.createdLabel})
                                    </span>
                                    : {reply.body}
                                  </div>
                                ))}
                              </div>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ================= TAB 2: CHRONOLOGICAL BULLETINS PREVIEW ================= */}
        {activeTab === "bulletins" && (
          <div className="space-y-4">
            <div className="os-box">
              <div className="os-orange-bar flex items-center justify-between">
                <span>Family &amp; Friends Bulletin Board (Chronological Demo)</span>
                <span className="text-[11px] font-normal text-[#993d00]">
                  Zero algorithms — newest on top
                </span>
              </div>
              <div className="p-3 sm:p-4 space-y-3">
                <form
                  onSubmit={handlePostDemoBulletin}
                  className="bg-[#f4f8fd] border border-[#b1d0f0] p-3 space-y-2"
                >
                  <div className="text-[12px] font-bold text-[#003399]">
                    Try Posting a Demo Bulletin:
                  </div>
                  <input
                    type="text"
                    value={bulletinSubject}
                    onChange={(e) => setBulletinSubject(e.target.value)}
                    placeholder="Subject (e.g. Who remembers HTML glitter cursors?)"
                    className="os-input"
                  />
                  <textarea
                    rows={2}
                    value={bulletinBody}
                    onChange={(e) => setBulletinBody(e.target.value)}
                    placeholder="Write a quick bulletin update..."
                    className="os-textarea"
                  />
                  <div className="flex justify-end">
                    <button
                      type="submit"
                      className="os-btn os-btn-orange !py-1.5 !px-3"
                    >
                      <Send className="w-3.5 h-3.5" />
                      Post Demo Bulletin
                    </button>
                  </div>
                </form>

                <div className="space-y-2.5">
                  {bulletins.map((b) => (
                    <div
                      key={b.id}
                      className={`p-3 border-2 ${
                        b.pinned
                          ? "bg-[#fff8e7] border-[#ff9933]"
                          : "bg-white border-[#6699cc]"
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        <Avatar
                          src={makeDemoAvatarSvg(
                            b.authorName,
                            b.authorBg,
                            "#1e293b",
                            b.authorEmoji
                          )}
                          name={b.authorName}
                          size={52}
                          className="shrink-0"
                        />
                        <div className="min-w-0 flex-1 space-y-1">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <strong className="text-[13px] text-[#003399]">
                              {b.subject}
                            </strong>
                            <span className="text-[11px] text-[#666]">
                              {b.createdLabel}
                            </span>
                          </div>
                          <div className="text-[11.5px] text-[#555]">
                            Posted by <strong>{b.authorName}</strong>
                          </div>
                          <p className="text-[12.5px] text-[#222] m-0 leading-relaxed">
                            {b.body}
                          </p>
                          <div className="text-[11px] text-[#003399] font-semibold pt-1">
                            {b.repliesCount} comments
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ================= TAB 3: CLASSIC BLOGS PREVIEW ================= */}
        {activeTab === "blogs" && (
          <div className="space-y-4">
            <div className="os-box">
              <div className="os-orange-bar flex items-center justify-between">
                <span>Tom&rsquo;s Classic Blog Entries</span>
                <span className="text-[11px] font-normal text-[#993d00]">
                  Categorized long-form posts with moods
                </span>
              </div>
              <div className="p-3 sm:p-4 space-y-4">
                {DEMO_BLOGS.map((blog) => {
                  const isOpen = expandedBlogId === blog.id;
                  return (
                    <article
                      key={blog.id}
                      className="border border-[#99bce0] bg-[#fcfdff] p-3.5 space-y-2"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <h2 className="text-[15px] font-bold text-[#003399] m-0">
                          {blog.title}
                        </h2>
                        <span className="text-[11px] bg-[#e8f2fc] border border-[#b1d0f0] text-[#003399] px-2 py-0.5 font-semibold">
                          {blog.category}
                        </span>
                      </div>
                      <div className="text-[11.5px] text-[#666]">
                        Posted {blog.createdLabel} · <strong>Current mood:</strong>{" "}
                        {blog.mood}
                      </div>

                      {isOpen ? (
                        <div className="space-y-2.5 text-[12.5px] text-[#222] leading-relaxed pt-1">
                          {blog.bodyParagraphs.map((para, i) => (
                            <p key={i} className="m-0">
                              {para}
                            </p>
                          ))}
                        </div>
                      ) : (
                        <p className="text-[12.5px] text-[#333] m-0">
                          {blog.excerpt}{" "}
                          <button
                            type="button"
                            onClick={() => setExpandedBlogId(blog.id)}
                            className="bg-transparent border-0 p-0 font-bold text-[#003399] underline cursor-pointer"
                          >
                            Read full entry &raquo;
                          </button>
                        </p>
                      )}
                    </article>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* Open-Source Community CTA Footer Card */}
        <div className="os-box">
          <div className="os-box-header flex items-center justify-between">
            <span>Love the vibe? Help build OurSpace with the community!</span>
            <span className="text-[10.5px] text-[#ffcc99]">MIT Open Source</span>
          </div>
          <div className="p-3.5 bg-[#f9fbfe] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
            <p className="text-[12.5px] text-[#333] m-0 leading-relaxed">
              OurSpace is an open-source, community-built nostalgic social network
              (Next.js 15, TypeScript, Tailwind v4, SQLite/Turso). Check out the code,
              star the repo, or grab a <code>good first issue</code> to add new 2006
              themes, blinkies, or features!
            </p>
            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <a
                href={GITHUB_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="os-btn os-btn-primary"
              >
                <Star className="w-3.5 h-3.5" />
                View on GitHub
              </a>
              <Link href="/login" className="os-btn os-btn-orange">
                <LogIn className="w-3.5 h-3.5" />
                Sign In / Invite Code
              </Link>
            </div>
          </div>
        </div>
      </main>

      <footer className="border-t border-[#cccccc] bg-[#f4f7fb] px-4 py-3 text-center text-[11px] text-[#666666]">
        {siteConfig.name} Interactive Demo — 100% browser sandbox, zero tracking, zero
        algorithms.
      </footer>
    </div>
  );
}
