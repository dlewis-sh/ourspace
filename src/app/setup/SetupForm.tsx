"use client";

import React, { useActionState } from "react";
import { Sparkles } from "lucide-react";
import { setupFounderAction, type ActionState } from "@/app/actions/auth";

const initialState: ActionState = {};

export function SetupForm() {
  const [state, formAction, isPending] = useActionState(setupFounderAction, initialState);

  return (
    <form action={formAction} className="space-y-4">
      {state.error && (
        <div className="border border-[#cc0000] bg-[#fff0f0] text-[#990000] px-3 py-2 text-[12px] font-semibold">
          {state.error}
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div>
          <label className="block text-[12px] font-bold text-[#003399] mb-1" htmlFor="displayName">
            Your Display Name *
          </label>
          <input
            id="displayName"
            name="displayName"
            required
            placeholder="e.g. Dave (or Tom!)"
            className="os-input"
          />
        </div>
        <div>
          <label className="block text-[12px] font-bold text-[#003399] mb-1" htmlFor="username">
            Username *
          </label>
          <input
            id="username"
            name="username"
            required
            placeholder="e.g. dave"
            className="os-input"
          />
          <p className="text-[11px] text-[#555] mt-0.5">Profile URL: /u/username</p>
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
            placeholder="you@example.com"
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

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div>
          <label className="block text-[12px] font-bold text-[#003399] mb-1" htmlFor="location">
            Location
          </label>
          <input
            id="location"
            name="location"
            placeholder="e.g. Austin, TX"
            className="os-input"
          />
        </div>
        <div>
          <label className="block text-[12px] font-bold text-[#003399] mb-1" htmlFor="headline">
            Profile Tagline / Quote
          </label>
          <input
            id="headline"
            name="headline"
            defaultValue="Welcome to OurSpace!"
            className="os-input"
          />
        </div>
      </div>

      <label className="flex items-start gap-2.5 p-3 border border-[#b1d0f0] bg-[#f4f9ff] cursor-pointer">
        <input
          type="checkbox"
          name="seedDemo"
          defaultChecked
          className="mt-0.5 accent-[#003399]"
        />
        <span className="text-[12px] leading-snug">
          <strong className="text-[#003399] block">
            Seed 5 nostalgic demo friends &amp; family members
          </strong>
          <span className="text-[#444]">
            Adds Cousin Jenna, Uncle Mike, xX_Kyle_Xx, Grandma Rose &amp; Becca ✨ into your Top 8
            and Home feed so the network feels alive right away.
          </span>
        </span>
      </label>

      <div className="pt-1">
        <button
          type="submit"
          disabled={isPending}
          className="os-btn os-btn-orange w-full sm:w-auto !px-5 !py-2 !text-[13px]"
        >
          <Sparkles className="w-4 h-4" />
          {isPending ? "Launching OurSpace..." : "Claim Founder Account & Launch OurSpace"}
        </button>
      </div>
    </form>
  );
}
