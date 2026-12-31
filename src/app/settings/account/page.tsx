import React from "react";
import { eq } from "drizzle-orm";
import { Link2, ShieldCheck, Unlink } from "lucide-react";
import { db } from "@/db";
import { oauthAccounts } from "@/db/schema";
import { requireUser } from "@/lib/auth";
import {
  ALLOWED_OAUTH_PROVIDERS,
  getEnabledOAuthProviders,
  OAUTH_PROVIDER_META,
} from "@/lib/oauth";
import { AppShell } from "@/components/AppShell";
import { unlinkOAuthAccountAction } from "@/app/actions/admin";
import { AccountSecurityForms } from "./AccountSecurityForms";

export const dynamic = "force-dynamic";

export default async function AccountSettingsPage({
  searchParams,
}: {
  searchParams: Promise<{ linked?: string; oauth_error?: string }>;
}) {
  const user = await requireUser();
  const { linked, oauth_error } = await searchParams;

  const myAccounts = await db
    .select()
    .from(oauthAccounts)
    .where(eq(oauthAccounts.userId, user.id));

  const enabledProviders = getEnabledOAuthProviders();
  const hasPassword = user.passwordHash.trim().length > 0;
  const linkedByProvider = new Map(myAccounts.map((a) => [a.provider, a]));

  return (
    <AppShell user={user} activeNav="account">
      <div className="max-w-3xl mx-auto space-y-4">
        <div className="os-alert-box p-3.5">
          <h1 className="text-[16px] font-bold text-[#cc5500] m-0 flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4" />
            Account &amp; Sign-In Settings
          </h1>
          <p className="text-[12px] text-[#444] mt-1 mb-0">
            Manage your password and link third-party logins like Google, GitHub, or Discord
            (never Facebook!).
          </p>
        </div>

        {linked && (
          <div className="border border-[#22a722] bg-[#f2fff2] text-[#137a13] px-3 py-2 text-[12px] font-semibold">
            Successfully linked your {linked} account!
          </div>
        )}
        {oauth_error && (
          <div className="border border-[#cc0000] bg-[#fff0f0] text-[#990000] px-3 py-2 text-[12px] font-semibold">
            {oauth_error}
          </div>
        )}

        {/* Third-Party Connected Accounts */}
        <div className="os-box">
          <div className="os-box-header flex items-center gap-1.5">
            <Link2 className="w-3.5 h-3.5" />
            Connected Third-Party Logins
          </div>
          <div className="p-4 space-y-2.5">
            {ALLOWED_OAUTH_PROVIDERS.map((providerId) => {
              const meta = OAUTH_PROVIDER_META[providerId];
              const existing = linkedByProvider.get(providerId);
              const configured = enabledProviders.includes(providerId);
              const canUnlink = hasPassword || myAccounts.length > 1;

              return (
                <div
                  key={providerId}
                  className="flex flex-wrap items-center justify-between gap-2 p-2.5 border border-[#d5e8fb] bg-[#fcfdff]"
                >
                  <div>
                    <div className="font-bold text-[13px] text-[#003399]">{meta.name}</div>
                    <div className="text-[11px] text-[#666]">
                      {existing
                        ? `Linked${existing.providerEmail ? ` (${existing.providerEmail})` : ""}`
                        : configured
                          ? "Not linked yet"
                          : "Not configured on this server yet (.env.local)"}
                    </div>
                  </div>

                  <div>
                    {existing ? (
                      <form action={unlinkOAuthAccountAction}>
                        <input type="hidden" name="accountId" value={existing.id} />
                        <button
                          type="submit"
                          disabled={!canUnlink}
                          title={
                            canUnlink
                              ? `Unlink ${meta.name}`
                              : "Set a password first before unlinking your only login method"
                          }
                          className="os-btn !py-1 !px-2.5 !text-[11px] disabled:opacity-40"
                        >
                          <Unlink className="w-3 h-3" />
                          Unlink
                        </button>
                      </form>
                    ) : configured ? (
                      <a
                        href={`/api/auth/oauth/${providerId}?mode=link`}
                        className="os-btn os-btn-primary !py-1 !px-3 !text-[11.5px]"
                      >
                        Link {meta.name}
                      </a>
                    ) : (
                      <span className="text-[11px] text-[#777] italic">Disabled</span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Local Password Management */}
        <div className="os-box">
          <div className="os-box-header">
            {hasPassword ? "Change Local Password" : "Set a Local Backup Password"}
          </div>
          <div className="p-4">
            <AccountSecurityForms hasPassword={hasPassword} />
          </div>
        </div>
      </div>
    </AppShell>
  );
}
