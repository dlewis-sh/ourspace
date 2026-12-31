"use client";

import React, { useActionState, useMemo, useState, useTransition } from "react";
import Link from "next/link";
import {
  Code2,
  Eye,
  Palette,
  RotateCcw,
  Save,
  Share2,
  Sparkles,
  Upload,
} from "lucide-react";
import {
  CURSOR_TRAIL_OPTIONS,
  FONT_MAP,
  type CursorTrailStyle,
  PATTERN_OPTIONS,
  PROFILE_BLINKIES,
  THEME_PRESETS,
  type FontChoice,
  type PatternId,
  type ProfileThemeConfig,
} from "@/lib/themes";
import { buildProfileThemeCss } from "@/lib/css-sanitizer";
import {
  publishSharedLayoutAction,
  resetProfileThemeAction,
  saveProfileThemeAction,
  togglePlainViewDefaultAction,
} from "@/app/actions/themes";
import type { ActionState } from "@/app/actions/auth";
import { ProfileBlinkiesBar } from "@/components/ProfileBlinkiesBar";
import { SaveToast } from "@/components/SaveToast";

const initialState: ActionState = {};

export function ThemeStudio({
  username,
  displayName,
  initialTheme,
  initialCustomCss,
  initialCustomHtmlBanner,
  initialPlainViewDefault,
}: {
  username: string;
  displayName: string;
  initialTheme: ProfileThemeConfig;
  initialCustomCss: string;
  initialCustomHtmlBanner: string;
  initialPlainViewDefault: boolean;
}) {
  const [theme, setTheme] = useState<ProfileThemeConfig>(initialTheme);
  const [customCss, setCustomCss] = useState(initialCustomCss);
  const [customHtmlBanner, setCustomHtmlBanner] = useState(initialCustomHtmlBanner);
  const [removeWallpaper, setRemoveWallpaper] = useState(false);
  const [wallpaperFileName, setWallpaperFileName] = useState("");
  const [localWallpaperPreview, setLocalWallpaperPreview] = useState<string | null>(null);
  const [plainViewDefault, setPlainViewDefault] = useState(initialPlainViewDefault);
  const [showPublish, setShowPublish] = useState(false);

  const [saveCount, setSaveCount] = useState(0);
  const [saveState, saveAction, savePending] = useActionState(
    saveProfileThemeAction,
    initialState
  );
  const [pubState, pubAction, pubPending] = useActionState(
    publishSharedLayoutAction,
    initialState
  );
  const [isTogglingPlain, startPlainTransition] = useTransition();

  const effectivePreviewTheme = useMemo<ProfileThemeConfig>(
    () => ({
      ...theme,
      wallpaperUrl: removeWallpaper
        ? ""
        : localWallpaperPreview || theme.wallpaperUrl,
    }),
    [theme, removeWallpaper, localWallpaperPreview]
  );

  const previewCss = useMemo(
    () =>
      buildProfileThemeCss(
        effectivePreviewTheme,
        customCss,
        "",
        ".theme-preview-canvas"
      ),
    [effectivePreviewTheme, customCss]
  );

  function applyPreset(presetId: string) {
    const found = THEME_PRESETS.find((p) => p.id === presetId);
    if (!found) return;
    setTheme({
      ...found.config,
      wallpaperUrl: removeWallpaper ? "" : theme.wallpaperUrl,
    });
  }

  function updateColor(key: keyof ProfileThemeConfig, value: string) {
    setTheme((prev) => ({ ...prev, presetId: "custom", [key]: value }));
  }

  function toggleBadge(id: string) {
    setTheme((prev) => {
      const exists = prev.badges.includes(id);
      return {
        ...prev,
        badges: exists ? prev.badges.filter((b) => b !== id) : [...prev.badges, id],
      };
    });
  }

  function handlePlainToggle(checked: boolean) {
    setPlainViewDefault(checked);
    startPlainTransition(async () => {
      await togglePlainViewDefaultAction(checked);
    });
  }

  return (
    <div className="space-y-5">
      {/* Live Instant Preview Banner */}
      <div className="os-box">
        <div className="os-box-header flex flex-wrap items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5">
            <Eye className="w-3.5 h-3.5" />
            Live Profile Theme Preview
          </span>
          <div className="flex items-center gap-2 text-[11px]">
            <Link href="/layouts" className="text-[#fff2cc] font-bold">
              Browse Shared Layouts &raquo;
            </Link>
            <span className="text-[#b1d0f0]">|</span>
            <Link href={`/u/${username}`} className="text-white font-bold">
              View My Profile &raquo;
            </Link>
          </div>
        </div>
        <div className="p-3 bg-[#e5e5e5]">
          <style dangerouslySetInnerHTML={{ __html: previewCss }} />
          <div className="theme-preview-canvas space-y-3 border border-[#999]">
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-start">
              <div className="sm:col-span-5 space-y-2.5 min-w-0 overflow-hidden">
                <div className="overflow-hidden">
                  <h1 className="text-[17px] font-bold m-0">{displayName}</h1>
                  {theme.marqueeHeadline ? (
                    <div className="overflow-hidden max-w-full">
                      <div className="os-marquee text-[11px] italic">
                        &ldquo;living for the 2006 weekend!&rdquo;
                      </div>
                    </div>
                  ) : (
                    <div className="text-[11px] italic opacity-85">
                      &ldquo;living for the 2006 weekend!&rdquo;
                    </div>
                  )}
                  <ProfileBlinkiesBar badgeIds={theme.badges} />
                </div>
                <div className="os-box">
                  <div className="os-box-header">Contacting {displayName}</div>
                  <div className="p-2 text-[11px] flex flex-wrap gap-3">
                    <a href="#preview" onClick={(e) => e.preventDefault()}>
                      Send Message
                    </a>
                    <a href="#preview" onClick={(e) => e.preventDefault()}>
                      Add to Top 8
                    </a>
                  </div>
                </div>
                <div className="os-box">
                  <div className="os-box-header">{displayName}&rsquo;s Interests</div>
                  <div className="p-1">
                    <table className="os-classic-table">
                      <tbody>
                        <tr>
                          <th>Music</th>
                          <td>Paramore, Blink-182, Fleetwood Mac</td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
              <div className="sm:col-span-7 space-y-2.5">
                <div className="os-extended-banner !py-2.5 !text-[13px]">
                  {displayName} is in your extended network
                </div>
                <div>
                  <div className="os-orange-bar">{displayName}&rsquo;s Blurbs</div>
                  <div className="p-2 text-[12px]">
                    Welcome to my customized OurSpace profile!{" "}
                    <a href="#preview" onClick={(e) => e.preventDefault()}>
                      Leave a comment!
                    </a>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Save Form */}
      <form
        action={saveAction}
        onSubmit={() => setSaveCount((c) => c + 1)}
        className="space-y-4"
      >
        <SaveToast
          success={saveState.success}
          error={saveState.error}
          isPending={savePending}
          actionHref={`/u/${username}`}
          actionLabel="View Profile »"
          triggerKey={saveCount}
        />
        <input type="hidden" name="themeJson" value={JSON.stringify(theme)} />
        <input type="hidden" name="removeWallpaper" value={removeWallpaper ? "true" : "false"} />

        {/* 1. One-Click Nostalgic Theme Presets */}
        <div className="os-box">
          <div className="os-orange-bar flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5" />
            1. One-Click Nostalgic Presets
          </div>
          <div className="p-3.5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
            {THEME_PRESETS.map((preset) => {
              const selected = theme.presetId === preset.id;
              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => applyPreset(preset.id)}
                  className={`text-left p-2.5 border-2 rounded-[2px] cursor-pointer transition-colors ${
                    selected
                      ? "border-[#ff6600] bg-[#fff8e7]"
                      : "border-[#b1d0f0] bg-white hover:border-[#003399]"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold text-[12.5px] text-[#003399]">
                      {preset.name}
                    </span>
                    <div className="flex items-center gap-1 shrink-0">
                      {[
                        preset.config.canvasBg,
                        preset.config.boxHeaderBg,
                        preset.config.accentText,
                      ].map((hex, i) => (
                        <span
                          key={i}
                          className="w-3.5 h-3.5 rounded-full border border-black/25"
                          style={{ backgroundColor: hex }}
                        />
                      ))}
                    </div>
                  </div>
                  <div className="text-[11px] text-[#555] mt-1">{preset.tagline}</div>
                </button>
              );
            })}
          </div>
        </div>

        {/* 2. No-Code Visual Theme Customizer */}
        <div className="os-box">
          <div className="os-box-header flex items-center gap-1.5">
            <Palette className="w-3.5 h-3.5" />
            2. Visual Style, Patterns, Wallpaper &amp; Retro Flair
          </div>
          <div className="p-4 space-y-4">
            {/* Colors Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-[11.5px]">
              {(
                [
                  ["canvasBg", "Page Background"],
                  ["boxBg", "Box Background"],
                  ["boxBorder", "Box Borders"],
                  ["boxHeaderBg", "Box Header BG"],
                  ["boxHeaderText", "Box Header Text"],
                  ["accentBg", "Orange Bar BG"],
                  ["accentText", "Orange Bar Text"],
                  ["textColor", "Body Text"],
                  ["linkColor", "Links Color"],
                  ["tableLabelBg", "Interests Label"],
                  ["tableValueBg", "Interests Value"],
                ] as Array<[keyof ProfileThemeConfig, string]>
              ).map(([key, label]) => (
                <label
                  key={key}
                  className="flex items-center gap-2 border border-[#d5e8fb] bg-[#fcfdff] p-1.5 cursor-pointer"
                >
                  <input
                    type="color"
                    value={String(theme[key])}
                    onChange={(e) => updateColor(key, e.target.value)}
                    className="w-7 h-7 border-0 p-0 bg-transparent cursor-pointer shrink-0"
                  />
                  <span className="font-semibold text-[#003399] leading-tight">{label}</span>
                </label>
              ))}

              <div className="border border-[#d5e8fb] bg-[#fcfdff] p-1.5">
                <label className="block font-semibold text-[#003399] mb-0.5">
                  Box Opacity: {theme.cardOpacity}%
                </label>
                <input
                  type="range"
                  min={70}
                  max={100}
                  value={theme.cardOpacity}
                  onChange={(e) =>
                    setTheme((prev) => ({ ...prev, cardOpacity: Number(e.target.value) }))
                  }
                  className="w-full accent-[#003399]"
                />
              </div>
            </div>

            {/* Font, Tiled Pattern & Wallpaper */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 border-t border-[#d5e8fb]">
              <div>
                <label className="block text-[12px] font-bold text-[#003399] mb-1">
                  Profile Font
                </label>
                <select
                  value={theme.fontChoice}
                  onChange={(e) =>
                    setTheme((prev) => ({
                      ...prev,
                      presetId: "custom",
                      fontChoice: e.target.value as FontChoice,
                    }))
                  }
                  className="os-select"
                >
                  {(Object.keys(FONT_MAP) as FontChoice[]).map((k) => (
                    <option key={k} value={k}>
                      {FONT_MAP[k].label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[12px] font-bold text-[#003399] mb-1">
                  Tiled Background Pattern
                </label>
                <select
                  value={theme.patternId}
                  onChange={(e) =>
                    setTheme((prev) => ({
                      ...prev,
                      presetId: "custom",
                      patternId: e.target.value as PatternId,
                    }))
                  }
                  className="os-select"
                >
                  {PATTERN_OPTIONS.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[12px] font-bold text-[#003399] mb-1">
                  Custom Wallpaper (Optional)
                </label>
                <div className="flex items-center gap-1.5">
                  <label className="os-btn flex-1 cursor-pointer !py-1.5">
                    <Upload className="w-3.5 h-3.5" />
                    <span className="truncate">
                      {wallpaperFileName ||
                        (theme.wallpaperUrl && !removeWallpaper
                          ? "Change Wallpaper"
                          : "Upload Image")}
                    </span>
                    <input
                      type="file"
                      name="wallpaper"
                      accept="image/jpeg,image/png,image/webp,image/gif"
                      className="hidden"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (!file) return;
                        setWallpaperFileName(file.name);
                        setRemoveWallpaper(false);
                        setLocalWallpaperPreview(URL.createObjectURL(file));
                      }}
                    />
                  </label>
                  {(theme.wallpaperUrl || localWallpaperPreview) && !removeWallpaper && (
                    <button
                      type="button"
                      onClick={() => {
                        setRemoveWallpaper(true);
                        setLocalWallpaperPreview(null);
                        setWallpaperFileName("");
                      }}
                      className="os-btn !py-1.5 !px-2 text-[#cc0000]"
                    >
                      Clear
                    </button>
                  )}
                </div>
              </div>
            </div>

            {/* Retro Flair Toggles & Blinkie Badges */}
            <div className="pt-2 border-t border-[#d5e8fb] space-y-3">
              <div className="flex flex-wrap gap-4 text-[12px]">
                <label className="inline-flex items-center gap-2 font-bold text-[#003399] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={theme.sparkleCursor}
                    onChange={(e) =>
                      setTheme((prev) => ({ ...prev, sparkleCursor: e.target.checked }))
                    }
                    className="accent-[#ff6600]"
                  />
                  ✨ 2006 Cursor Trail
                </label>
                <label className="inline-flex items-center gap-2 font-bold text-[#003399]">
                  Trail style
                  <select
                    className="os-input"
                    value={theme.cursorTrailStyle ?? "sparkles"}
                    disabled={!theme.sparkleCursor}
                    onChange={(e) =>
                      setTheme((prev) => ({
                        ...prev,
                        presetId: "custom",
                        cursorTrailStyle: e.target.value as CursorTrailStyle,
                      }))
                    }
                  >
                    {CURSOR_TRAIL_OPTIONS.map((option) => (
                      <option key={option.id} value={option.id}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="inline-flex items-center gap-2 font-bold text-[#003399] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={theme.marqueeHeadline}
                    onChange={(e) =>
                      setTheme((prev) => ({ ...prev, marqueeHeadline: e.target.checked }))
                    }
                    className="accent-[#ff6600]"
                  />
                  📜 Scrolling Marquee Tagline
                </label>
              </div>

              <div>
                <div className="text-[12px] font-bold text-[#003399] mb-1.5">
                  Profile Blinkie Badges (click to toggle):
                </div>
                <div className="flex flex-wrap gap-2">
                  {PROFILE_BLINKIES.map((b) => {
                    const active = theme.badges.includes(b.id);
                    return (
                      <button
                        key={b.id}
                        type="button"
                        onClick={() => toggleBadge(b.id)}
                        className={`px-2 py-1 text-[10.5px] font-bold uppercase rounded-[2px] cursor-pointer ${
                          active ? "ring-2 ring-[#ff6600] scale-105" : "opacity-60 hover:opacity-100"
                        }`}
                        style={{
                          background: b.bg,
                          color: b.color,
                          border: `1.5px outset ${b.border}`,
                        }}
                      >
                        {b.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* 3. Power-User Safe Custom HTML & CSS */}
        <div className="os-box">
          <div className="os-box-header flex items-center gap-1.5">
            <Code2 className="w-3.5 h-3.5" />
            3. Custom HTML Banner &amp; Safe Custom CSS (2006 Power-User Mode!)
          </div>
          <div className="p-4 space-y-3">
            <div>
              <label
                htmlFor="customHtmlBanner"
                className="block text-[12px] font-bold text-[#003399] mb-1"
              >
                Custom HTML Top Banner (Optional)
              </label>
              <textarea
                id="customHtmlBanner"
                name="customHtmlBanner"
                rows={2}
                value={customHtmlBanner}
                onChange={(e) => setCustomHtmlBanner(e.target.value)}
                placeholder='<center><marquee><font color="hotpink"><b>★ Welcome 2 My Profile! ★</b></font></marquee></center>'
                className="os-textarea font-mono !text-[12px]"
              />
            </div>

            <div>
              <label
                htmlFor="customCss"
                className="block text-[12px] font-bold text-[#003399] mb-1"
              >
                Safe Custom CSS (Scoped Automatically to Your Profile)
              </label>
              <textarea
                id="customCss"
                name="customCss"
                rows={6}
                value={customCss}
                onChange={(e) => setCustomCss(e.target.value)}
                placeholder={`.os-box { border-radius: 10px; box-shadow: 0 4px 12px rgba(0,0,0,0.2); }\n.os-box-header { letter-spacing: 0.08em; text-transform: uppercase; }\n/* Tip: You can also paste classic <style>...</style> right inside About Me! */`}
                className="os-textarea font-mono !text-[12px]"
              />
              <p className="text-[11px] text-[#666] mt-1 mb-0">
                Targetable classes: <code>.os-box</code>, <code>.os-box-header</code>,{" "}
                <code>.os-orange-bar</code>, <code>.os-extended-banner</code>,{" "}
                <code>.os-classic-table</code>, <code>a</code>, <code>h1</code>. Dangerous rules (
                <code>@import</code>, <code>position: fixed</code>, scripts) are stripped
                automatically, and visitors always have a 1-click <strong>Plain View</strong>{" "}
                escape toggle!
              </p>
            </div>
          </div>
        </div>

        {/* Save / Reset / Share Actions */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setShowPublish((v) => !v)}
              className="os-btn"
            >
              <Share2 className="w-3.5 h-3.5 text-[#003399]" />
              Share to Family Layout Gallery
            </button>
          </div>

          <button
            type="submit"
            disabled={savePending}
            className="os-btn os-btn-orange w-full sm:w-auto !px-6 !py-2.5 !text-[13px]"
          >
            <Save className="w-4 h-4" />
            {savePending ? "Saving Theme..." : "Save Profile Theme"}
          </button>
        </div>
      </form>

      {/* Publish to Family Layout Gallery Form */}
      {showPublish && (
        <div className="os-alert-box p-4 space-y-3">
          <div className="font-bold text-[13.5px] text-[#cc5500] flex items-center gap-1.5">
            <Share2 className="w-4 h-4" />
            Publish This Theme to the Family Layouts Gallery
          </div>
          <p className="text-[12px] text-[#444] m-0">
            Let other friends &amp; family preview and apply your exact colors, pattern, badges,
            and custom CSS in one click!
          </p>
          <form action={pubAction} className="space-y-3">
            <input type="hidden" name="themeJson" value={JSON.stringify(theme)} />
            <input type="hidden" name="customCss" value={customCss} />
            <input type="hidden" name="customHtmlBanner" value={customHtmlBanner} />

            {pubState.error && (
              <div className="border border-[#cc0000] bg-[#fff0f0] text-[#990000] px-2.5 py-1.5 text-[12px] font-semibold">
                {pubState.error}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[12px] font-bold text-[#003399] mb-1">
                  Layout Name *
                </label>
                <input
                  name="title"
                  required
                  maxLength={80}
                  placeholder="e.g. Jenna's Cozy Autumn Scrapbook"
                  className="os-input"
                />
              </div>
              <div>
                <label className="block text-[12px] font-bold text-[#003399] mb-1">
                  Short Description
                </label>
                <input
                  name="description"
                  maxLength={400}
                  placeholder="e.g. Warm colors & Georgia serif, easy on the eyes!"
                  className="os-input"
                />
              </div>
            </div>

            <button type="submit" disabled={pubPending} className="os-btn os-btn-primary">
              {pubPending ? "Publishing..." : "Publish to Layouts Gallery"}
            </button>
          </form>
        </div>
      )}

      {/* Reset & Plain View Default Preference */}
      <div className="os-box p-3.5 flex flex-wrap items-center justify-between gap-3 bg-[#f8fbff]">
        <label className="inline-flex items-center gap-2 text-[12px] font-semibold text-[#003399] cursor-pointer">
          <input
            type="checkbox"
            checked={plainViewDefault}
            disabled={isTogglingPlain}
            onChange={(e) => handlePlainToggle(e.target.checked)}
            className="accent-[#003399]"
          />
          Always open friends&rsquo; profiles in clean Plain View by default
        </label>

        <form action={resetProfileThemeAction}>
          <button type="submit" className="os-btn !text-[11.5px] text-[#cc0000]">
            <RotateCcw className="w-3.5 h-3.5" />
            Reset to Classic 2006 Blue
          </button>
        </form>
      </div>
    </div>
  );
}
