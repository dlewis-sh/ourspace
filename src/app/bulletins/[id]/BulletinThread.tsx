"use client";

import React, { useActionState, useState } from "react";
import Link from "next/link";
import { MessageSquare, Reply, Trash2 } from "lucide-react";
import {
  deleteBulletinCommentAction,
  postBulletinCommentAction,
} from "@/app/actions/bulletins";
import type { ActionState } from "@/app/actions/auth";
import { Avatar } from "@/components/Avatar";

export interface SerializedBulletinComment {
  id: string;
  bodyHtml: string;
  createdAt: number;
  createdLabel: string;
  author: {
    id: string;
    username: string;
    displayName: string;
    avatarUrl: string;
  };
  replies: SerializedBulletinComment[];
}

const initialState: ActionState = {};

function SubReplyForm({
  bulletinId,
  parentId,
  onDone,
}: {
  bulletinId: string;
  parentId: string;
  onDone: () => void;
}) {
  const [state, formAction, isPending] = useActionState(postBulletinCommentAction, initialState);

  return (
    <form action={formAction} className="mt-2 p-2.5 bg-white border border-[#b1d0f0] space-y-2">
      <input type="hidden" name="bulletinId" value={bulletinId} />
      <input type="hidden" name="parentId" value={parentId} />
      {state.error && <div className="text-[11px] text-[#990000] font-semibold">{state.error}</div>}
      {state.success && (
        <div className="text-[11px] text-[#137a13] font-semibold">{state.success}</div>
      )}
      <textarea
        name="body"
        rows={2}
        required
        placeholder="Write a reply..."
        className="os-textarea !text-[12px]"
      />
      <div className="flex justify-end gap-2">
        <button type="button" onClick={onDone} className="os-btn !py-1 !px-2 !text-[11px]">
          Cancel
        </button>
        <button
          type="submit"
          disabled={isPending}
          className="os-btn os-btn-primary !py-1 !px-2.5 !text-[11px]"
        >
          {isPending ? "Posting..." : "Post Reply"}
        </button>
      </div>
    </form>
  );
}

export function BulletinThread({
  bulletinId,
  viewerId,
  viewerIsAdmin,
  comments,
}: {
  bulletinId: string;
  viewerId: string;
  viewerIsAdmin: boolean;
  comments: SerializedBulletinComment[];
}) {
  const [state, formAction, isPending] = useActionState(postBulletinCommentAction, initialState);
  const [activeReplyId, setActiveReplyId] = useState<string | null>(null);

  return (
    <div id="replies" className="space-y-3">
      <div className="os-orange-bar flex items-center gap-1.5">
        <MessageSquare className="w-3.5 h-3.5" />
        Bulletin Comments ({comments.length})
      </div>

      <form action={formAction} className="os-box p-3.5 bg-[#fcfdff] space-y-2.5">
        <input type="hidden" name="bulletinId" value={bulletinId} />
        {state.error && (
          <div className="border border-[#cc0000] bg-[#fff0f0] text-[#990000] px-2.5 py-1.5 text-[11.5px] font-semibold">
            {state.error}
          </div>
        )}
        {state.success && (
          <div className="border border-[#22a722] bg-[#f2fff2] text-[#137a13] px-2.5 py-1.5 text-[11.5px] font-semibold">
            {state.success}
          </div>
        )}
        <textarea
          name="body"
          rows={3}
          required
          placeholder="Reply to this bulletin (safe classic HTML works too!)"
          className="os-textarea"
        />
        <div className="flex justify-end">
          <button type="submit" disabled={isPending} className="os-btn os-btn-orange">
            {isPending ? "Posting..." : "Post Comment"}
          </button>
        </div>
      </form>

      {comments.length === 0 ? (
        <div className="border border-[#d5e8fb] bg-[#f9fbfe] p-4 text-center text-[12px] text-[#666]">
          No replies yet — be the first to chime in!
        </div>
      ) : (
        <div className="space-y-2.5">
          {comments.map((c) => {
            const canDelete = viewerIsAdmin || c.author.id === viewerId;
            return (
              <div key={c.id} className="border border-[#b1d0f0] bg-white p-3 space-y-2">
                <div className="flex items-start gap-3">
                  <Link href={`/u/${c.author.username}`} className="shrink-0">
                    <Avatar src={c.author.avatarUrl} name={c.author.displayName} size={46} />
                  </Link>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <Link href={`/u/${c.author.username}`} className="font-bold text-[12.5px]">
                        {c.author.displayName}
                      </Link>
                      <div className="flex items-center gap-2 text-[11px]">
                        <span className="text-[#666]">{c.createdLabel}</span>
                        <button
                          type="button"
                          onClick={() =>
                            setActiveReplyId((curr) => (curr === c.id ? null : c.id))
                          }
                          className="text-[#003399] font-bold hover:underline bg-transparent border-0 p-0 cursor-pointer inline-flex items-center gap-0.5"
                        >
                          <Reply className="w-3 h-3" />
                          Reply
                        </button>
                        {canDelete && (
                          <form action={deleteBulletinCommentAction}>
                            <input type="hidden" name="commentId" value={c.id} />
                            <input type="hidden" name="bulletinId" value={bulletinId} />
                            <button
                              type="submit"
                              className="text-[#cc0000] hover:underline bg-transparent border-0 p-0 cursor-pointer inline-flex items-center gap-0.5"
                            >
                              <Trash2 className="w-3 h-3" />
                              Delete
                            </button>
                          </form>
                        )}
                      </div>
                    </div>

                    <div
                      className="os-classic-html mt-1 text-[12.5px] text-[#1a1a1a]"
                      dangerouslySetInnerHTML={{ __html: c.bodyHtml }}
                    />

                    {activeReplyId === c.id && (
                      <SubReplyForm
                        bulletinId={bulletinId}
                        parentId={c.id}
                        onDone={() => setActiveReplyId(null)}
                      />
                    )}

                    {c.replies.length > 0 && (
                      <div className="mt-2.5 pl-3 border-l-2 border-[#ff9933] space-y-2">
                        {c.replies.map((r) => (
                          <div
                            key={r.id}
                            className="bg-[#fffaf2] border border-[#f3d6b3] p-2 flex gap-2 items-start"
                          >
                            <Link href={`/u/${r.author.username}`} className="shrink-0">
                              <Avatar
                                src={r.author.avatarUrl}
                                name={r.author.displayName}
                                size={32}
                              />
                            </Link>
                            <div className="min-w-0 flex-1 text-[12px]">
                              <div className="flex items-center justify-between gap-2">
                                <Link
                                  href={`/u/${r.author.username}`}
                                  className="font-bold text-[12px]"
                                >
                                  {r.author.displayName}
                                </Link>
                                <div className="flex items-center gap-2 text-[10.5px]">
                                  <span className="text-[#666]">
                                    {r.createdLabel}
                                  </span>
                                  {(viewerIsAdmin || r.author.id === viewerId) && (
                                    <form action={deleteBulletinCommentAction}>
                                      <input type="hidden" name="commentId" value={r.id} />
                                      <input type="hidden" name="bulletinId" value={bulletinId} />
                                      <button
                                        type="submit"
                                        className="text-[#cc0000] hover:underline bg-transparent border-0 p-0 cursor-pointer"
                                      >
                                        Delete
                                      </button>
                                    </form>
                                  )}
                                </div>
                              </div>
                              <div
                                className="os-classic-html mt-0.5"
                                dangerouslySetInnerHTML={{ __html: r.bodyHtml }}
                              />
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
