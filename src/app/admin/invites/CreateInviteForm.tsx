"use client";

import React, { useActionState } from "react";
import { PlusCircle } from "lucide-react";
import { createInviteAction, type ActionState } from "@/app/actions/auth";

const initialState: ActionState = {};

export function CreateInviteForm() {
  const [state, formAction, isPending] = useActionState(createInviteAction, initialState);

  return (
    <form action={formAction} className="space-y-3">
      {state.error && (
        <div className="border border-[#cc0000] bg-[#fff0f0] text-[#990000] px-3 py-2 text-[12px] font-semibold">
          {state.error}
        </div>
      )}
      {state.success && (
        <div className="border border-[#22a722] bg-[#f2fff2] text-[#137a13] px-3 py-2 text-[12px] font-semibold">
          {state.success}
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div>
          <label htmlFor="label" className="block text-[12px] font-bold text-[#003399] mb-1">
            Label / Who is this for?
          </label>
          <input
            id="label"
            name="label"
            placeholder="e.g. Mom & Dad, College Crew"
            className="os-input"
          />
        </div>
        <div>
          <label htmlFor="maxUses" className="block text-[12px] font-bold text-[#003399] mb-1">
            Max Uses
          </label>
          <select id="maxUses" name="maxUses" defaultValue="1" className="os-select">
            <option value="1">1 person (Single-use)</option>
            <option value="5">Up to 5 people</option>
            <option value="10">Up to 10 people</option>
            <option value="25">Up to 25 people</option>
            <option value="unlimited">Unlimited</option>
          </select>
        </div>
        <div>
          <label
            htmlFor="expiresInDays"
            className="block text-[12px] font-bold text-[#003399] mb-1"
          >
            Expires After
          </label>
          <select id="expiresInDays" name="expiresInDays" defaultValue="14" className="os-select">
            <option value="1">24 Hours</option>
            <option value="7">7 Days</option>
            <option value="14">14 Days</option>
            <option value="30">30 Days</option>
            <option value="never">Never</option>
          </select>
        </div>
      </div>

      <button type="submit" disabled={isPending} className="os-btn os-btn-orange">
        <PlusCircle className="w-3.5 h-3.5" />
        {isPending ? "Generating..." : "Generate Invite Link"}
      </button>
    </form>
  );
}
