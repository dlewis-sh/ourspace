"use client";

import React, { useActionState } from "react";
import { Reply } from "lucide-react";
import { sendMailAction } from "@/app/actions/mail";
import type { ActionState } from "@/app/actions/auth";

const initialState: ActionState = {};

export function ReplyMailForm({
  recipientId,
  recipientName,
  replySubject,
  parentMessageId,
}: {
  recipientId: string;
  recipientName: string;
  replySubject: string;
  parentMessageId: string;
}) {
  const [state, formAction, isPending] = useActionState(sendMailAction, initialState);

  return (
    <form action={formAction} className="space-y-3">
      <input type="hidden" name="recipientId" value={recipientId} />
      <input type="hidden" name="subject" value={replySubject} />
      <input type="hidden" name="parentMessageId" value={parentMessageId} />

      {state.error && (
        <div className="border border-[#cc0000] bg-[#fff0f0] text-[#990000] px-2.5 py-1.5 text-[12px] font-semibold">
          {state.error}
        </div>
      )}

      <textarea
        name="body"
        required
        rows={4}
        placeholder={`Reply to ${recipientName}...`}
        className="os-textarea"
      />
      <div className="flex justify-end">
        <button type="submit" disabled={isPending} className="os-btn os-btn-orange">
          <Reply className="w-3.5 h-3.5" />
          {isPending ? "Sending Reply..." : `Send Reply to ${recipientName}`}
        </button>
      </div>
    </form>
  );
}
