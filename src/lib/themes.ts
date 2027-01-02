export type PatternId =
  | "none"
  | "checkerboard"
  | "stars"
  | "polka"
  | "diagonal"
  | "grid"
  | "gingham"
  | "bubbles"
  | "clouds"
  | "plaid"
  | "halftone"
  | "arcade"
  | "notebook";

export type FontChoice = "verdana" | "comic" | "georgia" | "courier" | "trebuchet" | "modern";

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
  { id: "bubbles", label: "Glossy Aqua Bubbles" },
  { id: "clouds", label: "Blue Sky Clouds" },
  { id: "plaid", label: "Grunge Flannel Plaid" },
  { id: "halftone", label: "Pop-Punk Halftone" },
  { id: "arcade", label: "Arcade Carpet" },
  { id: "notebook", label: "Ruled Notebook Paper" },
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
  {
    id: "aero-glass",
    name: "Frutiger Aero Glass",
    tagline: "Glossy aqua bubbles, fresh green & frosted glass panels",
    config: {
      presetId: "aero-glass",
      canvasBg: "#d2f0f9",
      boxBg: "#f4fcff",
      boxBorder: "#3aa6cf",
      boxHeaderBg: "#0b6e99",
      boxHeaderText: "#ffffff",
      accentBg: "#d9f2c4",
      accentText: "#2c5f0f",
      textColor: "#0c2c3b",
      linkColor: "#075a80",
      tableLabelBg: "#c9ebf7",
      tableValueBg: "#e6f7fc",
      fontChoice: "modern",
      cardOpacity: 84,
      patternId: "bubbles",
      wallpaperUrl: "",
      sparkleCursor: false,
      marqueeHeadline: false,
      badges: ["certifiedcool"],
    },
  },
  {
    id: "luna-skies",
    name: "Luna Blue Skies",
    tagline: "Family-PC blue title bars, cream panels & a green start",
    config: {
      presetId: "luna-skies",
      canvasBg: "#cbe3fc",
      boxBg: "#fbfaf3",
      boxBorder: "#1f5fd6",
      boxHeaderBg: "#0f4fc4",
      boxHeaderText: "#ffffff",
      accentBg: "#2f7d27",
      accentText: "#ffffff",
      textColor: "#14213a",
      linkColor: "#0b3fa8",
      tableLabelBg: "#d6e4fa",
      tableValueBg: "#ece9d8",
      fontChoice: "trebuchet",
      cardOpacity: 96,
      patternId: "clouds",
      wallpaperUrl: "",
      sparkleCursor: false,
      marqueeHeadline: false,
      badges: ["survivor2006"],
    },
  },
  {
    id: "grunge-plaid",
    name: "Garage Grunge Plaid",
    tagline: "Worn flannel, mixtape black & rusty red",
    config: {
      presetId: "grunge-plaid",
      canvasBg: "#3a1517",
      boxBg: "#1c1715",
      boxBorder: "#a8433a",
      boxHeaderBg: "#7f2a25",
      boxHeaderText: "#fdf3e7",
      accentBg: "#3b2a1c",
      accentText: "#f0b45c",
      textColor: "#f1e6d8",
      linkColor: "#f3a683",
      tableLabelBg: "#33231f",
      tableValueBg: "#261c19",
      fontChoice: "courier",
      cardOpacity: 94,
      patternId: "plaid",
      wallpaperUrl: "",
      sparkleCursor: false,
      marqueeHeadline: false,
      badges: ["musiclover", "coffee"],
    },
  },
  {
    id: "halftone-zine",
    name: "Pop-Punk Zine",
    tagline: "Photocopied dots, highlighter yellow & thick black ink",
    config: {
      presetId: "halftone-zine",
      canvasBg: "#fff3a0",
      boxBg: "#ffffff",
      boxBorder: "#111111",
      boxHeaderBg: "#111111",
      boxHeaderText: "#ffe84d",
      accentBg: "#ff5fa2",
      accentText: "#111111",
      textColor: "#111111",
      linkColor: "#a3004f",
      tableLabelBg: "#ffd1e3",
      tableValueBg: "#fff7c2",
      fontChoice: "comic",
      cardOpacity: 100,
      patternId: "halftone",
      wallpaperUrl: "",
      sparkleCursor: false,
      marqueeHeadline: true,
      badges: ["musiclover"],
    },
  },
  {
    id: "neon-arcade",
    name: "Neon Arcade Carpet",
    tagline: "Blacklight squiggles, token gold & one more credit",
    config: {
      presetId: "neon-arcade",
      canvasBg: "#0a0718",
      boxBg: "#140f2b",
      boxBorder: "#ff3fa4",
      boxHeaderBg: "#5a22d6",
      boxHeaderText: "#ffffff",
      accentBg: "#10304a",
      accentText: "#ffd23f",
      textColor: "#ece8ff",
      linkColor: "#4fe3ff",
      tableLabelBg: "#251a4d",
      tableValueBg: "#1a1338",
      fontChoice: "verdana",
      cardOpacity: 93,
      patternId: "arcade",
      wallpaperUrl: "",
      sparkleCursor: true,
      marqueeHeadline: true,
      badges: ["gamer", "certifiedcool"],
    },
  },
  {
    id: "scrapbook-notebook",
    name: "Scrapbook Notebook",
    tagline: "Ruled paper, pressed flowers & washi-tape pink",
    config: {
      presetId: "scrapbook-notebook",
      canvasBg: "#fdfaf0",
      boxBg: "#fffefa",
      boxBorder: "#b58a9c",
      boxHeaderBg: "#8c4f68",
      boxHeaderText: "#ffffff",
      accentBg: "#dfe8cf",
      accentText: "#43552a",
      textColor: "#3a2d2b",
      linkColor: "#8a3557",
      tableLabelBg: "#f3dfe4",
      tableValueBg: "#fbf3ec",
      fontChoice: "georgia",
      cardOpacity: 97,
      patternId: "notebook",
      wallpaperUrl: "",
      sparkleCursor: false,
      marqueeHeadline: false,
      badges: ["familyfirst"],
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

/** A self-contained SVG tile as a CSS background, so patterns never load anything external. */
function svgTile(width: number, height: number, shapes: string): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}">${shapes}</svg>`;
  return `background-image: url("data:image/svg+xml,${encodeURIComponent(svg)}"); background-size: ${width}px ${height}px;`;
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
    case "bubbles": {
      const bubble = (x: number, y: number, r: number) =>
        `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff" fill-opacity=".2" stroke="#fff" stroke-opacity=".6"/>` +
        `<ellipse cx="${x - r * 0.25}" cy="${y - r * 0.45}" rx="${r * 0.45}" ry="${r * 0.25}" fill="#fff" fill-opacity=".55"/>`;
      return svgTile(
        160,
        160,
        bubble(36, 40, 22) + bubble(112, 28, 10) + bubble(118, 104, 30) + bubble(44, 120, 13) + bubble(76, 78, 6)
      );
    }
    case "clouds": {
      const cloud = (x: number, y: number, scale: number) =>
        `<path transform="translate(${x} ${y}) scale(${scale})" d="M12 40a12 12 0 0 1 2-24 18 18 0 0 1 34-6 15 15 0 0 1 24 8 11 11 0 0 1 2 22z" fill="#fff" fill-opacity=".7"/>`;
      return svgTile(260, 180, cloud(18, 20, 1.2) + cloud(150, 100, 1) + cloud(60, 128, 0.55));
    }
    case "plaid": {
      const stripes = (angle: string) =>
        `linear-gradient(${angle}, rgba(0,0,0,0.3) 0 18px, transparent 18px 30px, ${accentHex}55 30px 34px, transparent 34px 46px, rgba(255,255,255,0.1) 46px 48px, transparent 48px)`;
      return `background-image: ${stripes("90deg")}, ${stripes("0deg")}; background-size: 64px 64px;`;
    }
    case "halftone":
      return `background-image: radial-gradient(${accentHex}22 3px, transparent 3.5px), radial-gradient(${accentHex}22 1.6px, transparent 2.1px); background-size: 16px 16px; background-position: 0 0, 8px 8px;`;
    case "arcade":
      return svgTile(
        140,
        140,
        `<g fill="none" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" opacity=".24">` +
          `<path d="M12 30q8-14 16 0t16 0 16 0" stroke="#4fe3ff"/>` +
          `<path d="M92 16l20 6-15 15z" stroke="#ffd23f"/>` +
          `<path d="M84 78l10 12 8-14 10 12 8-14" stroke="${accentHex}"/>` +
          `<circle cx="34" cy="82" r="9" stroke="#7dff6b"/>` +
          `<path d="M62 118q14-4 10 8t10 8" stroke="#ffd23f"/>` +
          `<path d="M16 122h12M22 116v12M70 56h10M75 51v10M122 118h8" stroke="#4fe3ff"/>` +
          `</g>`
      );
    case "notebook":
      return `background-image: linear-gradient(90deg, rgba(220,80,100,0.4) 1px, transparent 1px), linear-gradient(transparent 23px, rgba(70,120,190,0.24) 23px); background-size: 100% 100%, 24px 24px; background-position: 7px 0, 0 0; background-repeat: no-repeat, repeat;`;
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
