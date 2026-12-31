"use client";

import React, { useActionState, useState } from "react";
import { KeyRound } from "lucide-react";
import { updateOwnPasswordAction } from "@/app/actions/admin";
import type { ActionState } from "@/app/actions/auth";
import { SaveToast } from "@/components/SaveToast";

const initialState: ActionState = {};

export function AccountSecurityForms({ hasPassword }: { hasPassword: boolean }) {
  const [count, setCount] = useState(0);
  const [state, formAction, isPending] = useActionState(updateOwnPasswordAction, initialState);

  return (
    <form
      action={formAction}
      onSubmit={() => setCount((c) => c + 1)}
      className="space-y-3"
    >
      <SaveToast
        success={state.success}
        error={state.error}
        isPending={isPending}
        triggerKey={count}
      />

      {hasPassword && (
        <div>
          <label
            htmlFor="currentPassword"
            className="block text-[12px] font-bold text-[#003399] mb-1"
          >
            Current Password
          </label>
          <input
            id="currentPassword"
            name="currentPassword"
            type="password"
            required
            className="os-input sm:max-w-sm"
          />
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-w-xl">
        <div>
          <label htmlFor="newPassword" className="block text-[12px] font-bold text-[#003399] mb-1">
            {hasPassword ? "New Password" : "Create Local Password"}
          </label>
          <input
            id="newPassword"
            name="newPassword"
            type="password"
            required
            minLength={6}
            className="os-input"
          />
        </div>
        <div>
          <label
            htmlFor="confirmPassword"
            className="block text-[12px] font-bold text-[#003399] mb-1"
          >
            Confirm Password
          </label>
          <input
            id="confirmPassword"
            name="confirmPassword"
            type="password"
            required
            minLength={6}
            className="os-input"
          />
        </div>
      </div>

      <button type="submit" disabled={isPending} className="os-btn os-btn-primary">
        <KeyRound className="w-3.5 h-3.5" />
        {isPending
          ? "Updating..."
          : hasPassword
            ? "Update Password"
            : "Set Backup Password"}
      </button>
    </form>
  );
}
