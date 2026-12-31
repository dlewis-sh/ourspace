"use client";

import React, { useActionState } from "react";
import { KeyRound } from "lucide-react";
import { completePasswordResetAction } from "@/app/actions/admin";
import type { ActionState } from "@/app/actions/auth";

const initialState: ActionState = {};

export function ResetPasswordForm({ token }: { token: string }) {
  const [state, formAction, isPending] = useActionState(
    completePasswordResetAction,
    initialState
  );

  return (
    <form action={formAction} className="space-y-3.5">
      <input type="hidden" name="token" value={token} />

      {state.error && (
        <div className="border border-[#cc0000] bg-[#fff0f0] text-[#990000] px-3 py-2 text-[12px] font-semibold">
          {state.error}
        </div>
      )}

      <div>
        <label htmlFor="password" className="block text-[12px] font-bold text-[#003399] mb-1">
          New Password *
        </label>
        <input
          id="password"
          name="password"
          type="password"
          required
          minLength={6}
          autoComplete="new-password"
          placeholder="At least 6 characters"
          className="os-input"
        />
      </div>

      <div>
        <label
          htmlFor="confirmPassword"
          className="block text-[12px] font-bold text-[#003399] mb-1"
        >
          Confirm New Password *
        </label>
        <input
          id="confirmPassword"
          name="confirmPassword"
          type="password"
          required
          minLength={6}
          autoComplete="new-password"
          className="os-input"
        />
      </div>

      <button type="submit" disabled={isPending} className="os-btn os-btn-orange w-full">
        <KeyRound className="w-4 h-4" />
        {isPending ? "Saving New Password..." : "Reset Password & Sign In"}
      </button>
    </form>
  );
}
