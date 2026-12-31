export interface DemoFriend {
  id: string;
  username: string;
  displayName: string;
  tagline: string;
  online: boolean;
  avatarBg: string;
  avatarAccent: string;
  emoji: string;
}

export interface DemoComment {
  id: string;
  authorName: string;
  authorUsername: string;
  authorBg: string;
  authorEmoji: string;
  body: string;
  stickerCode?: string | null;
  createdLabel: string;
  replies?: Array<{
    id: string;
    authorName: string;
    authorBg: string;
    authorEmoji: string;
    body: string;
    createdLabel: string;
  }>;
}

export interface DemoBulletin {
  id: string;
  authorName: string;
  authorBg: string;
  authorEmoji: string;
  subject: string;
  body: string;
  createdLabel: string;
  pinned?: boolean;
  repliesCount: number;
}

export interface DemoBlog {
  id: string;
  title: string;
  category: string;
  mood: string;
  createdLabel: string;
  excerpt: string;
  bodyParagraphs: string[];
}

export interface DemoTrack {
  id: string;
  title: string;
  artist: string;
  badge: string;
  badgeColor: string;
  bpm: number;
  notes: number[];
  bassNotes: number[];
  wave: OscillatorType;
}

export function makeDemoAvatarSvg(label: string, bg: string, accent: string, emoji: string): string {
  const safeLabel = label.replace(/[<>&"]/g, "");
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="160" height="160" viewBox="0 0 160 160">
    <defs>
      <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="${bg}"/>
        <stop offset="100%" stop-color="${accent}"/>
      </linearGradient>
    </defs>
    <rect width="160" height="160" fill="url(#g)"/>
    <circle cx="80" cy="64" r="38" fill="rgba(255,255,255,0.18)"/>
    <text x="80" y="78" text-anchor="middle" font-size="44" font-family="Apple Color Emoji, Segoe UI Emoji, Noto Color Emoji, sans-serif">${emoji}</text>
    <rect x="14" y="120" width="132" height="24" rx="3" fill="rgba(0,0,0,0.35)"/>
    <text x="80" y="136" text-anchor="middle" fill="#ffffff" font-family="Verdana, Arial, sans-serif" font-size="13" font-weight="bold">${safeLabel}</text>
  </svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

export const DEMO_PROFILE = {
  displayName: "Tom",
  username: "tom",
  headline: "Welcome back to 2006 — zero algorithms, just friends!",
  gender: "Founder",
  age: 30,
  location: "Santa Monica, CA",
  moodEmoji: "🎸",
  moodText: "nostalgic",
  statusText: "customizing my Top 8 and burning a mix CD for the weekend.",
  avatarUrl: makeDemoAvatarSvg("Tom", "#003399", "#3399ff", "😁"),
  memberSince: "07/14/2006",
  profileViews: 1337,
  aboutMeHtml: `<p>Hey! Welcome to the <b>OurSpace interactive demo</b>. Everything you see on this page works right in your browser (no login needed).</p>
<p>Try switching themes above, hitting <b>Play</b> on the retro music player, dragging my <b>Top 8</b> into a new order, or dropping a 2006 sticker on the comment wall below!</p>
<p><font color="#ff6600"><b>No algorithms. No ads. No endless scrolling.</b></font> Just the cozy, customizable social web we grew up with.</p>`,
  whoIdLikeToMeetHtml: `<p>Friends, family, pixel artists, CSS tinkerers, and anyone who remembers staying up way too late fixing a broken <code>&lt;marquee&gt;</code> tag.</p>`,
  interests: [
    { label: "General", value: "Coding late at night, retro web design, road trips, board games, vinyl records" },
    { label: "Music", value: "Blink-182, Paramore, The Postal Service, Jimmy Eat World, Daft Punk, Fleetwood Mac" },
    { label: "Movies", value: "Napoleon Dynamite, Scott Pilgrim, The Matrix, Eternal Sunshine, Back to the Future" },
    { label: "Television", value: "The Office, Scrubs, Lost, Avatar: The Last Airbender" },
    { label: "Books", value: "Ready Player One, The Hitchhiker's Guide to the Galaxy, Dune" },
    { label: "Heroes", value: "Everyone still building weird, fun, independent corners of the internet" },
  ],
  details: [
    { label: "Status:", value: "Building open-source stuff" },
    { label: "Here for:", value: "Friends, Family, Community" },
    { label: "Hometown:", value: "The Cozy Web" },
    { label: "Zodiac Sign:", value: "Aquarius" },
    { label: "Occupation:", value: "Everyone's First Friend" },
    { label: "Member Since:", value: "07/14/2006" },
  ],
};

export const INITIAL_DEMO_FRIENDS: DemoFriend[] = [
  {
    id: "f-maya",
    username: "maya",
    displayName: "xX_Maya_Xx",
    tagline: "emo pink themes & concert pics",
    online: true,
    avatarBg: "#db2777",
    avatarAccent: "#7e22ce",
    emoji: "🖤",
  },
  {
    id: "f-devon",
    username: "devon",
    displayName: "Devon",
    tagline: "burning a new skate mixtape",
    online: true,
    avatarBg: "#059669",
    avatarAccent: "#0284c7",
    emoji: "🛹",
  },
  {
    id: "f-chloe",
    username: "chloe",
    displayName: "Chloe ★",
    tagline: "brb grabbing iced coffee",
    online: false,
    avatarBg: "#d97706",
    avatarAccent: "#ea580c",
    emoji: "☕",
  },
  {
    id: "f-sam",
    username: "sam",
    displayName: "RetroSam",
    tagline: "beating Zelda on N64 tonight",
    online: true,
    avatarBg: "#16a34a",
    avatarAccent: "#15803d",
    emoji: "🎮",
  },
  {
    id: "f-jordan",
    username: "jordan",
    displayName: "Jordan",
    tagline: "film camera photos incoming",
    online: false,
    avatarBg: "#4f46e5",
    avatarAccent: "#0ea5e9",
    emoji: "📷",
  },
  {
    id: "f-riley",
    username: "riley",
    displayName: "Riley",
    tagline: "always on AIM",
    online: false,
    avatarBg: "#e11d48",
    avatarAccent: "#f59e0b",
    emoji: "🎧",
  },
  {
    id: "f-casey",
    username: "casey",
    displayName: "Casey",
    tagline: "sunday family bbq planner",
    online: false,
    avatarBg: "#9333ea",
    avatarAccent: "#ec4899",
    emoji: "🍕",
  },
  {
    id: "f-taylor",
    username: "taylor",
    displayName: "Taylor",
    tagline: "css wizard in training",
    online: true,
    avatarBg: "#0891b2",
    avatarAccent: "#1d4ed8",
    emoji: "✨",
  },
];

export const INITIAL_DEMO_COMMENTS: DemoComment[] = [
  {
    id: "c-1",
    authorName: "xX_Maya_Xx",
    authorUsername: "maya",
    authorBg: "#db2777",
    authorEmoji: "🖤",
    body: "OMG thanks for putting me at #1 in your Top 8!! Your profile song is stuck in my head all day now lol",
    stickerCode: "top8bff",
    createdLabel: "12 mins ago",
    replies: [
      {
        id: "r-1",
        authorName: "Tom",
        authorBg: "#003399",
        authorEmoji: "😁",
        body: "You earned the #1 spot! Wait till you try the Emo / Scene Pink preset at the top of the page.",
        createdLabel: "8 mins ago",
      },
    ],
  },
  {
    id: "c-2",
    authorName: "Devon",
    authorUsername: "devon",
    authorBg: "#059669",
    authorEmoji: "🛹",
    body: "PC4PC?? Just posted a new bulletin about Saturday pizza night. Check it out!",
    stickerCode: "pc4pc",
    createdLabel: "1 hour ago",
  },
  {
    id: "c-3",
    authorName: "RetroSam",
    authorUsername: "sam",
    authorBg: "#16a34a",
    authorEmoji: "🎮",
    body: "Can't believe there's finally a social site with zero algorithm pushing random rage-bait into my feed. Feels like coming home.",
    stickerCode: "vibes2006",
    createdLabel: "Yesterday",
  },
];

export const INITIAL_DEMO_BULLETINS: DemoBulletin[] = [
  {
    id: "b-1",
    authorName: "Tom",
    authorBg: "#003399",
    authorEmoji: "😁",
    subject: "📌 Welcome to the OurSpace Community Demo!",
    body: "Bulletins are purely chronological — no engagement ranking, no hidden posts. In a real OurSpace instance, admins can pin family or group announcements right here at the top.",
    createdLabel: "Pinned",
    pinned: true,
    repliesCount: 4,
  },
  {
    id: "b-2",
    authorName: "xX_Maya_Xx",
    authorBg: "#db2777",
    authorEmoji: "🖤",
    subject: "Survey: What was your first 2006 profile song??",
    body: "Be honest — was it My Chemical Romance, Dashboard Confessional, Linkin Park, or Usher? Drop yours in the comments!",
    createdLabel: "25 mins ago",
    repliesCount: 9,
  },
  {
    id: "b-3",
    authorName: "Devon",
    authorBg: "#059669",
    authorEmoji: "🛹",
    subject: "Saturday pizza + Mario Kart 64 at my place 🍕",
    body: "Starting around 6pm! Bring controllers if you have them (yes, even the weird third-party Mad Catz one).",
    createdLabel: "2 hours ago",
    repliesCount: 6,
  },
  {
    id: "b-4",
    authorName: "Jordan",
    authorBg: "#4f46e5",
    authorEmoji: "📷",
    subject: "Just uploaded 24 photos from the beach trip!",
    body: "Finally got the disposable camera roll developed and threw them in a new Photo Album. Check 'em out!",
    createdLabel: "Yesterday",
    repliesCount: 3,
  },
];

export const DEMO_BLOGS: DemoBlog[] = [
  {
    id: "blog-1",
    title: "Why we built a zero-algorithm 2006 social network",
    category: "Web & Culture",
    mood: "✨ inspired",
    createdLabel: "Today",
    excerpt:
      "Remember when opening a social site meant checking in on your actual friends, hearing their favorite song, and seeing a chronological feed that ended?",
    bodyParagraphs: [
      "In 2006, your profile actually belonged to you. You picked the background, broke your layout with custom CSS, agonized over your Top 8, and picked the one song that defined your whole week.",
      "OurSpace brings that feeling back with modern safety and speed: server-sanitized classic HTML and scoped CSS, a Plain View escape button if someone goes full neon-glitter, invite-only privacy, and zero ads or engagement algorithms.",
      "Best of all, it's MIT open-source and built to grow with the community. If you miss the cozy web, grab an issue on GitHub and help shape what comes next!",
    ],
  },
  {
    id: "blog-2",
    title: "My Top 5 2006 CSS tricks that still slap in 2026",
    category: "Coding & Themes",
    mood: "💻 tinkering",
    createdLabel: "3 days ago",
    excerpt:
      "Checkerboard backgrounds, translucent boxes, sparkle cursors, and glowing border accents — all safely scoped so nobody can break the navbar.",
    bodyParagraphs: [
      "One of the trickiest parts of rebuilding classic profile customization is letting people express themselves freely without opening up XSS holes or hiding the navigation bar.",
      "In OurSpace, every custom stylesheet and inline <style> block is sanitized and automatically scoped inside .profile-canvas — and every viewer gets a 1-click Plain View button right at the top.",
      "Try clicking 'Try Live Custom CSS' on the Profile tab to test the live sanitizer yourself!",
    ],
  },
];

export const DEMO_TRACKS: DemoTrack[] = [
  {
    id: "demo-synth-1",
    title: "Summer of 2006 (Chiptune Demo)",
    artist: "The Dial-Up Kids",
    badge: "DEMO SYNTH",
    badgeColor: "#38bdf8",
    bpm: 132,
    // C major upbeat nostalgic arpeggio frequencies (Hz)
    notes: [523.25, 659.25, 783.99, 659.25, 587.33, 739.99, 880.0, 739.99, 440.0, 523.25, 659.25, 523.25, 392.0, 493.88, 587.33, 783.99],
    bassNotes: [130.81, 146.83, 110.0, 98.0],
    wave: "triangle",
  },
  {
    id: "demo-synth-2",
    title: "Midnight Away Message (Lo-Fi)",
    artist: "Starfield 99",
    badge: "LO-FI SYNTH",
    badgeColor: "#ff9933",
    bpm: 96,
    // Dreamy Fmaj7 - Em7 - Dm7 - Cmaj7 progression
    notes: [349.23, 440.0, 523.25, 659.25, 329.63, 392.0, 493.88, 587.33, 293.66, 349.23, 440.0, 523.25, 261.63, 329.63, 392.0, 493.88],
    bassNotes: [174.61, 164.81, 146.83, 130.81],
    wave: "sine",
  },
];
