"use client";

import React, { useActionState } from "react";
import Link from "next/link";
import { Send } from "lucide-react";
import { sendMailAction } from "@/app/actions/mail";
import type { ActionState } from "@/app/actions/auth";

const initialState: ActionState = {};

export function ComposeMailForm({
  recipients,
  defaultRecipientId,
  defaultSubject = "",
}: {
  recipients: Array<{ id: string; username: string; displayName: string }>;
  defaultRecipientId?: string;
  defaultSubject?: string;
}) {
  const [state, formAction, isPending] = useActionState(sendMailAction, initialState);

  return (
    <form action={formAction} className="space-y-3.5">
      {state.error && (
        <div className="border border-[#cc0000] bg-[#fff0f0] text-[#990000] px-3 py-2 text-[12px] font-semibold">
          {state.error}
        </div>
      )}

      <div>
        <label htmlFor="mail-to" className="block text-[12px] font-bold text-[#003399] mb-1">
          To: *
        </label>
        <select
          id="mail-to"
          name="recipientId"
          required
          defaultValue={defaultRecipientId || ""}
          className="os-select"
        >
          <option value="" disabled>
            Select a friend or family member...
          </option>
          {recipients.map((r) => (
            <option key={r.id} value={r.id}>
              {r.displayName} (@{r.username})
            </option>
          ))}
        </select>
      </div>

      <div>
        <label htmlFor="mail-subject" className="block text-[12px] font-bold text-[#003399] mb-1">
          Subject: *
        </label>
        <input
          id="mail-subject"
          name="subject"
          required
          maxLength={140}
          defaultValue={defaultSubject}
          placeholder="e.g. Hey! Checking in for the weekend"
          className="os-input"
        />
      </div>

      <div>
        <label htmlFor="mail-body" className="block text-[12px] font-bold text-[#003399] mb-1">
          Message: *
        </label>
        <textarea
          id="mail-body"
          name="body"
          required
          rows={7}
          maxLength={5000}
          placeholder="Write your private message..."
          className="os-textarea"
        />
      </div>

      <div className="flex items-center justify-between pt-1">
        <Link href="/mail" className="os-btn">
          Cancel
        </Link>
        <button type="submit" disabled={isPending} className="os-btn os-btn-orange">
          <Send className="w-3.5 h-3.5" />
          {isPending ? "Sending..." : "Send Message"}
        </button>
      </div>
    </form>
  );
}
