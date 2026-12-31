import React from "react";
import {
  OAUTH_PROVIDER_META,
  type OAuthProviderId,
} from "@/lib/oauth";

interface OAuthButtonsProps {
  providers: OAuthProviderId[];
  mode: "login" | "invite";
  inviteCode?: string;
}

export function OAuthButtons({ providers, mode, inviteCode }: OAuthButtonsProps) {
  if (providers.length === 0) {
    return null;
  }

  const verb = mode === "invite" ? "Join with" : "Continue with";

  return (
    <div className="space-y-2">
      <div className="relative flex items-center py-1">
        <div className="flex-grow border-t border-[#c9dcf0]" />
        <span className="mx-2 text-[11px] text-[#555] font-semibold uppercase tracking-wide">
          Or {mode === "invite" ? "Quick Sign Up" : "Sign In"} With
        </span>
        <div className="flex-grow border-t border-[#c9dcf0]" />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
        {providers.map((id) => {
          const meta = OAUTH_PROVIDER_META[id];
          const params = new URLSearchParams({ mode });
          if (mode === "invite" && inviteCode) {
            params.set("invite", inviteCode);
          }
          const href = `/api/auth/oauth/${id}?${params.toString()}`;

          return (
            <a
              key={id}
              href={href}
              className="inline-flex items-center justify-center gap-2 px-3 py-2 text-[12px] font-bold rounded-[2px] border border-[#7f9db9] hover:opacity-90 hover:no-underline transition-opacity"
              style={{
                backgroundColor: meta.badgeBg,
                color: meta.badgeText,
              }}
            >
              <span>
                {verb} {meta.name}
              </span>
            </a>
          );
        })}
      </div>
      <p className="text-[10.5px] text-[#666] text-center m-0">
        Google, GitHub &amp; Discord supported · No Facebook allowed 😉
      </p>
    </div>
  );
}
