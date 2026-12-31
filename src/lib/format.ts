export const ONLINE_WINDOW_MS = 1000 * 60 * 5; // 5 minutes

export function isUserOnline(lastActiveAt: number): boolean {
  return Date.now() - lastActiveAt < ONLINE_WINDOW_MS;
}

export function formatClassicDate(timestampMs: number): string {
  const d = new Date(timestampMs);
  const month = d.getMonth() + 1;
  const day = d.getDate();
  const year = d.getFullYear();
  return `${month}/${day}/${year}`;
}

export function formatRelativeTime(timestampMs: number): string {
  const diff = Date.now() - timestampMs;
  if (diff < 60_000) return "just now";
  const mins = Math.floor(diff / 60_000);
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  if (days < 7) return `${days}d ago`;
  return formatClassicDate(timestampMs);
}

export const MOOD_OPTIONS = [
  { emoji: "✨", label: "nostalgic" },
  { emoji: "😄", label: "happy" },
  { emoji: "🤘", label: "rocking out" },
  { emoji: "☕", label: "caffeinated" },
  { emoji: "😴", label: "sleepy" },
  { emoji: "🤩", label: "excited" },
  { emoji: "😎", label: "chillin'" },
  { emoji: "🎮", label: "gaming" },
  { emoji: "🍕", label: "hungry" },
  { emoji: "💛", label: "grateful" },
  { emoji: "🌧️", label: "mellow" },
  { emoji: "🎉", label: "celebrating" },
] as const;

export function getInitialsAvatarDataUrl(name: string, bgColor = "#6699CC"): string {
  const initials = name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? "")
    .join("") || "?";

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="200" height="200" viewBox="0 0 200 200">
    <defs>
      <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="${bgColor}" />
        <stop offset="100%" stop-color="#003399" />
      </linearGradient>
    </defs>
    <rect width="200" height="200" fill="url(#g)" />
    <rect x="8" y="8" width="184" height="184" fill="none" stroke="rgba(255,255,255,0.45)" stroke-width="4" />
    <text x="50%" y="54%" dominant-baseline="middle" text-anchor="middle" fill="#FFFFFF" font-family="Verdana, sans-serif" font-size="72" font-weight="700">${initials}</text>
  </svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}
