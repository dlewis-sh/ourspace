"use client";

import React, { useActionState } from "react";
import Link from "next/link";
import { BookOpen } from "lucide-react";
import type { BlogPost } from "@/db/schema";
import { BLOG_CATEGORIES } from "@/lib/blogs";
import { saveBlogPostAction } from "@/app/actions/blogs";
import type { ActionState } from "@/app/actions/auth";
import { RichTextEditor } from "@/components/RichTextEditor";

const initialState: ActionState = {};

export function BlogEditorForm({ post }: { post?: BlogPost }) {
  const [state, formAction, isPending] = useActionState(saveBlogPostAction, initialState);

  return (
    <form action={formAction} className="space-y-4">
      {post && <input type="hidden" name="postId" value={post.id} />}

      {state.error && (
        <div className="border border-[#cc0000] bg-[#fff0f0] text-[#990000] px-3 py-2 text-[12px] font-semibold">
          {state.error}
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
        <div className="sm:col-span-8">
          <label htmlFor="blog-title" className="block text-[12px] font-bold text-[#003399] mb-1">
            Entry Title *
          </label>
          <input
            id="blog-title"
            name="title"
            required
            maxLength={140}
            defaultValue={post?.title || ""}
            placeholder="e.g. Grandma's Secret Peach Cobbler Recipe"
            className="os-input"
          />
        </div>
        <div className="sm:col-span-4">
          <label
            htmlFor="blog-category"
            className="block text-[12px] font-bold text-[#003399] mb-1"
          >
            Category
          </label>
          <select
            id="blog-category"
            name="category"
            defaultValue={post?.category || "Life Updates"}
            className="os-select"
          >
            {BLOG_CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div>
        <label className="block text-[12px] font-bold text-[#003399] mb-1">Journal Body *</label>
        <RichTextEditor name="bodyHtml" initialValue={post?.bodyHtml || ""} />
      </div>

      {/* Classic 2006 "Currently..." Metadata Strip */}
      <div className="border border-[#b1d0f0] bg-[#f5f9fe] p-3 space-y-2">
        <div className="text-[11.5px] font-bold text-[#003399]">
          Classic 2006 &ldquo;Currently...&rdquo; Mood Bar (Optional)
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          <div>
            <label
              htmlFor="listening"
              className="block text-[11px] font-semibold text-[#444] mb-0.5"
            >
              Currently Listening To:
            </label>
            <input
              id="listening"
              name="currentlyListening"
              defaultValue={post?.currentlyListening || ""}
              placeholder="e.g. Fleetwood Mac — Dreams"
              className="os-input !py-1"
            />
          </div>
          <div>
            <label htmlFor="mood" className="block text-[11px] font-semibold text-[#444] mb-0.5">
              Current Mood:
            </label>
            <input
              id="mood"
              name="currentlyMood"
              defaultValue={post?.currentlyMood || ""}
              placeholder="e.g. nostalgic ✨"
              className="os-input !py-1"
            />
          </div>
          <div>
            <label
              htmlFor="drinking"
              className="block text-[11px] font-semibold text-[#444] mb-0.5"
            >
              Drinking / Eating:
            </label>
            <input
              id="drinking"
              name="currentlyDrinking"
              defaultValue={post?.currentlyDrinking || ""}
              placeholder="e.g. iced oat latte"
              className="os-input !py-1"
            />
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
        <div className="flex items-center gap-2 text-[12px]">
          <label htmlFor="visibility" className="font-bold text-[#003399]">
            Visibility:
          </label>
          <select
            id="visibility"
            name="visibility"
            defaultValue={post?.visibility || "everyone"}
            className="os-select !w-auto"
          >
            <option value="everyone">Everyone in Network</option>
            <option value="friends">Friends Only</option>
            <option value="draft">Private Draft</option>
          </select>
        </div>

        <div className="flex items-center gap-2">
          <Link href={post ? `/blogs/${post.id}` : "/blogs"} className="os-btn">
            Cancel
          </Link>
          <button type="submit" disabled={isPending} className="os-btn os-btn-orange">
            <BookOpen className="w-3.5 h-3.5" />
            {isPending ? "Saving Entry..." : post ? "Update Blog Entry" : "Publish Blog Entry"}
          </button>
        </div>
      </div>
    </form>
  );
}
