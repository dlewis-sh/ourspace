export type PatternId =
  | "none"
  | "checkerboard"
  | "stars"
  | "polka"
  | "diagonal"
  | "grid"
  | "gingham";

export type FontChoice = "verdana" | "comic" | "georgia" | "courier" | "trebuchet" | "modern";

export type CursorTrailStyle = "sparkles" | "hearts" | "stars" | "matrix";

export const CURSOR_TRAIL_OPTIONS: Array<{ id: CursorTrailStyle; label: string }> = [
  { id: "sparkles", label: "Classic Sparkles" },
  { id: "hearts", label: "Pixel Hearts" },
  { id: "stars", label: "Shooting Stars" },
  { id: "matrix", label: "Matrix Bits" },
];

export interface ProfileThemeConfig {
  presetId: string;
  canvasBg: string;
  boxBg: string;
  boxBorder: string;
  boxHeaderBg: string;
  boxHeaderText: string;
  accentBg: string;
  accentText: string;
  textColor: string;
  linkColor: string;
  tableLabelBg: string;
  tableValueBg: string;
  fontChoice: FontChoice;
  cardOpacity: number; // 70..100
  patternId: PatternId;
  wallpaperUrl: string;
  sparkleCursor: boolean;
  cursorTrailStyle?: CursorTrailStyle; // Older saved themes use Classic Sparkles.
  marqueeHeadline: boolean;
  badges: string[];
}

export interface ThemePreset {
  id: string;
  name: string;
  tagline: string;
  config: ProfileThemeConfig;
}

export const FONT_MAP: Record<FontChoice, { label: string; css: string }> = {
  verdana: {
    label: "Verdana (Classic 2006)",
    css: 'Verdana, "Segoe UI", Arial, sans-serif',
  },
  comic: {
    label: "Comic Sans (Pure Throwback)",
    css: '"Comic Sans MS", "Chalkboard SE", cursive, sans-serif',
  },
  georgia: {
    label: "Georgia (Cozy Serif)",
    css: 'Georgia, "Times New Roman", serif',
  },
  courier: {
    label: "Courier (Cyber Terminal)",
    css: '"Courier New", Courier, monospace',
  },
  trebuchet: {
    label: "Trebuchet MS (Y2K Clean)",
    css: '"Trebuchet MS", Helvetica, sans-serif',
  },
  modern: {
    label: "Modern Sans (Clean)",
    css: 'system-ui, -apple-system, "Segoe UI", Roboto, sans-serif',
  },
};

export const PATTERN_OPTIONS: Array<{ id: PatternId; label: string }> = [
  { id: "none", label: "Solid Color (None)" },
  { id: "checkerboard", label: "Emo Checkerboard" },
  { id: "stars", label: "Y2K Starfield" },
  { id: "polka", label: "Retro Polka Dots" },
  { id: "diagonal", label: "Diagonal Stripes" },
  { id: "grid", label: "Cyber / Vapor Grid" },
  { id: "gingham", label: "Cozy Gingham" },
];

export interface ProfileBlinkie {
  id: string;
  label: string;
  bg: string;
  color: string;
  border: string;
}

export const PROFILE_BLINKIES: ProfileBlinkie[] = [
  {
    id: "survivor2006",
    label: "★ 2006 SURVIVOR ★",
    bg: "linear-gradient(90deg, #003399, #3399ff)",
    color: "#ffffff",
    border: "#002266",
  },
  {
    id: "familyfirst",
    label: "♥ FAMILY FIRST ♥",
    bg: "linear-gradient(90deg, #e11d48, #fb7185)",
    color: "#ffffff",
    border: "#9f1239",
  },
  {
    id: "musiclover",
    label: "♪ MUSIC IS LIFE ♪",
    bg: "linear-gradient(90deg, #7c3aed, #ec4899)",
    color: "#ffffff",
    border: "#5b21b6",
  },
  {
    id: "coffee",
    label: "☕ COFFEE POWERED ☕",
    bg: "linear-gradient(90deg, #78350f, #d97706)",
    color: "#fffbeb",
    border: "#451a03",
  },
  {
    id: "gamer",
    label: "🎮 RETRO GAMER 🎮",
    bg: "linear-gradient(90deg, #064e3b, #10b981)",
    color: "#ecfdf5",
    border: "#022c22",
  },
  {
    id: "certifiedcool",
    label: "✨ CERTIFIED COOL ✨",
    bg: "linear-gradient(90deg, #f59e0b, #f97316)",
    color: "#ffffff",
    border: "#b45309",
  },
];

