import React from "react";
import Link from "next/link";
import { and, desc, eq, or } from "drizzle-orm";
import { Bookmark, Inbox, Mail, PenSquare, Send } from "lucide-react";
import { db } from "@/db";
import { messages, users } from "@/db/schema";
import { requireUser } from "@/lib/auth";
import { formatRelativeTime } from "@/lib/format";
import { AppShell } from "@/components/AppShell";
import { Avatar } from "@/components/Avatar";

export const dynamic = "force-dynamic";

export default async function MailInboxPage({
  searchParams,
}: {
  searchParams: Promise<{ folder?: string; sent?: string }>;
}) {
  const viewer = await requireUser();
  const { folder: rawFolder = "inbox", sent } = await searchParams;
  const folder: "inbox" | "sent" | "saved" =
    rawFolder === "sent" || rawFolder === "saved" ? rawFolder : "inbox";

  const [allRelatedMessages, allUsers] = await Promise.all([
    db
      .select()
      .from(messages)
      .where(or(eq(messages.recipientId, viewer.id), eq(messages.senderId, viewer.id)))
      .orderBy(desc(messages.createdAt)),
    db
      .select({
        id: users.id,
        username: users.username,
        displayName: users.displayName,
        avatarUrl: users.avatarUrl,
      })
      .from(users),
  ]);

  const userMap = new Map(allUsers.map((u) => [u.id, u]));

  const inboxMsgs = allRelatedMessages.filter(
    (m) => m.recipientId === viewer.id && !m.deletedByRecipient
  );
  const sentMsgs = allRelatedMessages.filter(
    (m) => m.senderId === viewer.id && !m.deletedBySender
  );
  const savedMsgs = allRelatedMessages.filter(
    (m) =>
      (m.recipientId === viewer.id && m.savedByRecipient && !m.deletedByRecipient) ||
      (m.senderId === viewer.id && m.savedBySender && !m.deletedBySender)
  );
  const unreadCount = inboxMsgs.filter((m) => !m.isRead).length;

  const activeList =
    folder === "sent" ? sentMsgs : folder === "saved" ? savedMsgs : inboxMsgs;

  return (
    <AppShell user={viewer} activeNav="mail">
      <div className="space-y-4">
        <div className="os-alert-box p-3.5 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-[16px] font-bold text-[#cc5500] m-0 flex items-center gap-1.5">
              <Mail className="w-4 h-4" />
              Classic Mail Center
            </h1>
            <p className="text-[12px] text-[#444] mt-1 mb-0">
              Private messages between friends &amp; family — Inbox, Sent, and Saved folders.
            </p>
          </div>
          <Link href="/mail/compose" className="os-btn os-btn-orange">
            <PenSquare className="w-3.5 h-3.5" />
            Send New Message
          </Link>
        </div>

        {sent === "1" && (
          <div className="border border-[#22a722] bg-[#f2fff2] text-[#137a13] px-3 py-2 text-[12px] font-semibold">
            Message delivered! Your friend will see a &ldquo;New Mail!&rdquo; alert on their Home
            dashboard.
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-start">
          {/* Classic Left Folder Menu */}
          <div className="md:col-span-3 os-box">
            <div className="os-box-header">Mail Folders</div>
            <div className="p-2 space-y-1 text-[12px]">
              <Link
                href="/mail?folder=inbox"
                className={`flex items-center justify-between px-2.5 py-1.5 rounded-[2px] ${
                  folder === "inbox"
                    ? "bg-[#003399] text-white font-bold hover:text-white hover:no-underline"
                    : "hover:bg-[#eef5fd]"
                }`}
              >
                <span className="inline-flex items-center gap-1.5">
                  <Inbox className="w-3.5 h-3.5" />
                  Inbox ({inboxMsgs.length})
                </span>
                {unreadCount > 0 && (
                  <span className="bg-[#ff6600] text-white text-[10px] font-bold px-1.5 rounded-[2px]">
                    {unreadCount} new
                  </span>
                )}
              </Link>
              <Link
                href="/mail?folder=sent"
                className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-[2px] ${
                  folder === "sent"
                    ? "bg-[#003399] text-white font-bold hover:text-white hover:no-underline"
                    : "hover:bg-[#eef5fd]"
                }`}
              >
                <Send className="w-3.5 h-3.5" />
                Sent ({sentMsgs.length})
              </Link>
              <Link
                href="/mail?folder=saved"
                className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-[2px] ${
                  folder === "saved"
                    ? "bg-[#003399] text-white font-bold hover:text-white hover:no-underline"
                    : "hover:bg-[#eef5fd]"
                }`}
              >
                <Bookmark className="w-3.5 h-3.5" />
                Saved ({savedMsgs.length})
              </Link>
            </div>
          </div>

          {/* Messages Table */}
          <div className="md:col-span-9 os-box">
            <div className="os-box-header capitalize">
              {folder} ({activeList.length})
            </div>

            {activeList.length === 0 ? (
              <div className="p-6 text-center space-y-2">
                <p className="text-[12.5px] text-[#666] m-0">
                  No messages in {folder} yet.
                </p>
                <Link href="/mail/compose" className="os-btn os-btn-primary">
                  Write a Message
                </Link>
              </div>
            ) : (
              <div className="divide-y divide-[#d5e8fb]">
                {activeList.map((msg) => {
                  const isSentView = folder === "sent";
                  const otherUser = userMap.get(isSentView ? msg.recipientId : msg.senderId);
                  const unread = msg.recipientId === viewer.id && !msg.isRead;
                  return (
                    <Link
                      key={msg.id}
                      href={`/mail/${msg.id}`}
                      className={`p-3 flex items-center justify-between gap-3 hover:bg-[#f2f8ff] hover:no-underline ${
                        unread ? "bg-[#fffaf0]" : "bg-white"
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0 flex-1">
                        <Avatar
                          src={otherUser?.avatarUrl}
                          name={otherUser?.displayName || "Member"}
                          size={40}
                        />
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-2">
                            {unread && (
                              <span className="bg-[#ff6600] text-white text-[9.5px] font-bold uppercase px-1.5 py-0.5 rounded-[2px] shrink-0">
                                New!
                              </span>
                            )}
                            <span
                              className={`text-[13px] truncate ${
                                unread ? "font-bold text-[#003399]" : "font-semibold text-[#1a1a1a]"
                              }`}
                            >
                              {msg.subject}
                            </span>
                          </div>
                          <div className="text-[11.5px] text-[#555] truncate mt-0.5">
                            {isSentView ? "To: " : "From: "}
                            <strong>{otherUser?.displayName || "Member"}</strong> —{" "}
                            <span className="text-[#666]">{msg.body.slice(0, 70)}</span>
                          </div>
                        </div>
                      </div>
                      <span className="text-[11px] text-[#666] whitespace-nowrap shrink-0">
                        {formatRelativeTime(msg.createdAt)}
                      </span>
                    </Link>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </AppShell>
  );
}
