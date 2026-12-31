"use client";

import React, { useActionState } from "react";
import { UserPlus } from "lucide-react";
import { registerWithInviteAction, type ActionState } from "@/app/actions/auth";

const initialState: ActionState = {};

export function InviteRegisterForm({ code }: { code: string }) {
  const [state, formAction, isPending] = useActionState(registerWithInviteAction, initialState);

  return (
    <form action={formAction} className="space-y-3.5">
      <input type="hidden" name="code" value={code} />

      {state.error && (
        <div className="border border-[#cc0000] bg-[#fff0f0] text-[#990000] px-3 py-2 text-[12px] font-semibold">
          {state.error}
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div>
          <label className="block text-[12px] font-bold text-[#003399] mb-1" htmlFor="displayName">
            Display Name *
          </label>
          <input
            id="displayName"
            name="displayName"
            required
            placeholder="e.g. Aunt Sarah"
            className="os-input"
          />
        </div>
        <div>
          <label className="block text-[12px] font-bold text-[#003399] mb-1" htmlFor="username">
            Choose a Username *
          </label>
          <input
            id="username"
            name="username"
            required
            placeholder="e.g. aunt_sarah"
            className="os-input"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div>
          <label className="block text-[12px] font-bold text-[#003399] mb-1" htmlFor="email">
            Email Address *
          </label>
          <input
            id="email"
            name="email"
            type="email"
            required
            placeholder="sarah@example.com"
            className="os-input"
          />
        </div>
        <div>
          <label className="block text-[12px] font-bold text-[#003399] mb-1" htmlFor="password">
            Password *
          </label>
          <input
            id="password"
            name="password"
            type="password"
            required
            minLength={6}
            placeholder="At least 6 characters"
            className="os-input"
          />
        </div>
      </div>

      <div>
        <label className="block text-[12px] font-bold text-[#003399] mb-1" htmlFor="location">
          Location (City, State)
        </label>
        <input id="location" name="location" placeholder="e.g. Boston, MA" className="os-input" />
      </div>

      <div className="pt-1">
        <button
          type="submit"
          disabled={isPending}
          className="os-btn os-btn-orange w-full sm:w-auto !px-5 !py-2"
        >
          <UserPlus className="w-4 h-4" />
          {isPending ? "Creating your profile..." : "Join OurSpace!"}
        </button>
      </div>
    </form>
  );
}
