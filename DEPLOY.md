# Deploying Free on Vercel + Turso + Cloudflare R2

Run your private, invite-only **OurSpace** network in the cloud for **$0/month** on generous free tiers—with automatic HTTPS, fast edge media delivery, and free Google, GitHub & Discord OAuth support.

---

## Step 1 — Create Your Free Turso Database (libSQL / SQLite)

1. Sign up free at [turso.tech](https://turso.tech/) and create a new database (e.g. `ourspace`).
2. Copy the **Database URL** (starts with `libsql://...`) → this is `DATABASE_URL`.
3. Create an **Auth Token** (Read & Write) → this is `DATABASE_AUTH_TOKEN`.

*(Tables and indexes are created automatically on first request—no manual SQL migrations needed!)*

---

## Step 2 — Create Your Free Cloudflare R2 Bucket (10 GB Free, $0 Egress)

1. Log into the [Cloudflare Dashboard](https://dash.cloudflare.com/) → **R2 Object Storage**.
2. Click **Create bucket** → name it `ourspace-media` (keep **Public Access OFF** — OurSpace serves every photo and MP3 via auth-gated 5-minute private presigned URLs!).
3. Note your **Account ID** (shown on the right side of the R2 overview page) → `R2_ACCOUNT_ID`.
4. Go to **Manage R2 API Tokens → Create API Token**:
   - Permissions: **Object Read & Write** scoped to your `ourspace-media` bucket.
   - Copy **Access Key ID** → `R2_ACCESS_KEY_ID`
   - Copy **Secret Access Key** → `R2_SECRET_ACCESS_KEY`
   - Set `R2_BUCKET=ourspace-media`

---

## Step 3 — Deploy to Vercel (Free Hobby Tier)

1. Push this repo to GitHub (public or private).
2. Open [vercel.com/new](https://vercel.com/new) and import your GitHub repo.
3. Under **Environment Variables**, add:

| Variable | Value |
| :--- | :--- |
| `APP_URL` | `https://your-project.vercel.app` *(or your custom domain)* |
| `DATABASE_URL` | `libsql://...` from Turso |
| `DATABASE_AUTH_TOKEN` | Your Turso auth token |
| `R2_ACCOUNT_ID` | Your Cloudflare Account ID |
| `R2_BUCKET` | `ourspace-media` |
| `R2_ACCESS_KEY_ID` | Your R2 Access Key ID |
| `R2_SECRET_ACCESS_KEY` | Your R2 Secret Access Key |
| `SITE_NAME` *(optional)* | Your custom brand name (e.g. `OurSpace` or `Unfeed`) |

4. Click **Deploy**!
5. Open your live HTTPS URL → you'll be greeted by `/setup` to claim your founder ("Tom") account and start generating invite links for friends & family!

> **Note on Vercel Hobby file size limits:** Vercel Serverless Functions cap single request bodies at ~4.5 MB. Single avatars and photos upload smoothly; for large MP3s (>4 MB), use the **Search Songs** or **Paste Spotify/YouTube Link** tabs (or host on Docker/VPS).

---

## Step 4 — Enable Google Login (Optional, 3 Minutes)

1. Open [Google Cloud Console → Credentials](https://console.cloud.google.com/apis/credentials).
2. Configure **OAuth consent screen** (External, App name: `OurSpace`, add your email).
3. Click **Create Credentials → OAuth client ID → Web application**:
   - **Authorized JavaScript origins:** `https://your-domain.com`
   - **Authorized redirect URI:** `https://your-domain.com/api/auth/oauth/google/callback`
4. Add `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET` to Vercel Environment Variables and redeploy.
5. **Continue with Google** (and **Join with Google** on `/invite/<code>`) automatically appear—and uninvited strangers remain blocked!

---

## Step 5 — Enable GitHub & Discord Logins (Optional, Free!)

- **GitHub:** Open [GitHub Developer Settings → OAuth Apps → New OAuth App](https://github.com/settings/developers):
  - Homepage URL: `https://your-domain.com`
  - Authorization callback URL: `https://your-domain.com/api/auth/oauth/github/callback`
  - Add `GITHUB_CLIENT_ID` and `GITHUB_CLIENT_SECRET` to Vercel Environment Variables.
- **Discord:** Open [Discord Developer Portal → Applications → New Application](https://discord.com/developers/applications) → **OAuth2**:
  - Redirect URL: `https://your-domain.com/api/auth/oauth/discord/callback`
  - Add `DISCORD_CLIENT_ID` and `DISCORD_CLIENT_SECRET` to Vercel Environment Variables.
- Redeploy on Vercel—**Continue with GitHub** and **Continue with Discord** appear automatically!
