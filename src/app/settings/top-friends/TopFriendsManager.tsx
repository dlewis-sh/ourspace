"use client";

import React, { useState, useTransition } from "react";
import Link from "next/link";
import { ArrowDown, ArrowUp, GripVertical, Plus, Save, Trash2 } from "lucide-react";
import type { PublicMemberSummary } from "@/lib/friends";
import { saveTopFriendsAction } from "@/app/actions/friends";
import { Avatar } from "@/components/Avatar";
import { SaveToast } from "@/components/SaveToast";

interface Props {
  username: string;
  initialLimit: number;
  initialTopIds: string[];
  allFriends: PublicMemberSummary[];
}

export function TopFriendsManager({
  username,
  initialLimit,
  initialTopIds,
  allFriends,
}: Props) {
  const [limit, setLimit] = useState<number>(
    [4, 8, 12, 16].includes(initialLimit) ? initialLimit : 8
  );
  const [topIds, setTopIds] = useState<string[]>(initialTopIds.slice(0, limit));
  const [dragIndex, setDragIndex] = useState<number | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [saveCount, setSaveCount] = useState(0);
  const [isPending, startTransition] = useTransition();

  const friendMap = new Map(allFriends.map((f) => [f.id, f]));
  const topFriendsList = topIds
    .map((id) => friendMap.get(id))
    .filter((f): f is PublicMemberSummary => Boolean(f));
  const availableFriends = allFriends.filter((f) => !topIds.includes(f.id));

  function handleLimitChange(newLimit: number) {
    setLimit(newLimit);
    setTopIds((prev) => prev.slice(0, newLimit));
    setStatusMessage(null);
  }

  function moveItem(from: number, to: number) {
    if (to < 0 || to >= topIds.length || from === to) return;
    setTopIds((prev) => {
      const next = [...prev];
      const [moved] = next.splice(from, 1);
      next.splice(to, 0, moved);
      return next;
    });
    setStatusMessage(null);
  }

  function addToTop(id: string) {
    if (topIds.length >= limit || topIds.includes(id)) return;
    setTopIds((prev) => [...prev, id]);
    setStatusMessage(null);
  }

  function removeFromTop(id: string) {
    setTopIds((prev) => prev.filter((item) => item !== id));
    setStatusMessage(null);
  }

  function handleSave() {
    startTransition(async () => {
      const res = await saveTopFriendsAction({ friendIds: topIds, limit });
      setStatusMessage(res.message);
      setSaveCount((c) => c + 1);
    });
  }

  return (
    <div className="space-y-4">
      <SaveToast
        success={statusMessage}
        actionHref={`/u/${username}`}
        actionLabel="View Profile »"
        triggerKey={saveCount}
      />
      {/* Top 4 / 8 / 12 / 16 Selector & Save */}
      <div className="os-box p-3.5 bg-[#f7fbff] flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2 text-[12px]">
          <span className="font-bold text-[#003399]">Display Size:</span>
          {[4, 8, 12, 16].map((n) => (
            <button
              key={n}
              type="button"
              onClick={() => handleLimitChange(n)}
              className={`os-btn !py-1 !px-2.5 ${limit === n ? "os-btn-primary" : ""}`}
            >
              Top {n}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <Link href={`/u/${username}`} className="os-btn">
            View Profile
          </Link>
          <button
            type="button"
            disabled={isPending}
            onClick={handleSave}
            className="os-btn os-btn-orange"
          >
            <Save className="w-3.5 h-3.5" />
            {isPending ? "Saving..." : `Save Top ${limit}`}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-start">
        {/* Current Top Friends (Drag & Drop + Touch Buttons) */}
        <div className="md:col-span-7 os-box">
          <div className="os-orange-bar flex items-center justify-between">
            <span>
              Your Top {limit} ({topFriendsList.length} / {limit})
            </span>
            <span className="text-[11px] font-normal text-[#993d00]">
              Drag to reorder or tap arrows
            </span>
          </div>

          <div className="p-3 space-y-2">
            {topFriendsList.length === 0 ? (
              <p className="text-[12px] text-[#666] m-0 p-2">
                Your Top {limit} is empty! Add friends from the list on the right.
              </p>
            ) : (
              topFriendsList.map((friend, index) => (
                <div
                  key={friend.id}
                  draggable
                  onDragStart={() => setDragIndex(index)}
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={() => {
                    if (dragIndex !== null) moveItem(dragIndex, index);
                    setDragIndex(null);
                  }}
                  onDragEnd={() => setDragIndex(null)}
                  className={`flex items-center justify-between gap-2.5 p-2 border bg-white cursor-grab active:cursor-grabbing ${
                    dragIndex === index
                      ? "border-[#ff6600] bg-[#fff8e7]"
                      : "border-[#b1d0f0] hover:border-[#003399]"
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <GripVertical className="w-4 h-4 text-[#6699cc] shrink-0" />
                    <span className="w-6 text-center font-bold text-[12px] text-[#cc5500] shrink-0">
                      #{index + 1}
                    </span>
                    <Avatar src={friend.avatarUrl} name={friend.displayName} size={44} />
                    <div className="min-w-0">
                      <div className="font-bold text-[12.5px] text-[#003399] truncate">
                        {friend.displayName}
                      </div>
                      <div className="text-[11px] text-[#666] truncate">@{friend.username}</div>
                    </div>
                  </div>

                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => moveItem(index, index - 1)}
                      disabled={index === 0}
                      title="Move up"
                      className="os-btn !p-1 disabled:opacity-35"
                    >
                      <ArrowUp className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => moveItem(index, index + 1)}
                      disabled={index === topFriendsList.length - 1}
                      title="Move down"
                      className="os-btn !p-1 disabled:opacity-35"
                    >
                      <ArrowDown className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => removeFromTop(friend.id)}
                      title="Remove from Top Friends"
                      className="os-btn !p-1 text-[#cc0000]"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Available Friends to Add */}
        <div className="md:col-span-5 os-box">
          <div className="os-box-header">Other Friends ({availableFriends.length})</div>
          <div className="p-3 space-y-2">
            {availableFriends.length === 0 ? (
              <p className="text-[12px] text-[#666] m-0">
                {allFriends.length === 0
                  ? "No accepted friends yet. Visit Browse to add friends!"
                  : "All of your friends are already in your Top list!"}
              </p>
            ) : (
              availableFriends.map((friend) => (
                <div
                  key={friend.id}
                  className="flex items-center justify-between gap-2 p-2 border border-[#d5e8fb] bg-[#fcfdff]"
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <Avatar src={friend.avatarUrl} name={friend.displayName} size={38} />
                    <div className="min-w-0">
                      <div className="font-bold text-[12px] truncate">{friend.displayName}</div>
                      <div className="text-[10.5px] text-[#666] truncate">@{friend.username}</div>
                    </div>
                  </div>
                  <button
                    type="button"
                    disabled={topIds.length >= limit}
                    onClick={() => addToTop(friend.id)}
                    className="os-btn !py-1 !px-2 !text-[11px] disabled:opacity-40"
                  >
                    <Plus className="w-3 h-3" />
                    Add
                  </button>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Bottom Save Bar for Easy Mobile Saving */}
      <div className="flex justify-end">
        <button
          type="button"
          disabled={isPending}
          onClick={handleSave}
          className="os-btn os-btn-orange w-full sm:w-auto !px-6 !py-2.5 !text-[13px]"
        >
          <Save className="w-4 h-4" />
          {isPending ? "Saving..." : `Save Top ${limit}`}
        </button>
      </div>
    </div>
  );
}
