import React from "react";
import Link from "next/link";
import { eq } from "drizzle-orm";
import { db, ensureDb } from "@/db";
import { invites, users } from "@/db/schema";
import { getEnabledOAuthProviders } from "@/lib/oauth";
import { PublicShell } from "@/components/PublicShell";
import { OAuthButtons } from "@/components/OAuthButtons";
import { InviteRegisterForm } from "./InviteRegisterForm";

export const dynamic = "force-dynamic";

export default async function InviteCodePage({
  params,
  searchParams,
}: {
  params: Promise<{ code: string }>;
  searchParams: Promise<{ oauth_error?: string }>;
}) {
  await ensureDb();
  const { code: rawCode } = await params;
  const { oauth_error } = await searchParams;
  const code = decodeURIComponent(rawCode).trim().toUpperCase();

  const rows = await db
    .select({
      invite: invites,
      creatorName: users.displayName,
    })
    .from(invites)
    .leftJoin(users, eq(invites.createdByUserId, users.id))
    .where(eq(invites.code, code))
    .limit(1);

  const row = rows[0];
  const now = Date.now();
  const isInvalid =
    !row ||
    row.invite.revoked ||
    (row.invite.expiresAt !== null && row.invite.expiresAt < now) ||
    (row.invite.maxUses !== null && row.invite.usesCount >= row.invite.maxUses);

  const enabledProviders = getEnabledOAuthProviders();

  return (
    <PublicShell subtitle="You're Invited to OurSpace!">
      <div className="max-w-xl mx-auto space-y-4">
        {isInvalid ? (
          <div className="os-box">
            <div className="os-box-header !bg-[#cc0000]">Invite Link Unavailable</div>
            <div className="p-5 space-y-3">
              <p className="m-0 text-[13px]">
                Sorry — invite code <code className="font-mono font-bold">{code}</code> is invalid,
                expired, or has already been used.
              </p>
              <p className="m-0 text-[12px] text-[#555]">
                Ask your friend or family admin to generate a fresh invite link for you.
              </p>
              <Link href="/login" className="os-btn os-btn-primary">
                Back to Login
              </Link>
            </div>
          </div>
        ) : (
          <>
            <div className="os-alert-box p-4">
              <h1 className="text-[17px] font-bold text-[#cc5500] m-0">
                You&rsquo;ve been invited by {row.creatorName || "the network founder"}!
              </h1>
              <p className="text-[12px] text-[#444] mt-1 mb-0">
                Invite: <strong>{row.invite.label || code}</strong> (Code:{" "}
                <span className="font-mono font-bold">{code}</span>)
              </p>
            </div>

            {oauth_error && (
              <div className="border border-[#cc0000] bg-[#fff0f0] text-[#990000] px-3 py-2 text-[12px] font-semibold">
                {oauth_error}
              </div>
            )}

            <div className="os-box">
              <div className="os-box-header">Create Your OurSpace Profile</div>
              <div className="p-4 sm:p-5 space-y-4">
                <InviteRegisterForm code={code} />
                <OAuthButtons providers={enabledProviders} mode="invite" inviteCode={code} />
              </div>
            </div>

            <p className="text-center text-[12px] text-[#555]">
              Already have an account? <Link href="/login">Log in here</Link>.
            </p>
          </>
        )}
      </div>
    </PublicShell>
  );
}
