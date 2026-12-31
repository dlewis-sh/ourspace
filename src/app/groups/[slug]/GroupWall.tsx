"use client";

import React, { useActionState, useState } from "react";
import Link from "next/link";
import { MessageSquare, Reply, Trash2 } from "lucide-react";
import { deleteGroupPostAction, postGroupMessageAction } from "@/app/actions/groups";
import type { ActionState } from "@/app/actions/auth";
import { Avatar } from "@/components/Avatar";

export interface SerializedGroupPost {
  id: string;
  bodyHtml: string;
  createdLabel: string;
  author: {
    id: string;
    username: string;
    displayName: string;
    avatarUrl: string;
  };
  replies: SerializedGroupPost[];
}

const initialState: ActionState = {};

function GroupSubReply({
  groupId,
  slug,
  parentId,
  onDone,
}: {
  groupId: string;
  slug: string;
  parentId: string;
  onDone: () => void;
}) {
  const [state, formAction, isPending] = useActionState(postGroupMessageAction, initialState);
  return (
    <form action={formAction} className="mt-2 p-2 bg-white border border-[#b1d0f0] space-y-2">
      <input type="hidden" name="groupId" value={groupId} />
      <input type="hidden" name="slug" value={slug} />
      <input type="hidden" name="parentId" value={parentId} />
      {state.error && <div className="text-[11px] text-[#990000] font-semibold">{state.error}</div>}
      <textarea name="body" rows={2} required placeholder="Write a reply..." className="os-textarea" />
      <div className="flex justify-end gap-2">
        <button type="button" onClick={onDone} className="os-btn !py-1 !px-2 !text-[11px]">
          Cancel
        </button>
        <button
          type="submit"
          disabled={isPending}
          className="os-btn os-btn-primary !py-1 !px-2.5 !text-[11px]"
        >
          {isPending ? "Posting..." : "Reply"}
        </button>
      </div>
    </form>
  );
}

export function GroupWall({
  groupId,
  slug,
  viewerId,
  viewerIsAdmin,
  posts,
}: {
  groupId: string;
  slug: string;
  viewerId: string;
  viewerIsAdmin: boolean;
  posts: SerializedGroupPost[];
}) {
  const [state, formAction, isPending] = useActionState(postGroupMessageAction, initialState);
  const [replyTarget, setReplyTarget] = useState<string | null>(null);

  return (
    <div className="space-y-3">
      <div className="os-orange-bar flex items-center gap-1.5">
        <MessageSquare className="w-3.5 h-3.5" />
        Group Discussion Wall ({posts.length})
      </div>

      <form action={formAction} className="os-box p-3.5 bg-[#fcfdff] space-y-2.5">
        <input type="hidden" name="groupId" value={groupId} />
        <input type="hidden" name="slug" value={slug} />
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
          placeholder="Start a discussion, share a recipe, or coordinate plans..."
          className="os-textarea"
        />
        <div className="flex justify-end">
          <button type="submit" disabled={isPending} className="os-btn os-btn-orange">
            {isPending ? "Posting..." : "Post to Group"}
          </button>
        </div>
      </form>

      {posts.length === 0 ? (
        <div className="border border-[#d5e8fb] bg-[#f9fbfe] p-4 text-center text-[12px] text-[#666]">
          No posts yet — kick off the conversation above!
        </div>
      ) : (
        <div className="space-y-2.5">
          {posts.map((p) => (
            <div key={p.id} className="border border-[#b1d0f0] bg-white p-3 flex gap-3 items-start">
              <Link href={`/u/${p.author.username}`} className="shrink-0">
                <Avatar src={p.author.avatarUrl} name={p.author.displayName} size={46} />
              </Link>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center justify-between gap-2 text-[11.5px]">
                  <Link href={`/u/${p.author.username}`} className="font-bold">
                    {p.author.displayName}
                  </Link>
                  <div className="flex items-center gap-2">
                    <span className="text-[#666]">{p.createdLabel}</span>
                    <button
                      type="button"
                      onClick={() => setReplyTarget((c) => (c === p.id ? null : p.id))}
                      className="text-[#003399] font-bold hover:underline bg-transparent border-0 p-0 cursor-pointer inline-flex items-center gap-0.5"
                    >
                      <Reply className="w-3 h-3" />
                      Reply
                    </button>
                    {(viewerIsAdmin || p.author.id === viewerId) && (
                      <form action={deleteGroupPostAction}>
                        <input type="hidden" name="postId" value={p.id} />
                        <input type="hidden" name="slug" value={slug} />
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
                  className="os-classic-html mt-1 text-[12.5px]"
                  dangerouslySetInnerHTML={{ __html: p.bodyHtml }}
                />
                {replyTarget === p.id && (
                  <GroupSubReply
                    groupId={groupId}
                    slug={slug}
                    parentId={p.id}
                    onDone={() => setReplyTarget(null)}
                  />
                )}
                {p.replies.length > 0 && (
                  <div className="mt-2 pl-3 border-l-2 border-[#ff9933] space-y-2">
                    {p.replies.map((r) => (
                      <div
                        key={r.id}
                        className="bg-[#fffaf2] border border-[#f3d6b3] p-2 flex gap-2 items-start text-[12px]"
                      >
                        <Link href={`/u/${r.author.username}`} className="shrink-0">
                          <Avatar src={r.author.avatarUrl} name={r.author.displayName} size={30} />
                        </Link>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between gap-2 text-[11px]">
                            <Link href={`/u/${r.author.username}`} className="font-bold">
                              {r.author.displayName}
                            </Link>
                            <div className="flex items-center gap-2">
                              <span className="text-[#666]">{r.createdLabel}</span>
                              {(viewerIsAdmin || r.author.id === viewerId) && (
                                <form action={deleteGroupPostAction}>
                                  <input type="hidden" name="postId" value={r.id} />
                                  <input type="hidden" name="slug" value={slug} />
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
          ))}
        </div>
      )}
    </div>
  );
}
