"use client";

import React, { useActionState, useState } from "react";
import Link from "next/link";
import { Check, ImagePlus, MessageSquare, Reply, Sparkles, Trash2 } from "lucide-react";
import { RETRO_STICKERS } from "@/lib/stickers";
import {
  approveProfileCommentAction,
  deleteProfileCommentAction,
  postProfileCommentAction,
} from "@/app/actions/comments";
import type { ActionState } from "@/app/actions/auth";
import { Avatar } from "@/components/Avatar";
import { SaveToast } from "@/components/SaveToast";
import { StickerBadge } from "@/components/StickerBadge";

export interface SerializedComment {
  id: string;
  parentId: string | null;
  bodyHtml: string;
  stickerCode: string;
  imageUrl: string;
  approved: boolean;
  createdAt: number;
  createdLabel: string;
  author: {
    id: string;
    username: string;
    displayName: string;
    avatarUrl: string;
  };
  replies: SerializedComment[];
}

interface WallProps {
  profileUserId: string;
  profileUsername: string;
  profileDisplayName: string;
  viewerId: string;
  viewerIsAdmin: boolean;
  isOwnProfile: boolean;
  requireApproval: boolean;
  totalTopLevelCount: number;
  page: number;
  pageSize: number;
  comments: SerializedComment[];
  pendingComments: SerializedComment[];
}

const initialState: ActionState = {};

function ReplyComposer({
  profileUserId,
  profileUsername,
  parentId,
  onDone,
}: {
  profileUserId: string;
  profileUsername: string;
  parentId: string;
  onDone: () => void;
}) {
  const [postCount, setPostCount] = useState(0);
  const [state, formAction, isPending] = useActionState(postProfileCommentAction, initialState);

  return (
    <form
      action={async (fd) => {
        await formAction(fd);
      }}
      className="mt-2 p-2.5 bg-white border border-[#ffcc99] space-y-2"
    >
      <input type="hidden" name="profileUserId" value={profileUserId} />
      <input type="hidden" name="profileUsername" value={profileUsername} />
      <input type="hidden" name="parentId" value={parentId} />

      {state.error && (
        <div className="text-[11px] text-[#990000] font-semibold">{state.error}</div>
      )}
      {state.success && (
        <div className="text-[11px] text-[#137a13] font-semibold">{state.success}</div>
      )}

      <textarea
        name="body"
        rows={2}
        required
        placeholder="Write a reply... (safe HTML like <b>, <i>, <marquee> works!)"
        className="os-textarea !text-[12px]"
      />
      <div className="flex items-center justify-end gap-2">
        <button type="button" onClick={onDone} className="os-btn !py-1 !px-2 !text-[11px]">
          Cancel
        </button>
        <button
          type="submit"
          disabled={isPending}
          className="os-btn os-btn-primary !py-1 !px-2.5 !text-[11px]"
        >
          {isPending ? "Replying..." : "Post Reply"}
        </button>
      </div>
    </form>
  );
}