export const DEFAULT_THEME_CONFIG: ProfileThemeConfig = {
  presetId: "classic-2006",
  canvasBg: "#ffffff",
  boxBg: "#ffffff",
  boxBorder: "#6699cc",
  boxHeaderBg: "#6699cc",
  boxHeaderText: "#ffffff",
  accentBg: "#ffcc99",
  accentText: "#ff6600",
  textColor: "#1a1a1a",
  linkColor: "#003399",
  tableLabelBg: "#b1d0f0",
  tableValueBg: "#d5e8fb",
  fontChoice: "verdana",
  cardOpacity: 100,
  patternId: "none",
  wallpaperUrl: "",
  sparkleCursor: false,
  cursorTrailStyle: "sparkles",
  marqueeHeadline: false,
  badges: [],
};

export const THEME_PRESETS: ThemePreset[] = [
  {
    id: "classic-2006",
    name: "Classic 2006 Blue",
    tagline: "Authentic Tom-approved MySpace nostalgia",
    config: { ...DEFAULT_THEME_CONFIG },
  },
  {
    id: "emo-scene",
    name: "Emo / Scene Pink",
    tagline: "Black checkers, hot pink accents & pure 2006 energy",
    config: {
      presetId: "emo-scene",
      canvasBg: "#0d0d14",
      boxBg: "#171421",
      boxBorder: "#ff2a85",
      boxHeaderBg: "#ff2a85",
      boxHeaderText: "#ffffff",
      accentBg: "#2b1227",
      accentText: "#ff5ca8",
      textColor: "#f3e8ff",
      linkColor: "#ff74b8",
      tableLabelBg: "#2a1833",
      tableValueBg: "#1d1326",
      fontChoice: "trebuchet",
      cardOpacity: 95,
      patternId: "checkerboard",
      wallpaperUrl: "",
      sparkleCursor: true,
      marqueeHeadline: true,
      badges: ["survivor2006", "musiclover"],
    },
  },
  {
    id: "y2k-glitter",
    name: "Y2K Glitter Purple",
    tagline: "Starfield galaxy, lavender glow & dreamy sparkles",
    config: {
      presetId: "y2k-glitter",
      canvasBg: "#230e42",
      boxBg: "#311657",
      boxBorder: "#c084fc",
      boxHeaderBg: "#9333ea",
      boxHeaderText: "#ffffff",
      accentBg: "#4c1d95",
      accentText: "#f9a8d4",
      textColor: "#faf5ff",
      linkColor: "#f472b6",
      tableLabelBg: "#4a217a",
      tableValueBg: "#381861",
      fontChoice: "comic",
      cardOpacity: 94,
      patternId: "stars",
      wallpaperUrl: "",
      sparkleCursor: true,
      marqueeHeadline: false,
      badges: ["certifiedcool"],
    },
  },
  {
    id: "cozy-family",
    name: "Cozy Family Warm",
    tagline: "Warm cream, amber gingham & scrapbook charm",
    config: {
      presetId: "cozy-family",
      canvasBg: "#fbf4e6",
      boxBg: "#fffdf8",
      boxBorder: "#c0844c",
      boxHeaderBg: "#9a5b25",
      boxHeaderText: "#fffaf0",
      accentBg: "#fde6bd",
      accentText: "#9a3412",
      textColor: "#2c1d11",
      linkColor: "#9a3412",
      tableLabelBg: "#f3dec0",
      tableValueBg: "#faf1e1",
      fontChoice: "georgia",
      cardOpacity: 98,
      patternId: "gingham",
      wallpaperUrl: "",
      sparkleCursor: false,
      marqueeHeadline: false,
      badges: ["familyfirst", "coffee"],
    },
  },
  {
    id: "matrix-cyber",
    name: "Matrix Cyber Green",
    tagline: "Neon phosphor terminal grid straight from 2005",
    config: {
      presetId: "matrix-cyber",
      canvasBg: "#040a05",
      boxBg: "#08140a",
      boxBorder: "#00cc55",
      boxHeaderBg: "#007a33",
      boxHeaderText: "#e6ffee",
      accentBg: "#0c2412",
      accentText: "#33ff77",
      textColor: "#c8ffd9",
      linkColor: "#4ade80",
      tableLabelBg: "#0d2914",
      tableValueBg: "#081b0d",
      fontChoice: "courier",
      cardOpacity: 95,
      patternId: "grid",
      wallpaperUrl: "",
      sparkleCursor: false,
      marqueeHeadline: true,
      badges: ["gamer"],
    },
  },
  {
    id: "vaporwave-sunset",
    name: "Vaporwave Sunset",
    tagline: "Neon cyan & magenta grid over midnight synthwave",
    config: {
      presetId: "vaporwave-sunset",
      canvasBg: "#170b2e",
      boxBg: "#211240",
      boxBorder: "#01cdfe",
      boxHeaderBg: "#b967ff",
      boxHeaderText: "#ffffff",
      accentBg: "#3b175c",
      accentText: "#ff71ce",
      textColor: "#f0f9ff",
      linkColor: "#05ffa1",
      tableLabelBg: "#2f1959",
      tableValueBg: "#251347",
      fontChoice: "trebuchet",
      cardOpacity: 92,
      patternId: "grid",
      wallpaperUrl: "",
      sparkleCursor: true,
      marqueeHeadline: false,
      badges: ["musiclover", "certifiedcool"],
    },
  },
  {
    id: "modern-dark",
    name: "Clean Modern Dark",
    tagline: "Crisp slate cards with classic MySpace structure",
    config: {
      presetId: "modern-dark",
      canvasBg: "#0f172a",
      boxBg: "#1e293b",
      boxBorder: "#334155",
      boxHeaderBg: "#0284c7",
      boxHeaderText: "#f8fafc",
      accentBg: "#1e3a5f",
      accentText: "#38bdf8",
      textColor: "#e2e8f0",
      linkColor: "#7dd3fc",
      tableLabelBg: "#263449",
      tableValueBg: "#1b2638",
      fontChoice: "modern",
      cardOpacity: 100,
      patternId: "none",
      wallpaperUrl: "",
      sparkleCursor: false,
      marqueeHeadline: false,
      badges: [],
    },
  },
];

