# OurSpace

**A community-built, open-source 2006 MySpace-inspired social network — zero algorithms, zero ads, and invite-only by design.**

> **Interactive Demo & Tour (No Login Needed):** [**ourspace-teal.vercel.app/demo**](https://ourspace-teal.vercel.app/demo) *(try live 2006 themes, safe Custom CSS, retro synth music player, Top 8 drag-and-drop, and wall stickers right in your browser!)*
>
> **Live Instance:** [**ourspace-teal.vercel.app**](https://ourspace-teal.vercel.app) *(invite-only preview powered by Next.js, Turso & Cloudflare R2)*

---

## What This Project Is All About

Social media used to feel human. You checked in on real friends and family in plain chronological order, debated who earned a spot in your **Top 8**, picked a **profile song** that captured your vibe, traded **bulletins** and **wall comments with 2006 stickers**, and customized your corner of the web with **themes, blinkies, and safe HTML/CSS**.

**OurSpace** is an open-source community effort to bring that joyful, creative 2006 energy to modern phones and browsers — without doomscrolling feeds, engagement algorithms, tracking, or ads. Everything stays chronological, personal, and shaped by the community building it together.

---

## Screenshots

### Classic 2006 Two-Column Profile (Music Deck, Top 8 & Wall Comments)
![Classic 2006 Profile](docs/screenshots/profile-classic.png)

### Home Dashboard (Chronological Status Feed, Live Alerts, Bulletins & Groups)
![Home Dashboard](docs/screenshots/home-dashboard.png)

### Custom Profile Themes (Emo / Scene Pink, Sparkle Cursor, Blinkies & Plain View Toggle)
![Custom Themed Profile](docs/screenshots/profile-themed.png)

### Pimp-My-Profile Theme Studio (Live Preview, Presets, Patterns & Safe Custom HTML/CSS)
![Theme Studio](docs/screenshots/theme-studio.png)

### Modern Profile Music Studio (Instant Song Search, Spotify/YouTube Links & MP3 Uploads)
![Profile Music Studio](docs/screenshots/music-studio.png)

---

## Features

- **Classic 2006 Two-Column Profiles (`/u/[username]`):** Pulsing *"Online Now!"* badge, Contacting box, OurSpace URL copier, two-tone Interests & Details tables, Extended Network banner, About Me / Who I'd Like to Meet blurbs, Latest Blog Entries, and configurable **Top 4 / 8 / 12 / 16 Friends** with drag-and-drop & mobile arrow reordering.
- **Threaded Comment Wall, 2006 Stickers & Safe Classic HTML:** Two-column orange-bordered comment wall with threaded replies, photo attachments, built-in 2006 blinkie/sticker picker, pagination, and optional owner comment approval. Supports server-sanitized classic HTML (`<b>`, `<i>`, `<center>`, `<font>`, `<marquee>`, `<blink>`, glitter `<img>`s) while strictly blocking scripts and XSS.
- **Retro Flash-Style Profile Music Player (`/settings/music`):** Dark metallic audio deck with glowing LCD marquee, animated equalizer bars, timeline scrubber, volume control, 1–5 song playlists, and per-user Auto-Play preference. Add songs via **Instant Song Search**, **one-paste Spotify / YouTube / SoundCloud links** (auto-fetches title, artist & cover art), or **MP3 / OGG / WAV / M4A uploads**.
- **Pimp-My-Profile Theme Studio & Shareable Layouts Gallery (`/settings/theme`, `/layouts`):** 13 one-click nostalgic presets, color pickers, card opacity, retro/modern fonts, 13 tiled CSS patterns, custom wallpaper uploads, sparkle cursor trail, scrolling headline, profile blinkies, custom HTML banner, and strictly scoped **Safe Custom CSS** (including pasting `<style>...</style>` directly inside *About Me*!). Includes a 1-click **"Plain View"** readability toggle and a community **Layouts Gallery** with full Live Preview and 1-click Apply.
- **Bulletins, Photo Albums, Categorized WYSIWYG Blogs, Groups & Classic Mail:**
  - **Bulletins (`/bulletins`):** Expiring or pinned announcements & classic surveys with threaded replies.
  - **Photo Albums (`/albums`):** Multi-photo uploads, full-screen Lightbox viewer, captions, comments, and *"Set as Profile Pic"*.
  - **Blogs (`/blogs`):** Visual WYSIWYG editor, browsable categories, *"Currently Listening / Mood / Drinking"* bar, visibility controls, and threaded comments.
  - **Groups (`/groups`):** Topic and interest groups with member rosters and threaded discussions.
  - **Classic Mail (`/mail`):** Inbox, Sent, and Saved folders with quick replies and live *"New Mail!"* Home alerts.
- **Invite-Only & Privacy-First:** Invite links (`/invite/<code>`), automatic first-friend ("Tom") welcome flow, admin member tools & one-time password reset links (`/reset/<token>`), auth-gated private media delivery, and optional **Google, GitHub & Discord** login (zero Facebook!).
- **Mobile-First PWA:** Installable via *"Add to Home Screen"* with Web App Manifest and mobile-friendly touch UI.

---

## Tech Stack

- **Framework:** Next.js 15 (App Router, React 19, TypeScript)
- **Styling:** Tailwind CSS v4 + scoped 2006 CSS theme engine
- **Database & ORM:** Drizzle ORM + `@libsql/client` (SQLite locally / Turso in production)
- **Media Storage:** Private auth-gated media API (local disk in dev / Cloudflare R2 presigned URLs in production)
- **Auth & Safety:** `scrypt` password hashing, HTTP-only sessions, Arctic OAuth 2.0/OIDC, `sanitize-html` classic HTML allowlist, and `.profile-canvas` CSS scoper

---

## Running Locally & Contributing

We'd love your help shaping **OurSpace** — whether that's new retro themes, classic widgets, accessibility improvements, bug fixes, or fresh nostalgic features!

```bash
npm install
npm run dev
```

Open `http://localhost:3000` to run the local setup wizard (check the demo-friends option to populate sample profiles, bulletins, blogs, and themes right away).

Before opening a pull request, please run:

```bash
npm run typecheck
npm run build
```

See [CONTRIBUTING.md](./CONTRIBUTING.md) for guidelines and [DEPLOY.md](./DEPLOY.md) for production deployment notes.

---

## License

MIT — see [LICENSE](./LICENSE).
