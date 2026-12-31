# Contributing

Welcome! This project is a nostalgic, zero-algorithm, self-hostable 2006-era social network designed for private friend groups, families, and small communities.

## Local Development

```bash
npm install
npm run dev
```

Before opening a pull request, please verify:

```bash
npm run typecheck
npm run build
```

## Guiding Principles
1. **Zero algorithms, zero tracking, zero ads** — everything stays strictly chronological and human-curated.
2. **Invite-only & private by default** — every profile, post, and uploaded photo/MP3 is gated behind authentication.
3. **2006 charm, modern UX** — keep the iconic 2006 look and customization freedom while ensuring fast, accessible, mobile-friendly interactions.
4. **Zero-config self-hosting** — `npm run dev` and `docker compose up` should always work out of the box with local SQLite and zero mandatory third-party accounts.
