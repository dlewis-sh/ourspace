import { Discord, GitHub, Google } from "arctic";

export const OAUTH_STATE_COOKIE = "ourspace_oauth_state";

export type OAuthProviderId = "google" | "github" | "discord";

export const ALLOWED_OAUTH_PROVIDERS: readonly OAuthProviderId[] = [
  "google",
  "github",
  "discord",
] as const;

export const OAUTH_PROVIDER_META: Record<
  OAuthProviderId,
  { id: OAuthProviderId; name: string; badgeBg: string; badgeText: string }
> = {
  google: {
    id: "google",
    name: "Google",
    badgeBg: "#ffffff",
    badgeText: "#1f2937",
  },
  github: {
    id: "github",
    name: "GitHub",
    badgeBg: "#24292f",
    badgeText: "#ffffff",
  },
  discord: {
    id: "discord",
    name: "Discord",
    badgeBg: "#5865F2",
    badgeText: "#ffffff",
  },
};

export function isValidOAuthProvider(value: string): value is OAuthProviderId {
  return (ALLOWED_OAUTH_PROVIDERS as readonly string[]).includes(value);
}

export function isProviderConfigured(provider: OAuthProviderId): boolean {
  switch (provider) {
    case "google":
      return Boolean(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET);
    case "github":
      return Boolean(process.env.GITHUB_CLIENT_ID && process.env.GITHUB_CLIENT_SECRET);
    case "discord":
      return Boolean(process.env.DISCORD_CLIENT_ID && process.env.DISCORD_CLIENT_SECRET);
  }
}

export function getEnabledOAuthProviders(): OAuthProviderId[] {
  return ALLOWED_OAUTH_PROVIDERS.filter(isProviderConfigured);
}

export function getAppBaseUrl(requestUrl: string, headers: Headers): string {
  if (process.env.APP_URL) {
    return process.env.APP_URL.replace(/\/+$/, "");
  }
  const forwardedProto = headers.get("x-forwarded-proto");
  const forwardedHost = headers.get("x-forwarded-host") || headers.get("host");
  if (forwardedHost) {
    const proto = forwardedProto || "http";
    return `${proto}://${forwardedHost}`.replace(/\/+$/, "");
  }
  return new URL(requestUrl).origin.replace(/\/+$/, "");
}

export function createGoogleClient(baseUrl: string): Google {
  return new Google(
    process.env.GOOGLE_CLIENT_ID!,
    process.env.GOOGLE_CLIENT_SECRET!,
    `${baseUrl}/api/auth/oauth/google/callback`
  );
}

export function createGitHubClient(baseUrl: string): GitHub {
  return new GitHub(
    process.env.GITHUB_CLIENT_ID!,
    process.env.GITHUB_CLIENT_SECRET!,
    `${baseUrl}/api/auth/oauth/github/callback`
  );
}

export function createDiscordClient(baseUrl: string): Discord {
  return new Discord(
    process.env.DISCORD_CLIENT_ID!,
    process.env.DISCORD_CLIENT_SECRET!,
    `${baseUrl}/api/auth/oauth/discord/callback`
  );
}