export function ProfileCommentWall({
  profileUserId,
  profileUsername,
  profileDisplayName,
  viewerId,
  viewerIsAdmin,
  isOwnProfile,
  requireApproval,
  totalTopLevelCount,
  page,
  pageSize,
  comments,
  pendingComments,
}: WallProps) {
  const [postCount, setPostCount] = useState(0);
  const [state, formAction, isPending] = useActionState(postProfileCommentAction, initialState);
  const [selectedSticker, setSelectedSticker] = useState<string>("");
  const [showStickers, setShowStickers] = useState(false);
  const [activeReplyId, setActiveReplyId] = useState<string | null>(null);
  const [fileLabel, setFileLabel] = useState<string>("");

  const totalPages = Math.max(1, Math.ceil(totalTopLevelCount / pageSize));
  const startNum = totalTopLevelCount === 0 ? 0 : (page - 1) * pageSize + 1;
  const endNum = Math.min(totalTopLevelCount, page * pageSize);

  return (
    <div id="comments" className="space-y-3 pt-2">
      <div className="os-orange-bar flex flex-wrap items-center justify-between gap-2">
        <span>{profileDisplayName}&rsquo;s Friends Comments</span>
        <span className="text-[11px] font-normal text-[#993d00]">
          Displaying {startNum}–{endNum} of {totalTopLevelCount}
        </span>
      </div>

      {/* Pending Moderation Queue (Owner Only) */}
      {isOwnProfile && pendingComments.length > 0 && (
        <div className="os-alert-box p-3 space-y-2.5">
          <div className="text-[12px] font-bold text-[#cc5500]">
            Comments Awaiting Your Approval ({pendingComments.length})
          </div>
          {pendingComments.map((c) => (
            <div
              key={c.id}
              className="border border-[#f0c080] bg-white p-2.5 flex flex-wrap items-start justify-between gap-2 text-[12px]"
            >
              <div className="min-w-0 flex-1">
                <strong>{c.author.displayName}</strong>{" "}
                <span className="text-[11px] text-[#666]">
                  ({c.createdLabel}):
                </span>
                {c.stickerCode && (
                  <div>
                    <StickerBadge code={c.stickerCode} />
                  </div>
                )}
                {c.bodyHtml && (
                  <div
                    className="os-classic-html mt-1"
                    dangerouslySetInnerHTML={{ __html: c.bodyHtml }}
                  />
                )}
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                <form action={approveProfileCommentAction}>
                  <input type="hidden" name="commentId" value={c.id} />
                  <input type="hidden" name="profileUsername" value={profileUsername} />
                  <button type="submit" className="os-btn os-btn-primary !py-1 !px-2 !text-[11px]">
                    <Check className="w-3 h-3" />
                    Approve
                  </button>
                </form>
                <form action={deleteProfileCommentAction}>
                  <input type="hidden" name="commentId" value={c.id} />
                  <input type="hidden" name="profileUsername" value={profileUsername} />
                  <button type="submit" className="os-btn !py-1 !px-2 !text-[11px] text-[#cc0000]">
                    <Trash2 className="w-3 h-3" />
                    Delete
                  </button>
                </form>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Classic Comment Composer */}
      <form
        action={formAction}
        onSubmit={() => setPostCount((c) => c + 1)}
        className="border-2 border-[#ffcc99] bg-[#fffaf2] p-3 space-y-2.5"
      >
        <SaveToast
          success={state.success}
          error={state.error}
          isPending={isPending}
          triggerKey={postCount}
        />
        <input type="hidden" name="profileUserId" value={profileUserId} />
        <input type="hidden" name="profileUsername" value={profileUsername} />
        <input type="hidden" name="stickerCode" value={selectedSticker} />

        <div className="flex items-center justify-between gap-2">
          <label
            htmlFor="wall-comment-body"
            className="text-[12px] font-bold text-[#cc5500] inline-flex items-center gap-1.5"
          >
            <MessageSquare className="w-3.5 h-3.5" />
            Add a Comment to {profileDisplayName}&rsquo;s Wall
          </label>
          {requireApproval && !isOwnProfile && (
            <span className="text-[10.5px] text-[#777]">Approval required</span>
          )}
        </div>

        <textarea
          id="wall-comment-body"
          name="body"
          rows={3}
          placeholder="Say hi! Classic safe HTML works too: <b>bold</b>, <font color='hotpink'>color</font>, <marquee>scroll!</marquee>"
          className="os-textarea"
        />

        {selectedSticker && (
          <div className="flex items-center gap-2">
            <StickerBadge code={selectedSticker} />
            <button
              type="button"
              onClick={() => setSelectedSticker("")}
              className="text-[11px] text-[#cc0000] underline bg-transparent border-0 cursor-pointer"
            >
              Remove sticker
            </button>
          </div>
        )}

        {/* Toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setShowStickers((v) => !v)}
              className="os-btn !py-1 !px-2 !text-[11px]"
            >
              <Sparkles className="w-3 h-3 text-[#ff6600]" />
              {showStickers ? "Hide 2006 Stickers" : "2006 Stickers"}
            </button>

            <label className="os-btn !py-1 !px-2 !text-[11px] cursor-pointer">
              <ImagePlus className="w-3 h-3 text-[#003399]" />
              {fileLabel ? `Photo: ${fileLabel}` : "Attach Photo"}
              <input
                type="file"
                name="image"
                accept="image/jpeg,image/png,image/webp,image/gif"
                className="hidden"
                onChange={(e) => setFileLabel(e.target.files?.[0]?.name || "")}
              />
            </label>
          </div>

          <button
            type="submit"
            disabled={isPending}
            className="os-btn os-btn-orange !py-1.5 !px-4"
          >
            {isPending ? "Posting..." : "Post Comment"}
          </button>
        </div>

        {/* Built-in Retro Sticker Picker */}
        {showStickers && (
          <div className="border border-[#f0c080] bg-white p-2.5 flex flex-wrap gap-2">
            {RETRO_STICKERS.map((s) => (
              <button
                key={s.code}
                type="button"
                onClick={() => {
                  setSelectedSticker(s.code);
                  setShowStickers(false);
                }}
                className={`p-1 rounded-[2px] border cursor-pointer bg-transparent ${
                  selectedSticker === s.code
                    ? "border-[#003399] ring-2 ring-[#6699cc]"
                    : "border-transparent hover:border-[#b1d0f0]"
                }`}
              >
                <StickerBadge code={s.code} />
              </button>
            ))}
          </div>
        )}
      </form>

      {/* Classic Two-Column Comment Table */}
      {comments.length === 0 ? (
        <div className="border border-[#ffcc99] bg-[#fffaf2] p-4 text-center text-[12px] text-[#666]">
          No wall comments yet. Be the first friend to leave some love!
        </div>
      ) : (
        <div className="space-y-2.5">
          {comments.map((comment) => {
            const canDelete =
              viewerIsAdmin || isOwnProfile || comment.author.id === viewerId;
            return (
              <div
                key={comment.id}
                className="grid grid-cols-1 sm:grid-cols-12 border border-[#ff9933] bg-[#fff6ea]"
              >
                {/* Left Author Cell */}
                <div className="sm:col-span-3 bg-[#ffdead] p-2.5 flex sm:flex-col items-center gap-2 sm:text-center border-b sm:border-b-0 sm:border-r border-[#ff9933]">
                  <Link
                    href={`/u/${comment.author.username}`}
                    className="font-bold text-[12px] text-[#003399] hover:text-[#cc0000] truncate max-w-full"
                  >
                    {comment.author.displayName}
                  </Link>
                  <Link href={`/u/${comment.author.username}`} className="shrink-0">
                    <Avatar
                      src={comment.author.avatarUrl}
                      name={comment.author.displayName}
                      size={76}
                    />
                  </Link>
                </div>

                {/* Right Comment Body + Threaded Replies */}
                <div className="sm:col-span-9 p-3 flex flex-col justify-between gap-2 bg-[#fff9f0]">
                  <div className="space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#f3d6b3] pb-1">
                      <span className="text-[11px] font-bold text-[#666]">
                        {comment.createdLabel}
                      </span>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            setActiveReplyId((curr) =>
                              curr === comment.id ? null : comment.id
                            )
                          }
                          className="text-[11px] font-bold text-[#003399] hover:underline bg-transparent border-0 p-0 cursor-pointer inline-flex items-center gap-1"
                        >
                          <Reply className="w-3 h-3" />
                          Reply
                        </button>
                        {canDelete && (
                          <form action={deleteProfileCommentAction}>
                            <input type="hidden" name="commentId" value={comment.id} />
                            <input
                              type="hidden"
                              name="profileUsername"
                              value={profileUsername}
                            />
                            <button
                              type="submit"
                              className="text-[11px] text-[#cc0000] hover:underline bg-transparent border-0 p-0 cursor-pointer inline-flex items-center gap-0.5"
                            >
                              <Trash2 className="w-3 h-3" />
                              Delete
                            </button>
                          </form>
                        )}
                      </div>
                    </div>

                    {comment.stickerCode && (
                      <div>
                        <StickerBadge code={comment.stickerCode} />
                      </div>
                    )}

                    {comment.bodyHtml && (
                      <div
                        className="os-classic-html text-[12.5px] text-[#1a1a1a]"
                        dangerouslySetInnerHTML={{ __html: comment.bodyHtml }}
                      />
                    )}

                    {comment.imageUrl && (
                      <div className="pt-1">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={comment.imageUrl}
                          alt="Comment attachment"
                          className="max-h-72 max-w-full border border-[#cc9966] bg-white"
                          loading="lazy"
                        />
                      </div>
                    )}
                  </div>

                  {/* Inline Reply Form */}
                  {activeReplyId === comment.id && (
                    <ReplyComposer
                      profileUserId={profileUserId}
                      profileUsername={profileUsername}
                      parentId={comment.id}
                      onDone={() => setActiveReplyId(null)}
                    />
                  )}

                  {/* Threaded Replies */}
                  {comment.replies.length > 0 && (
                    <div className="mt-2 pl-3 border-l-2 border-[#6699cc] space-y-2">
                      {comment.replies.map((reply) => {
                        const canDeleteReply =
                          viewerIsAdmin || isOwnProfile || reply.author.id === viewerId;
                        return (
                          <div
                            key={reply.id}
                            className="bg-white border border-[#d5e8fb] p-2 flex gap-2.5 items-start"
                          >
                            <Link href={`/u/${reply.author.username}`} className="shrink-0">
                              <Avatar
                                src={reply.author.avatarUrl}
                                name={reply.author.displayName}
                                size={36}
                              />
                            </Link>
                            <div className="min-w-0 flex-1 text-[12px]">
                              <div className="flex flex-wrap items-center justify-between gap-1">
                                <Link
                                  href={`/u/${reply.author.username}`}
                                  className="font-bold text-[12px]"
                                >
                                  {reply.author.displayName}
                                </Link>
                                <div className="flex items-center gap-2">
                                  <span className="text-[10.5px] text-[#777]">
                                    {reply.createdLabel}
                                  </span>
                                  {canDeleteReply && (
                                    <form action={deleteProfileCommentAction}>
                                      <input type="hidden" name="commentId" value={reply.id} />
                                      <input
                                        type="hidden"
                                        name="profileUsername"
                                        value={profileUsername}
                                      />
                                      <button
                                        type="submit"
                                        className="text-[10.5px] text-[#cc0000] hover:underline bg-transparent border-0 p-0 cursor-pointer"
                                      >
                                        Delete
                                      </button>
                                    </form>
                                  )}
                                </div>
                              </div>
                              {reply.bodyHtml && (
                                <div
                                  className="os-classic-html mt-0.5 text-[#222]"
                                  dangerouslySetInnerHTML={{ __html: reply.bodyHtml }}
                                />
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Classic Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between pt-1 text-[12px]">
          <div>
            {page > 1 ? (
              <Link
                href={`/u/${profileUsername}?page=${page - 1}#comments`}
                className="os-btn !py-1 !px-2.5"
              >
                &laquo; Newer Comments
              </Link>
            ) : (
              <span />
            )}
          </div>
          <span className="text-[#555] font-semibold">
            Page {page} of {totalPages}
          </span>
          <div>
            {page < totalPages ? (
              <Link
                href={`/u/${profileUsername}?page=${page + 1}#comments`}
                className="os-btn !py-1 !px-2.5"
              >
                Older Comments &raquo;
              </Link>
            ) : (
              <span />
            )}
          </div>
        </div>
      )}
    </div>
  );
}