const HEX_COLOR_RE = /^#[0-9a-fA-F]{6}$/;

function safeHex(value: unknown, fallback: string): string {
  return typeof value === "string" && HEX_COLOR_RE.test(value.trim()) ? value.trim() : fallback;
}

export function parseProfileTheme(rawJson: string | null | undefined): ProfileThemeConfig {
  if (!rawJson || !rawJson.trim()) return { ...DEFAULT_THEME_CONFIG };
  try {
    const parsed = JSON.parse(rawJson) as Partial<ProfileThemeConfig>;
    const validFont =
      parsed.fontChoice && parsed.fontChoice in FONT_MAP
        ? (parsed.fontChoice as FontChoice)
        : DEFAULT_THEME_CONFIG.fontChoice;
    const validPattern = PATTERN_OPTIONS.some((p) => p.id === parsed.patternId)
      ? (parsed.patternId as PatternId)
      : DEFAULT_THEME_CONFIG.patternId;
    const validBadgeIds = new Set(PROFILE_BLINKIES.map((b) => b.id));
    const badges = Array.isArray(parsed.badges)
      ? parsed.badges.filter((b): b is string => typeof b === "string" && validBadgeIds.has(b))
      : [];
    const wallpaperUrl =
      typeof parsed.wallpaperUrl === "string" &&
      (parsed.wallpaperUrl.startsWith("/api/media/") ||
        parsed.wallpaperUrl.startsWith("https://"))
        ? parsed.wallpaperUrl
        : "";
    const opacity =
      typeof parsed.cardOpacity === "number" && Number.isFinite(parsed.cardOpacity)
        ? Math.min(100, Math.max(70, Math.round(parsed.cardOpacity)))
        : 100;

    return {
      presetId: typeof parsed.presetId === "string" ? parsed.presetId.slice(0, 40) : "custom",
      canvasBg: safeHex(parsed.canvasBg, DEFAULT_THEME_CONFIG.canvasBg),
      boxBg: safeHex(parsed.boxBg, DEFAULT_THEME_CONFIG.boxBg),
      boxBorder: safeHex(parsed.boxBorder, DEFAULT_THEME_CONFIG.boxBorder),
      boxHeaderBg: safeHex(parsed.boxHeaderBg, DEFAULT_THEME_CONFIG.boxHeaderBg),
      boxHeaderText: safeHex(parsed.boxHeaderText, DEFAULT_THEME_CONFIG.boxHeaderText),
      accentBg: safeHex(parsed.accentBg, DEFAULT_THEME_CONFIG.accentBg),
      accentText: safeHex(parsed.accentText, DEFAULT_THEME_CONFIG.accentText),
      textColor: safeHex(parsed.textColor, DEFAULT_THEME_CONFIG.textColor),
      linkColor: safeHex(parsed.linkColor, DEFAULT_THEME_CONFIG.linkColor),
      tableLabelBg: safeHex(parsed.tableLabelBg, DEFAULT_THEME_CONFIG.tableLabelBg),
      tableValueBg: safeHex(parsed.tableValueBg, DEFAULT_THEME_CONFIG.tableValueBg),
      fontChoice: validFont,
      cardOpacity: opacity,
      patternId: validPattern,
      wallpaperUrl,
      sparkleCursor: Boolean(parsed.sparkleCursor),
      cursorTrailStyle:
        CURSOR_TRAIL_OPTIONS.find((option) => option.id === parsed.cursorTrailStyle)?.id ??
        "sparkles",
      marqueeHeadline: Boolean(parsed.marqueeHeadline),
      badges,
    };
  } catch {
    return { ...DEFAULT_THEME_CONFIG };
  }
}

