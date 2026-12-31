import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { decodeIdToken } from "arctic";
import { and, eq, sql } from "drizzle-orm";
import { db, ensureDb } from "@/db";
import { invites, oauthAccounts, statusUpdates, users } from "@/db/schema";
import { connectWithDefaultFriend, createSession } from "@/lib/auth";
import { getInitialsAvatarDataUrl } from "@/lib/format";
import {
  createDiscordClient,
  createGitHubClient,
  createGoogleClient,
  getAppBaseUrl,
  isProviderConfigured,
  isValidOAuthProvider,
  OAUTH_STATE_COOKIE,
  type OAuthProviderId,
} from "@/lib/oauth";

interface StoredOAuthState {
  provider: OAuthProviderId;
  mode: "login" | "invite" | "link";
  inviteCode?: string;
  linkUserId?: string;
  state: string;
  codeVerifier: string;
}

interface ProviderProfile {
  providerAccountId: string;
  email: string;
  emailVerified: boolean;
  displayName: string;
}

async function fetchProviderProfile(
  provider: OAuthProviderId,
  code: string,
  codeVerifier: string,
  baseUrl: string
): Promise<ProviderProfile> {
  if (provider === "google") {
    const client = createGoogleClient(baseUrl);
    const tokens = await client.validateAuthorizationCode(code, codeVerifier);
    const claims = decodeIdToken(tokens.idToken()) as {
      sub?: string;
      email?: string;
      email_verified?: boolean;
      name?: string;
    };
    if (!claims.sub || !claims.email) throw new Error("Google did not return an email address.");
    return {
      providerAccountId: String(claims.sub),
      email: claims.email.toLowerCase(),
      emailVerified: Boolean(claims.email_verified),
      displayName: claims.name || claims.email.split("@")[0],
    };
  }

  if (provider === "github") {
    const client = createGitHubClient(baseUrl);
    const tokens = await client.validateAuthorizationCode(code);
    const accessToken = tokens.accessToken();

    const userRes = await fetch("https://api.github.com/user", {
      headers: { Authorization: `Bearer ${accessToken}`, "User-Agent": "OurSpace" },
    });
    const ghUser = (await userRes.json()) as {
      id?: number;
      login?: string;
      name?: string;
      email?: string;
    };

    const emailsRes = await fetch("https://api.github.com/user/emails", {
      headers: { Authorization: `Bearer ${accessToken}`, "User-Agent": "OurSpace" },
    });
    const emails = (await emailsRes.json()) as Array<{
      email: string;
      primary: boolean;
      verified: boolean;
    }>;
    const primary = Array.isArray(emails)
      ? emails.find((e) => e.primary && e.verified) ?? emails.find((e) => e.verified)
      : undefined;

    if (!ghUser.id) throw new Error("GitHub did not return a user profile.");
    const email = (primary?.email || ghUser.email || "").toLowerCase();
    return {
      providerAccountId: String(ghUser.id),
      email,
      emailVerified: Boolean(primary?.verified),
      displayName: ghUser.name || ghUser.login || "OurSpace Member",
    };
  }

  // Discord
  const client = createDiscordClient(baseUrl);
  const tokens = await client.validateAuthorizationCode(code, codeVerifier);
  const res = await fetch("https://discord.com/api/users/@me", {
    headers: { Authorization: `Bearer ${tokens.accessToken()}` },
  });
  const dUser = (await res.json()) as {
    id?: string;
    username?: string;
    global_name?: string;
    email?: string;
    verified?: boolean;
  };
  if (!dUser.id) throw new Error("Discord did not return a user profile.");
  return {
    providerAccountId: String(dUser.id),
    email: (dUser.email || "").toLowerCase(),
    emailVerified: Boolean(dUser.verified),
    displayName: dUser.global_name || dUser.username || "OurSpace Member",
  };
}

async function generateUniqueUsername(seedName: string): Promise<string> {
  const base =
    seedName
      .toLowerCase()
      .replace(/[^a-z0-9_-]/g, "")
      .slice(0, 18) || "member";
  const safeBase = base.length >= 3 ? base : `${base}2006`;

  let candidate = safeBase;
  for (let i = 0; i < 20; i++) {
    const [existing] = await db
      .select({ id: users.id })
      .from(users)
      .where(eq(users.username, candidate))
      .limit(1);
    if (!existing) return candidate;
    candidate = `${safeBase.slice(0, 18)}_${Math.floor(100 + Math.random() * 900)}`;
  }
  return `member_${crypto.randomBytes(3).toString("hex")}`;
}

