"use client";

import React, { useActionState } from "react";
import { MessageSquare } from "lucide-react";
import { postLayoutCommentAction } from "@/app/actions/themes";
import type { ActionState } from "@/app/actions/auth";

const initialState: ActionState = {};

export function LayoutCommentForm({ layoutId }: { layoutId: string }) {
  const [state, formAction, isPending] = useActionState(postLayoutCommentAction, initialState);

  return (
    <form action={formAction} className="space-y-2.5">
      <input type="hidden" name="layoutId" value={layoutId} />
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
        rows={2}
        required
        placeholder="Love this layout? Leave a comment for the creator!"
        className="os-textarea"
      />
      <div className="flex justify-end">
        <button type="submit" disabled={isPending} className="os-btn os-btn-primary">
          <MessageSquare className="w-3.5 h-3.5" />
          {isPending ? "Posting..." : "Post Comment"}
        </button>
      </div>
    </form>
  );
}