export function isCustomizedProfile(
  themeJson: string,
  customCss: string,
  customHtmlBanner: string,
  aboutMe: string
): boolean {
  if (customCss.trim().length > 0 || customHtmlBanner.trim().length > 0) return true;
  if (/<style\b/i.test(aboutMe)) return true;
  if (!themeJson.trim()) return false;
  const parsed = parseProfileTheme(themeJson);
  return (
    parsed.presetId !== "classic-2006" ||
    parsed.canvasBg !== DEFAULT_THEME_CONFIG.canvasBg ||
    parsed.boxBorder !== DEFAULT_THEME_CONFIG.boxBorder ||
    parsed.patternId !== "none" ||
    parsed.wallpaperUrl.length > 0 ||
    parsed.sparkleCursor ||
    parsed.marqueeHeadline ||
    parsed.badges.length > 0
  );
}

export function getPatternCss(patternId: PatternId, accentHex: string): string {
  switch (patternId) {
    case "checkerboard":
      return `background-image: linear-gradient(45deg, rgba(255,255,255,0.08) 25%, transparent 25%), linear-gradient(-45deg, rgba(255,255,255,0.08) 25%, transparent 25%), linear-gradient(45deg, transparent 75%, rgba(255,255,255,0.08) 75%), linear-gradient(-45deg, transparent 75%, rgba(255,255,255,0.08) 75%); background-size: 28px 28px; background-position: 0 0, 0 14px, 14px -14px, -14px 0;`;
    case "stars":
      return `background-image: radial-gradient(rgba(255,255,255,0.55) 1.2px, transparent 1.2px), radial-gradient(${accentHex}99 1.5px, transparent 1.5px); background-size: 40px 40px, 64px 64px; background-position: 0 0, 20px 24px;`;
    case "polka":
      return `background-image: radial-gradient(rgba(127,127,127,0.22) 2.5px, transparent 2.5px); background-size: 20px 20px;`;
    case "diagonal":
      return `background-image: repeating-linear-gradient(45deg, rgba(127,127,127,0.12), rgba(127,127,127,0.12) 8px, transparent 8px, transparent 16px);`;
    case "grid":
      return `background-image: linear-gradient(${accentHex}33 1px, transparent 1px), linear-gradient(90deg, ${accentHex}33 1px, transparent 1px); background-size: 24px 24px;`;
    case "gingham":
      return `background-image: linear-gradient(90deg, ${accentHex}22 50%, transparent 50%), linear-gradient(${accentHex}22 50%, transparent 50%); background-size: 26px 26px;`;
    default:
      return "";
  }
}

export function hexToRgba(hex: string, opacityPercent: number): string {
  const clean = hex.replace("#", "");
  if (clean.length !== 6) return hex;
  const r = Number.parseInt(clean.slice(0, 2), 16);
  const g = Number.parseInt(clean.slice(2, 4), 16);
  const b = Number.parseInt(clean.slice(4, 6), 16);
  const a = Math.min(1, Math.max(0.7, opacityPercent / 100));
  return `rgba(${r}, ${g}, ${b}, ${a})`;
}
