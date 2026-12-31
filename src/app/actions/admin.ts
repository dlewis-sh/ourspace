"use server";

import crypto from "node:crypto";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { and, count, eq, gt, isNull } from "drizzle-orm";
import { z } from "zod";
import { db, ensureDb } from "@/db";
import { oauthAccounts, passwordResets, sessions, users } from "@/db/schema";
import {
  createSession,
  hashPassword,
  requireAdmin,
  requireUser,
  verifyPassword,
} from "@/lib/auth";
import type { ActionState } from "./auth";

function sha256(input: string): string {
  return crypto.createHash("sha256").update(input).digest("hex");
}

export async function generatePasswordResetLinkAction(
  targetUserId: string
): Promise<{ ok: boolean; resetPath?: string; error?: string }> {
  const admin = await requireAdmin();
  const [target] = await db.select().from(users).where(eq(users.id, targetUserId)).limit(1);
  if (!target) {
    return { ok: false, error: "Member not found." };
  }

  const rawToken = crypto.randomBytes(24).toString("base64url");
  const tokenHash = sha256(rawToken);
  const now = Date.now();
  const expiresAt = now + 1000 * 60 * 60 * 24; // 24 hours

  await db.insert(passwordResets).values({
    id: crypto.randomUUID(),
    userId: target.id,
    tokenHash,
    createdByUserId: admin.id,
    expiresAt,
    usedAt: null,
    createdAt: now,
  });

  revalidatePath("/admin/users");
  return { ok: true, resetPath: `/reset/${rawToken}` };
}

export async function toggleUserRoleAction(formData: FormData): Promise<void> {
  const admin = await requireAdmin();
  const targetUserId = String(formData.get("userId") || "");
  const nextRole = formData.get("role") === "admin" ? "admin" : "member";
  if (!targetUserId) return;

  if (targetUserId === admin.id && nextRole !== "admin") {
    const [adminCount] = await db
      .select({ value: count() })
      .from(users)
      .where(eq(users.role, "admin"));
    if ((adminCount?.value ?? 0) <= 1) {
      return; // Never remove the last admin
    }
  }

  await db.update(users).set({ role: nextRole }).where(eq(users.id, targetUserId));
  revalidatePath("/admin/users");
}

const resetPasswordSchema = z
  .object({
    token: z.string().min(10),
    password: z.string().min(6, "New password must be at least 6 characters.").max(128),
    confirmPassword: z.string(),
  })
  .refine((d) => d.password === d.confirmPassword, {
    message: "Passwords do not match.",
    path: ["confirmPassword"],
  });

export async function completePasswordResetAction(
  _prevState: ActionState,
  formData: FormData
): Promise<ActionState> {
  await ensureDb();
  const parsed = resetPasswordSchema.safeParse({
    token: formData.get("token"),
    password: formData.get("password"),
    confirmPassword: formData.get("confirmPassword"),
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message || "Please check your new password." };
  }

  const now = Date.now();
  const tokenHash = sha256(parsed.data.token);

  const [resetRow] = await db
    .select()
    .from(passwordResets)
    .where(
      and(
        eq(passwordResets.tokenHash, tokenHash),
        isNull(passwordResets.usedAt),
        gt(passwordResets.expiresAt, now)
      )
    )
    .limit(1);

  if (!resetRow) {
    return { error: "This password reset link is invalid, expired, or already used." };
  }

  await db
    .update(users)
    .set({ passwordHash: hashPassword(parsed.data.password) })
    .where(eq(users.id, resetRow.userId));

  await db
    .update(passwordResets)
    .set({ usedAt: now })
    .where(eq(passwordResets.id, resetRow.id));

  // Clear old sessions and create a fresh session for the user
  await db.delete(sessions).where(eq(sessions.userId, resetRow.userId));
  await createSession(resetRow.userId);
  redirect("/home");
}

const ownPasswordSchema = z
  .object({
    currentPassword: z.string().optional().default(""),
    newPassword: z.string().min(6, "New password must be at least 6 characters.").max(128),
    confirmPassword: z.string(),
  })
  .refine((d) => d.newPassword === d.confirmPassword, {
    message: "New passwords do not match.",
    path: ["confirmPassword"],
  });

export async function updateOwnPasswordAction(
  _prevState: ActionState,
  formData: FormData
): Promise<ActionState> {
  const user = await requireUser();
  const parsed = ownPasswordSchema.safeParse({
    currentPassword: formData.get("currentPassword") || "",
    newPassword: formData.get("newPassword"),
    confirmPassword: formData.get("confirmPassword"),
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message || "Please check your inputs." };
  }

  const hasExistingPassword = user.passwordHash.trim().length > 0;
  if (hasExistingPassword) {
    if (!verifyPassword(parsed.data.currentPassword, user.passwordHash)) {
      return { error: "Your current password is incorrect." };
    }
  }

  await db
    .update(users)
    .set({ passwordHash: hashPassword(parsed.data.newPassword) })
    .where(eq(users.id, user.id));

  revalidatePath("/settings/account");
  return {
    success: hasExistingPassword
      ? "Password updated successfully!"
      : "Backup password created! You can now sign in with email/password or OAuth.",
  };
}

export async function unlinkOAuthAccountAction(formData: FormData): Promise<void> {
  const user = await requireUser();
  const accountId = String(formData.get("accountId") || "");
  if (!accountId) return;

  const userAccounts = await db
    .select()
    .from(oauthAccounts)
    .where(eq(oauthAccounts.userId, user.id));

  const hasPassword = user.passwordHash.trim().length > 0;
  if (!hasPassword && userAccounts.length <= 1) {
    // Prevent user from locking themselves out
    return;
  }

  await db
    .delete(oauthAccounts)
    .where(and(eq(oauthAccounts.id, accountId), eq(oauthAccounts.userId, user.id)));

  revalidatePath("/settings/account");
}
