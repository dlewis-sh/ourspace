"use client";

import React, { useActionState, useState } from "react";
import { Send } from "lucide-react";
import { MOOD_OPTIONS } from "@/lib/format";
import { updateMoodStatusAction } from "@/app/actions/profile";
import type { ActionState } from "@/app/actions/auth";
import { SaveToast } from "@/components/SaveToast";

const initialState: ActionState = {};

export function MoodStatusForm({
  currentMoodText,
  currentMoodEmoji,
  currentStatus,
}: {
  currentMoodText: string;
  currentMoodEmoji: string;
  currentStatus: string;
}) {
  const [count, setCount] = useState(0);
  const [state, formAction, isPending] = useActionState(updateMoodStatusAction, initialState);
  const [selectedMood, setSelectedMood] = useState(`${currentMoodEmoji}|${currentMoodText}`);

  const [emoji, label] = selectedMood.split("|");

  return (
    <form
      action={formAction}
      onSubmit={() => setCount((c) => c + 1)}
      className="space-y-2.5"
    >
      <SaveToast
        success={state.success}
        error={state.error}
        isPending={isPending}
        triggerKey={count}
      />
      <input type="hidden" name="moodEmoji" value={emoji || "✨"} />
      <input type="hidden" name="moodText" value={label || "nostalgic"} />

      <div className="flex flex-col sm:flex-row gap-2">
        <div className="sm:w-44">
          <label htmlFor="moodSelect" className="block text-[11px] font-bold mb-0.5">
            Current Mood:
          </label>
          <select
            id="moodSelect"
            value={selectedMood}
            onChange={(e) => setSelectedMood(e.target.value)}
            className="os-select !py-1.5"
          >
            {MOOD_OPTIONS.map((m) => (
              <option key={m.label} value={`${m.emoji}|${m.label}`}>
                {m.emoji} {m.label}
              </option>
            ))}
          </select>
        </div>

        <div className="flex-1">
          <label htmlFor="statusText" className="block text-[11px] font-bold mb-0.5">
            What are you up to?
          </label>
          <div className="flex gap-2">
            <input
              id="statusText"
              name="statusText"
              defaultValue={currentStatus}
              maxLength={240}
              placeholder="e.g. listening to 2006 playlists & sipping coffee..."
              className="os-input !py-1.5"
            />
            <button
              type="submit"
              disabled={isPending}
              className="os-btn os-btn-primary whitespace-nowrap"
            >
              <Send className="w-3 h-3" />
              {isPending ? "Posting..." : "Update"}
            </button>
          </div>
        </div>
      </div>
    </form>
  );
}
