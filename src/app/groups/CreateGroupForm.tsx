"use client";

import React, { useActionState } from "react";
import { PlusCircle } from "lucide-react";
import { createGroupAction } from "@/app/actions/groups";
import type { ActionState } from "@/app/actions/auth";

const initialState: ActionState = {};

const GROUP_EMOJIS = ["🏡", "🍲", "🏕️", "🎸", "📚", "🎮", "🎉", "🏈", "🐾", "✈️"];

export function CreateGroupForm() {
  const [state, formAction, isPending] = useActionState(createGroupAction, initialState);

  return (
    <form action={formAction} className="space-y-3">
      {state.error && (
        <div className="border border-[#cc0000] bg-[#fff0f0] text-[#990000] px-3 py-2 text-[12px] font-semibold">
          {state.error}
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
        <div className="sm:col-span-2">
          <label htmlFor="grp-emoji" className="block text-[12px] font-bold text-[#003399] mb-1">
            Icon
          </label>
          <select id="grp-emoji" name="iconEmoji" defaultValue="🏡" className="os-select">
            {GROUP_EMOJIS.map((em) => (
              <option key={em} value={em}>
                {em}
              </option>
            ))}
          </select>
        </div>
        <div className="sm:col-span-6">
          <label htmlFor="grp-name" className="block text-[12px] font-bold text-[#003399] mb-1">
            Group Name *
          </label>
          <input
            id="grp-name"
            name="name"
            required
            maxLength={80}
            placeholder="e.g. Family Recipes, 2026 Cabin Trip, Cousins Chat"
            className="os-input"
          />
        </div>
        <div className="sm:col-span-4">
          <label htmlFor="grp-cat" className="block text-[12px] font-bold text-[#003399] mb-1">
            Category
          </label>
          <select id="grp-cat" name="category" defaultValue="Family & Friends" className="os-select">
            <option value="Family & Friends">Family &amp; Friends</option>
            <option value="Events & Trips">Events &amp; Trips</option>
            <option value="Food & Recipes">Food &amp; Recipes</option>
            <option value="Music & Movies">Music &amp; Movies</option>
            <option value="Hobbies & Games">Hobbies &amp; Games</option>
          </select>
        </div>
      </div>

      <div>
        <label htmlFor="grp-desc" className="block text-[12px] font-bold text-[#003399] mb-1">
          Description
        </label>
        <input
          id="grp-desc"
          name="description"
          maxLength={500}
          placeholder="What is this group all about?"
          className="os-input"
        />
      </div>

      <button type="submit" disabled={isPending} className="os-btn os-btn-orange">
        <PlusCircle className="w-3.5 h-3.5" />
        {isPending ? "Creating Group..." : "Create Group"}
      </button>
    </form>
  );
}
