export interface RetroSticker {
  code: string;
  label: string;
  text: string;
  bg: string;
  border: string;
  color: string;
  emoji: string;
}

export const RETRO_STICKERS: RetroSticker[] = [
  {
    code: "thanks4add",
    label: "Thanks 4 The Add!",
    text: "★ THANKS 4 THE ADD! ★",
    bg: "linear-gradient(90deg, #ff66cc 0%, #9933ff 100%)",
    border: "#cc0099",
    color: "#ffffff",
    emoji: "💖",
  },
  {
    code: "pc4pc",
    label: "PC4PC?",
    text: "PC4PC? LEAVE SOME LOVE!",
    bg: "linear-gradient(90deg, #003399 0%, #3399ff 100%)",
    border: "#002266",
    color: "#ffffff",
    emoji: "💬",
  },
  {
    code: "top8bff",
    label: "Top 8 BFF",
    text: "♥ TOP 8 FOR LIFE ♥",
    bg: "linear-gradient(90deg, #ff6600 0%, #ffaa00 100%)",
    border: "#cc4400",
    color: "#ffffff",
    emoji: "🏆",
  },
  {
    code: "missu",
    label: "Miss You!",
    text: "✿ MISS U!! CALL SOON ✿",
    bg: "linear-gradient(90deg, #ec4899 0%, #f43f5e 100%)",
    border: "#be123c",
    color: "#ffffff",
    emoji: "🌸",
  },
  {
    code: "rawr",
    label: "Rawr 2006",
    text: "RAWR = I ♥ U IN DINO",
    bg: "linear-gradient(90deg, #111827 0%, #db2777 100%)",
    border: "#111827",
    color: "#fde047",
    emoji: "🦖",
  },
  {
    code: "hugs",
    label: "Sending Hugs",
    text: "☀ SENDING BIG HUGS! ☀",
    bg: "linear-gradient(90deg, #059669 0%, #10b981 100%)",
    border: "#047857",
    color: "#ffffff",
    emoji: "🤗",
  },
  {
    code: "happybday",
    label: "Happy Birthday!",
    text: "★ HAPPY BIRTHDAY!! ★",
    bg: "linear-gradient(90deg, #7c3aed 0%, #f59e0b 100%)",
    border: "#5b21b6",
    color: "#ffffff",
    emoji: "🎂",
  },
  {
    code: "vibes2006",
    label: "2006 Vibes",
    text: "♪ 2006 VIBES ONLY ♪",
    bg: "linear-gradient(90deg, #0284c7 0%, #6366f1 100%)",
    border: "#0369a1",
    color: "#e0f2fe",
    emoji: "✨",
  },
];

export function getStickerByCode(code: string | null | undefined): RetroSticker | null {
  if (!code) return null;
  return RETRO_STICKERS.find((s) => s.code === code) ?? null;
}
