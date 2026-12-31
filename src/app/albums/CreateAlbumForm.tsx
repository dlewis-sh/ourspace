"use client";

import React, { useActionState } from "react";
import { FolderPlus } from "lucide-react";
import { createAlbumAction } from "@/app/actions/albums";
import type { ActionState } from "@/app/actions/auth";

const initialState: ActionState = {};

export function CreateAlbumForm() {
  const [state, formAction, isPending] = useActionState(createAlbumAction, initialState);

  return (
    <form action={formAction} className="space-y-3">
      {state.error && (
        <div className="border border-[#cc0000] bg-[#fff0f0] text-[#990000] px-3 py-2 text-[12px] font-semibold">
          {state.error}
        </div>
      )}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div>
          <label htmlFor="album-title" className="block text-[12px] font-bold text-[#003399] mb-1">
            Album Name *
          </label>
          <input
            id="album-title"
            name="title"
            required
            maxLength={80}
            placeholder="e.g. Summer Vacation 2026, Throwbacks"
            className="os-input"
          />
        </div>
        <div>
          <label htmlFor="album-desc" className="block text-[12px] font-bold text-[#003399] mb-1">
            Description (Optional)
          </label>
          <input
            id="album-desc"
            name="description"
            maxLength={500}
            placeholder="A quick note about these photos..."
            className="os-input"
          />
        </div>
      </div>
      <button type="submit" disabled={isPending} className="os-btn os-btn-orange">
        <FolderPlus className="w-3.5 h-3.5" />
        {isPending ? "Creating Album..." : "Create Photo Album"}
      </button>
    </form>
  );
}