async function handleCallback(
  request: Request,
  providerParam: string,
  code: string | null,
  stateParam: string | null
) {
  await ensureDb();
  const baseUrl = getAppBaseUrl(request.url, request.headers);

  const failRedirect = (message: string, path = "/login") =>
    NextResponse.redirect(`${baseUrl}${path}?oauth_error=${encodeURIComponent(message)}`);

  if (!isValidOAuthProvider(providerParam) || !isProviderConfigured(providerParam)) {
    return failRedirect("Unsupported or unconfigured login provider.");
  }

  const cookieStore = await cookies();
  const rawStateCookie = cookieStore.get(OAUTH_STATE_COOKIE)?.value;
  cookieStore.delete(OAUTH_STATE_COOKIE);

  if (!rawStateCookie || !code || !stateParam) {
    return failRedirect("Login session expired or was cancelled. Please try again.");
  }

  let stored: StoredOAuthState;
  try {
    stored = JSON.parse(rawStateCookie) as StoredOAuthState;
  } catch {
    return failRedirect("Invalid OAuth state cookie.");
  }

  if (stored.provider !== providerParam || stored.state !== stateParam) {
    return failRedirect("OAuth state verification failed. Please try again.");
  }

  let profile: ProviderProfile;
  try {
    profile = await fetchProviderProfile(
      providerParam,
      code,
      stored.codeVerifier,
      baseUrl
    );
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Could not verify login with provider.";
    return failRedirect(msg);
  }

  // 1) LINK MODE — attach third-party login to an existing signed-in member
  if (stored.mode === "link" && stored.linkUserId) {
    const [existingLink] = await db
      .select()
      .from(oauthAccounts)
      .where(
        and(
          eq(oauthAccounts.provider, providerParam),
          eq(oauthAccounts.providerAccountId, profile.providerAccountId)
        )
      )
      .limit(1);

    if (existingLink && existingLink.userId !== stored.linkUserId) {
      return failRedirect(
        "That third-party account is already linked to another member.",
        "/settings/account"
      );
    }

    if (!existingLink) {
      await db.insert(oauthAccounts).values({
        id: crypto.randomUUID(),
        userId: stored.linkUserId,
        provider: providerParam,
        providerAccountId: profile.providerAccountId,
        providerEmail: profile.email,
        createdAt: Date.now(),
      });
    }

    return NextResponse.redirect(`${baseUrl}/settings/account?linked=${providerParam}`);
  }

  // 2) Check if this third-party account is already linked to an OurSpace member
  const [linked] = await db
    .select()
    .from(oauthAccounts)
    .where(
      and(
        eq(oauthAccounts.provider, providerParam),
        eq(oauthAccounts.providerAccountId, profile.providerAccountId)
      )
    )
    .limit(1);

  if (linked) {
    await createSession(linked.userId);
    return NextResponse.redirect(`${baseUrl}/home`);
  }

  // 3) Check if an existing member has the same verified email (safe auto-link on login!)
  if (profile.email && profile.emailVerified) {
    const [existingUser] = await db
      .select()
      .from(users)
      .where(eq(users.email, profile.email))
      .limit(1);

    if (existingUser) {
      await db.insert(oauthAccounts).values({
        id: crypto.randomUUID(),
        userId: existingUser.id,
        provider: providerParam,
        providerAccountId: profile.providerAccountId,
        providerEmail: profile.email,
        createdAt: Date.now(),
      });
      await createSession(existingUser.id);
      return NextResponse.redirect(`${baseUrl}/home`);
    }
  }

  // 4) INVITE SIGNUP MODE — create a brand-new OurSpace member using a valid invite code!
  if (stored.mode === "invite" && stored.inviteCode) {
    if (!profile.email) {
      return failRedirect(
        "Your login provider did not share an email address. Please sign up with email below.",
        `/invite/${encodeURIComponent(stored.inviteCode)}`
      );
    }

    const now = Date.now();
    const [invite] = await db
      .select()
      .from(invites)
      .where(eq(invites.code, stored.inviteCode))
      .limit(1);

    if (
      !invite ||
      invite.revoked ||
      (invite.expiresAt !== null && invite.expiresAt < now) ||
      (invite.maxUses !== null && invite.usesCount >= invite.maxUses)
    ) {
      return failRedirect("That invite code is no longer valid.");
    }

    const username = await generateUniqueUsername(profile.displayName || profile.email.split("@")[0]);
    const userId = crypto.randomUUID();

    await db.insert(users).values({
      id: userId,
      username,
      email: profile.email,
      passwordHash: "",
      role: "member",
      displayName: profile.displayName.slice(0, 40),
      headline: "New to OurSpace!",
      avatarUrl: getInitialsAvatarDataUrl(profile.displayName, "#6699CC"),
      moodText: "excited",
      moodEmoji: "✨",
      statusText: "Just joined OurSpace!",
      detailsHereFor: "Friends & Family",
      isDefaultFriend: false,
      profileViews: 1,
      lastActiveAt: now,
      createdAt: now,
    });

    await db.insert(oauthAccounts).values({
      id: crypto.randomUUID(),
      userId,
      provider: providerParam,
      providerAccountId: profile.providerAccountId,
      providerEmail: profile.email,
      createdAt: now,
    });

    await db
      .update(invites)
      .set({ usesCount: sql`${invites.usesCount} + 1` })
      .where(eq(invites.id, invite.id));

    await db.insert(statusUpdates).values({
      id: crypto.randomUUID(),
      userId,
      content: "Just joined OurSpace! Say hi 👋",
      moodText: "excited",
      moodEmoji: "✨",
      createdAt: now,
    });

    await connectWithDefaultFriend(userId);
    await createSession(userId);
    return NextResponse.redirect(`${baseUrl}/settings/profile`);
  }

  // 5) Uninvited stranger attempting OAuth on /login -> strictly blocked!
  return failRedirect(
    "OurSpace is invite-only — no account matched that login. Ask your friend or family admin for an invite link first!"
  );
}

export async function GET(
  request: Request,
  context: { params: Promise<{ provider: string }> }
) {
  const { provider } = await context.params;
  const url = new URL(request.url);
  return handleCallback(
    request,
    provider,
    url.searchParams.get("code"),
    url.searchParams.get("state")
  );
}
