"use client";

import React, { useActionState, useState } from "react";
import Link from "next/link";
import { Save, Upload } from "lucide-react";
import type { User } from "@/db/schema";
import { MOOD_OPTIONS } from "@/lib/format";
import { updateProfileAction } from "@/app/actions/profile";
import type { ActionState } from "@/app/actions/auth";
import { Avatar } from "@/components/Avatar";
import { SaveToast } from "@/components/SaveToast";

const initialState: ActionState = {};

export function ProfileEditorForm({ user }: { user: User }) {
  const [saveCount, setSaveCount] = useState(0);
  const [state, formAction, isPending] = useActionState(updateProfileAction, initialState);
  const [previewUrl, setPreviewUrl] = useState<string>(user.avatarUrl);
  const [selectedMood, setSelectedMood] = useState(`${user.moodEmoji}|${user.moodText}`);
  const [moodEmoji, moodText] = selectedMood.split("|");

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = URL.createObjectURL(file);
    setPreviewUrl(url);
  }

  return (
    <form
      action={formAction}
      onSubmit={() => setSaveCount((c) => c + 1)}
      className="space-y-5"
    >
      <SaveToast
        success={state.success}
        error={state.error}
        isPending={isPending}
        actionHref={`/u/${user.username}`}
        actionLabel="View Profile »"
        triggerKey={saveCount}
      />
      <input type="hidden" name="moodEmoji" value={moodEmoji || "✨"} />
      <input type="hidden" name="moodText" value={moodText || "nostalgic"} />

      {/* Profile Photo & Basic Info */}
      <div className="os-box">
        <div className="os-box-header">Profile Photo &amp; Basic Info</div>
        <div className="p-4 space-y-4">
          <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center pb-3 border-b border-[#d5e8fb]">
            <Avatar src={previewUrl} name={user.displayName} size={112} />
            <div className="space-y-1.5">
              <label
                htmlFor="avatar"
                className="block text-[12px] font-bold text-[#003399]"
              >
                Upload New Profile Photo
              </label>
              <label className="os-btn cursor-pointer">
                <Upload className="w-3.5 h-3.5" />
                Choose Image (JPG, PNG, WebP, GIF)
                <input
                  id="avatar"
                  name="avatar"
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/gif"
                  onChange={handleFileChange}
                  className="hidden"
                />
              </label>
              <p className="text-[11px] text-[#666] m-0">
                Max 5 MB. Stored privately on your OurSpace server (only signed-in members can see
                it).
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="displayName"
                className="block text-[12px] font-bold text-[#003399] mb-1"
              >
                Display Name *
              </label>
              <input
                id="displayName"
                name="displayName"
                required
                defaultValue={user.displayName}
                className="os-input"
              />
            </div>
            <div>
              <label
                htmlFor="headline"
                className="block text-[12px] font-bold text-[#003399] mb-1"
              >
                Headline / Quote
              </label>
              <input
                id="headline"
                name="headline"
                defaultValue={user.headline}
                placeholder='e.g. "living for the weekend"'
                className="os-input"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
            <div>
              <label htmlFor="location" className="block text-[12px] font-bold text-[#003399] mb-1">
                Location
              </label>
              <input
                id="location"
                name="location"
                defaultValue={user.location}
                placeholder="City, State"
                className="os-input"
              />
            </div>
            <div>
              <label htmlFor="gender" className="block text-[12px] font-bold text-[#003399] mb-1">
                Gender
              </label>
              <input
                id="gender"
                name="gender"
                defaultValue={user.gender}
                placeholder="Optional"
                className="os-input"
              />
            </div>
            <div>
              <label htmlFor="age" className="block text-[12px] font-bold text-[#003399] mb-1">
                Age
              </label>
              <input
                id="age"
                name="age"
                defaultValue={user.age}
                placeholder="Optional"
                className="os-input"
              />
            </div>
            <div>
              <label htmlFor="mood" className="block text-[12px] font-bold text-[#003399] mb-1">
                Mood
              </label>
              <select
                id="mood"
                value={selectedMood}
                onChange={(e) => setSelectedMood(e.target.value)}
                className="os-select"
              >
                {MOOD_OPTIONS.map((m) => (
                  <option key={m.label} value={`${m.emoji}|${m.label}`}>
                    {m.emoji} {m.label}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* Blurbs */}
      <div className="os-box">
        <div className="os-orange-bar">Blurbs (About Me &amp; Who I&rsquo;d Like to Meet)</div>
        <div className="p-4 space-y-3">
          <div>
            <label htmlFor="aboutMe" className="block text-[12px] font-bold text-[#cc5500] mb-1">
              About Me
            </label>
            <textarea
              id="aboutMe"
              name="aboutMe"
              rows={5}
              defaultValue={user.aboutMe}
              placeholder="Tell friends and family what's new in your life..."
              className="os-textarea"
            />
            <p className="text-[11px] text-[#666] mt-1 mb-0">
              Safe classic 2006 HTML works here too: <code>&lt;b&gt;</code>, <code>&lt;i&gt;</code>,{" "}
              <code>&lt;center&gt;</code>, <code>&lt;font color=&quot;purple&quot;&gt;</code>,{" "}
              <code>&lt;marquee&gt;</code>, <code>&lt;blink&gt;</code>,{" "}
              <code>&lt;img src=&quot;https://...&quot; /&gt;</code> — and even classic{" "}
              <code>&lt;style&gt;...&lt;/style&gt;</code> blocks! (Or use the visual{" "}
              <Link href="/settings/theme" className="font-bold">
                Theme Studio
              </Link>
              .)
            </p>
          </div>
          <div>
            <label
              htmlFor="whoIdLikeToMeet"
              className="block text-[12px] font-bold text-[#cc5500] mb-1"
            >
              Who I&rsquo;d Like to Meet
            </label>
            <textarea
              id="whoIdLikeToMeet"
              name="whoIdLikeToMeet"
              rows={3}
              defaultValue={user.whoIdLikeToMeet}
              placeholder="Who do you want to catch up with?"
              className="os-textarea"
            />
          </div>
        </div>
      </div>

      {/* Interests */}
      <div className="os-box">
        <div className="os-box-header">Interests (Classic Two-Tone Profile Table)</div>
        <div className="p-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
          {[
            { id: "interestsGeneral", label: "General", value: user.interestsGeneral },
            { id: "interestsMusic", label: "Music", value: user.interestsMusic },
            { id: "interestsMovies", label: "Movies", value: user.interestsMovies },
            { id: "interestsTelevision", label: "Television", value: user.interestsTelevision },
            { id: "interestsBooks", label: "Books", value: user.interestsBooks },
            { id: "interestsHeroes", label: "Heroes", value: user.interestsHeroes },
          ].map((field) => (
            <div key={field.id}>
              <label htmlFor={field.id} className="block text-[12px] font-bold text-[#003399] mb-1">
                {field.label}
              </label>
              <textarea
                id={field.id}
                name={field.id}
                rows={2}
                defaultValue={field.value}
                className="os-textarea"
              />
            </div>
          ))}
        </div>
      </div>

      {/* Details */}
      <div className="os-box">
        <div className="os-box-header">Details</div>
        <div className="p-4 grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label
              htmlFor="detailsStatus"
              className="block text-[12px] font-bold text-[#003399] mb-1"
            >
              Relationship Status
            </label>
            <select
              id="detailsStatus"
              name="detailsStatus"
              defaultValue={user.detailsStatus}
              className="os-select"
            >
              <option value="">Not specified</option>
              <option value="Single">Single</option>
              <option value="In a Relationship">In a Relationship</option>
              <option value="Engaged">Engaged</option>
              <option value="Married">Married</option>
              <option value="It's Complicated">It&rsquo;s Complicated</option>
            </select>
          </div>
          <div>
            <label
              htmlFor="detailsHereFor"
              className="block text-[12px] font-bold text-[#003399] mb-1"
            >
              Here For
            </label>
            <input
              id="detailsHereFor"
              name="detailsHereFor"
              defaultValue={user.detailsHereFor}
              className="os-input"
            />
          </div>
          <div>
            <label
              htmlFor="detailsHometown"
              className="block text-[12px] font-bold text-[#003399] mb-1"
            >
              Hometown
            </label>
            <input
              id="detailsHometown"
              name="detailsHometown"
              defaultValue={user.detailsHometown}
              className="os-input"
            />
          </div>
          <div>
            <label
              htmlFor="detailsZodiac"
              className="block text-[12px] font-bold text-[#003399] mb-1"
            >
              Zodiac Sign
            </label>
            <input
              id="detailsZodiac"
              name="detailsZodiac"
              defaultValue={user.detailsZodiac}
              placeholder="e.g. Leo"
              className="os-input"
            />
          </div>
          <div className="sm:col-span-2">
            <label
              htmlFor="detailsOccupation"
              className="block text-[12px] font-bold text-[#003399] mb-1"
            >
              Occupation
            </label>
            <input
              id="detailsOccupation"
              name="detailsOccupation"
              defaultValue={user.detailsOccupation}
              className="os-input"
            />
          </div>
          <div className="sm:col-span-3 pt-2 border-t border-[#d5e8fb]">
            <label className="inline-flex items-start gap-2 cursor-pointer text-[12px]">
              <input
                type="checkbox"
                name="requireCommentApproval"
                defaultChecked={user.requireCommentApproval}
                className="mt-0.5 accent-[#003399]"
              />
              <span>
                <strong className="text-[#003399]">Approve wall comments before displaying</strong>
                <span className="block text-[11px] text-[#666]">
                  Classic MySpace privacy option: new wall comments wait in your approval queue
                  until you click Approve.
                </span>
              </span>
            </label>
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link href={`/u/${user.username}`} className="os-btn">
          Cancel &amp; View Profile
        </Link>
        <button
          type="submit"
          disabled={isPending}
          className="os-btn os-btn-orange w-full sm:w-auto !px-6 !py-2.5 !text-[13px]"
        >
          <Save className="w-4 h-4" />
          {isPending ? "Saving Profile..." : "Save Profile Changes"}
        </button>
      </div>
    </form>
  );
}
