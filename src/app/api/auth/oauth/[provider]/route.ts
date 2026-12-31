import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { generateCodeVerifier, generateState } from "arctic";
import { eq } from "drizzle-orm";
import { db, ensureDb } from "@/db";
import { invites } from "@/db/schema";
import { getCurrentUser, shouldUseSecureCookies } from "@/lib/auth";
import {
  createDiscordClient,
  createGitHubClient,
  createGoogleClient,
  getAppBaseUrl,
  isProviderConfigured,
  isValidOAuthProvider,
  OAUTH_STATE_COOKIE,
} from "@/lib/oauth";

export async function GET(
  request: Request,
  context: { params: Promise<{ provider: string }> }
) {
  await ensureDb();
  const { provider } = await context.params;
  const baseUrl = getAppBaseUrl(request.url, request.headers);

  if (!isValidOAuthProvider(provider) || !isProviderConfigured(provider)) {
    return NextResponse.redirect(
      `${baseUrl}/login?oauth_error=${encodeURIComponent("That login provider is not configured on this server.")}`
    );
  }

  const url = new URL(request.url);
  const mode = (url.searchParams.get("mode") || "login") as "login" | "invite" | "link";
  const inviteCode = (url.searchParams.get("invite") || "").trim().toUpperCase();

  let linkUserId: string | undefined;

  if (mode === "link") {
    const currentUser = await getCurrentUser({ touchActivity: false });
    if (!currentUser) {
      return NextResponse.redirect(`${baseUrl}/login`);
    }
    linkUserId = currentUser.id;
  } else if (mode === "invite") {
    if (!inviteCode) {
      return NextResponse.redirect(`${baseUrl}/login?oauth_error=Missing+invite+code`);
    }
    const [inv] = await db.select().from(invites).where(eq(invites.code, inviteCode)).limit(1);
    const now = Date.now();
    const invalid =
      !inv ||
      inv.revoked ||
      (inv.expiresAt !== null && inv.expiresAt < now) ||
      (inv.maxUses !== null && inv.usesCount >= inv.maxUses);
    if (invalid) {
      return NextResponse.redirect(`${baseUrl}/invite/${encodeURIComponent(inviteCode)}`);
    }
  }

  const state = generateState();
  const codeVerifier = generateCodeVerifier();

  let authUrl: URL;
  if (provider === "google") {
    const client = createGoogleClient(baseUrl);
    authUrl = client.createAuthorizationURL(state, codeVerifier, ["openid", "profile", "email"]);
  } else if (provider === "github") {
    const client = createGitHubClient(baseUrl);
    authUrl = client.createAuthorizationURL(state, ["read:user", "user:email"]);
  } else {
    const client = createDiscordClient(baseUrl);
    authUrl = client.createAuthorizationURL(state, codeVerifier, ["identify", "email"]);
  }

  const payload = JSON.stringify({
    provider,
    mode,
    inviteCode: mode === "invite" ? inviteCode : undefined,
    linkUserId,
    state,
    codeVerifier,
  });

  const cookieStore = await cookies();
  cookieStore.set(OAUTH_STATE_COOKIE, payload, {
    httpOnly: true,
    sameSite: "lax",
    secure: shouldUseSecureCookies(),
    path: "/",
    maxAge: 60 * 10, // 10 minutes
  });

  return NextResponse.redirect(authUrl.toString());
}
