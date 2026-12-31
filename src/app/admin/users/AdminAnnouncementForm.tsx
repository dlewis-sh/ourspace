"use client";

import React, { useActionState, useState } from "react";
import { Pin } from "lucide-react";
import type { Announcement } from "@/db/schema";
import { saveAnnouncementAction } from "@/app/actions/bulletins";
import type { ActionState } from "@/app/actions/auth";
import { SaveToast } from "@/components/SaveToast";

const initialState: ActionState = {};

export function AdminAnnouncementForm({
  announcement,
}: {
  announcement: Announcement | null;
}) {
  const [count, setCount] = useState(0);
  const [state, formAction, isPending] = useActionState(saveAnnouncementAction, initialState);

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
        actionHref="/home"
        actionLabel="View Home »"
        triggerKey={count}
      />
      {announcement && (
        <input type="hidden" name="announcementId" value={announcement.id} />
      )}

      <div>
        <label htmlFor="ann-title" className="block text-[12px] font-bold text-[#003399] mb-1">
          Banner Title
        </label>
        <input
          id="ann-title"
          name="title"
          required
          defaultValue={announcement?.title || ""}
          placeholder="e.g. Summer Cabin Trip — RSVP by May 1!"
          className="os-input"
        />
      </div>

      <div>
        <label htmlFor="ann-body" className="block text-[12px] font-bold text-[#003399] mb-1">
          Message (safe classic HTML supported)
        </label>
        <textarea
          id="ann-body"
          name="body"
          required
          rows={3}
          defaultValue={announcement?.body || ""}
          placeholder="Write a pinned announcement that displays at the top of everyone's Home page..."
          className="os-textarea"
        />
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2">
        <label className="inline-flex items-center gap-2 text-[12px] font-bold text-[#003399] cursor-pointer">
          <input
            type="checkbox"
            name="active"
            defaultChecked={announcement ? announcement.active : true}
            className="accent-[#003399]"
          />
          Show banner on Home Dashboard
        </label>

        <button type="submit" disabled={isPending} className="os-btn os-btn-orange">
          <Pin className="w-3.5 h-3.5" />
          {isPending ? "Saving..." : "Save Announcement"}
        </button>
      </div>
    </form>
  );
}
