import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { eq } from "drizzle-orm";
import { ArrowLeft, Bookmark, Trash2 } from "lucide-react";
import { db } from "@/db";
import { messages, users } from "@/db/schema";
import { requireUser } from "@/lib/auth";
import { formatClassicDate, formatRelativeTime } from "@/lib/format";
import { AppShell } from "@/components/AppShell";
import { Avatar } from "@/components/Avatar";
import { deleteMailAction, toggleSaveMailAction } from "@/app/actions/mail";
import { ReplyMailForm } from "./ReplyMailForm";

export const dynamic = "force-dynamic";

export default async function MailDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const viewer = await requireUser();
  const { id } = await params;

  const [msg] = await db.select().from(messages).where(eq(messages.id, id)).limit(1);
  if (!msg) notFound();

  const isRecipient = msg.recipientId === viewer.id;
  const isSender = msg.senderId === viewer.id;
  if (!isRecipient && !isSender) notFound();
  if ((isRecipient && msg.deletedByRecipient) || (isSender && msg.deletedBySender)) {
    notFound();
  }

  // Mark as read automatically when recipient opens the message
  if (isRecipient && !msg.isRead) {
    await db.update(messages).set({ isRead: true }).where(eq(messages.id, msg.id));
  }

  const [[sender], [recipient]] = await Promise.all([
    db.select().from(users).where(eq(users.id, msg.senderId)).limit(1),
    db.select().from(users).where(eq(users.id, msg.recipientId)).limit(1),
  ]);

  const isSaved = isRecipient ? msg.savedByRecipient : msg.savedBySender;
  const replyTo = isRecipient ? sender : recipient;
  const replySubject = msg.subject.startsWith("Re:") ? msg.subject : `Re: ${msg.subject}`;

  return (
    <AppShell user={viewer} activeNav="mail">
      <div className="max-w-3xl mx-auto space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <Link href="/mail" className="os-btn !py-1 !px-2.5">
            <ArrowLeft className="w-3.5 h-3.5" />
            Back to Mail Center
          </Link>

          <div className="flex items-center gap-2">
            <form action={toggleSaveMailAction}>
              <input type="hidden" name="messageId" value={msg.id} />
              <button type="submit" className="os-btn !py-1 !px-2.5 !text-[11px]">
                <Bookmark className={`w-3.5 h-3.5 ${isSaved ? "fill-[#ff6600] text-[#ff6600]" : ""}`} />
                {isSaved ? "Saved" : "Save Message"}
              </button>
            </form>
            <form action={deleteMailAction}>
              <input type="hidden" name="messageId" value={msg.id} />
              <button type="submit" className="os-btn os-btn-danger !py-1 !px-2.5 !text-[11px]">
                <Trash2 className="w-3.5 h-3.5" />
                Delete
              </button>
            </form>
          </div>
        </div>

        <div className="os-box">
          <div className="os-box-header flex flex-wrap items-center justify-between gap-2">
            <span>{msg.subject}</span>
            <span className="text-[11px] font-normal text-[#d5e8fb]">
              {formatClassicDate(msg.createdAt)} ({formatRelativeTime(msg.createdAt)})
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-12">
            <div className="sm:col-span-3 bg-[#eef5fd] p-3 flex sm:flex-col items-center gap-2 sm:text-center border-b sm:border-b-0 sm:border-r border-[#b1d0f0]">
              {sender && (
                <>
                  <Link href={`/u/${sender.username}`} className="font-bold text-[13px]">
                    {sender.displayName}
                  </Link>
                  <Link href={`/u/${sender.username}`}>
                    <Avatar src={sender.avatarUrl} name={sender.displayName} size={76} />
                  </Link>
                  <span className="text-[10.5px] text-[#666]">
                    To: {recipient?.displayName || "Member"}
                  </span>
                </>
              )}
            </div>
            <div className="sm:col-span-9 p-4 text-[13px] whitespace-pre-line break-words">
              {msg.body}
            </div>
          </div>
        </div>

        {replyTo && (
          <div className="os-box">
            <div className="os-orange-bar">Quick Reply ({replySubject})</div>
            <div className="p-4">
              <ReplyMailForm
                recipientId={replyTo.id}
                recipientName={replyTo.displayName}
                replySubject={replySubject}
                parentMessageId={msg.id}
              />
            </div>
          </div>
        )}
      </div>
    </AppShell>
  );
}
