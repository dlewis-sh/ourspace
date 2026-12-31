import React from "react";
import crypto from "node:crypto";
import Link from "next/link";
import { and, eq, gt, isNull } from "drizzle-orm";
import { db, ensureDb } from "@/db";
import { passwordResets, users } from "@/db/schema";
import { PublicShell } from "@/components/PublicShell";
import { ResetPasswordForm } from "./ResetPasswordForm";

export const dynamic = "force-dynamic";

export default async function ResetTokenPage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  await ensureDb();
  const { token: rawToken } = await params;
  const token = decodeURIComponent(rawToken).trim();
  const tokenHash = crypto.createHash("sha256").update(token).digest("hex");
  const now = Date.now();

  const rows = await db
    .select({
      reset: passwordResets,
      user: {
        displayName: users.displayName,
        username: users.username,
      },
    })
    .from(passwordResets)
    .innerJoin(users, eq(passwordResets.userId, users.id))
    .where(
      and(
        eq(passwordResets.tokenHash, tokenHash),
        isNull(passwordResets.usedAt),
        gt(passwordResets.expiresAt, now)
      )
    )
    .limit(1);

  const valid = rows[0];

  return (
    <PublicShell subtitle="Password Reset">
      <div className="max-w-md mx-auto">
        {!valid ? (
          <div className="os-box">
            <div className="os-box-header !bg-[#cc0000]">Reset Link Expired or Used</div>
            <div className="p-5 space-y-3">
              <p className="m-0 text-[12.5px]">
                This password reset link is invalid, has expired, or has already been used.
              </p>
              <p className="m-0 text-[12px] text-[#555]">
                Ask your family admin to generate a fresh 24-hour reset link for you.
              </p>
              <Link href="/login" className="os-btn os-btn-primary">
                Back to Login
              </Link>
            </div>
          </div>
        ) : (
          <div className="os-box">
            <div className="os-box-header">
              Reset Password for {valid.user.displayName} (@{valid.user.username})
            </div>
            <div className="p-5">
              <ResetPasswordForm token={token} />
            </div>
          </div>
        )}
      </div>
    </PublicShell>
  );
}
