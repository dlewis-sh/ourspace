"use client";

import React, { useActionState } from "react";
import Link from "next/link";
import { Megaphone } from "lucide-react";
import { createBulletinAction } from "@/app/actions/bulletins";
import type { ActionState } from "@/app/actions/auth";

const initialState: ActionState = {};

export function NewBulletinForm({ isAdmin }: { isAdmin: boolean }) {
  const [state, formAction, isPending] = useActionState(createBulletinAction, initialState);

  return (
    <form action={formAction} className="space-y-4">
      {state.error && (
        <div className="border border-[#cc0000] bg-[#fff0f0] text-[#990000] px-3 py-2 text-[12px] font-semibold">
          {state.error}
        </div>
      )}

      <div>
        <label htmlFor="title" className="block text-[12px] font-bold text-[#003399] mb-1">
          Subject *
        </label>
        <input
          id="title"
          name="title"
          required
          maxLength={120}
          placeholder="e.g. Sunday Family Dinner at 5pm! or 20 Questions Survey!"
          className="os-input"
        />
      </div>

      <div>
        <label htmlFor="body" className="block text-[12px] font-bold text-[#003399] mb-1">
          Bulletin Message *
        </label>
        <textarea
          id="body"
          name="body"
          required
          rows={7}
          maxLength={5000}
          placeholder="Share an announcement, party invite, or classic 2006 survey... Safe HTML like <b>, <i>, <marquee>, <a> works!"
          className="os-textarea"
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 items-center">
        <div>
          <label htmlFor="duration" className="block text-[12px] font-bold text-[#003399] mb-1">
            Keep Active For
          </label>
          <select id="duration" name="duration" defaultValue="7d" className="os-select">
            <option value="24h">24 Hours (Classic MySpace)</option>
            <option value="7d">7 Days</option>
            <option value="30d">30 Days</option>
            <option value="never">Never Expire</option>
          </select>
        </div>

        {isAdmin && (
          <label className="inline-flex items-center gap-2 text-[12px] font-bold text-[#cc5500] pt-4 cursor-pointer">
            <input type="checkbox" name="pinned" className="accent-[#ff6600]" />
            Pin to top of Bulletin Board (Admin)
          </label>
        )}
      </div>

      <div className="flex items-center justify-between pt-2">
        <Link href="/bulletins" className="os-btn">
          Cancel
        </Link>
        <button type="submit" disabled={isPending} className="os-btn os-btn-orange">
          <Megaphone className="w-3.5 h-3.5" />
          {isPending ? "Posting Bulletin..." : "Post Bulletin"}
        </button>
      </div>
    </form>
  );
}
