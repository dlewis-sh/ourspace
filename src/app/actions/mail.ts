"use server";

import crypto from "node:crypto";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { messages, users } from "@/db/schema";
import { requireUser } from "@/lib/auth";
import type { ActionState } from "./auth";

export async function sendMailAction(
  _prevState: ActionState,
  formData: FormData
): Promise<ActionState> {
  const sender = await requireUser();
  const recipientId = String(formData.get("recipientId") || "").trim();
  const subject = String(formData.get("subject") || "").trim();
  const body = String(formData.get("body") || "").trim();
  const parentMessageId = String(formData.get("parentMessageId") || "").trim() || null;

  if (!recipientId) {
    return { error: "Please pick a friend or family member to message." };
  }
  if (recipientId === sender.id) {
    return { error: "You cannot send mail to yourself." };
  }
  if (!subject) {
    return { error: "Please enter a subject." };
  }
  if (!body) {
    return { error: "Message body cannot be empty." };
  }

  const [recipient] = await db
    .select({ id: users.id })
    .from(users)
    .where(eq(users.id, recipientId))
    .limit(1);
  if (!recipient) {
    return { error: "Recipient not found." };
  }

  const id = crypto.randomUUID();
  await db.insert(messages).values({
    id,
    senderId: sender.id,
    recipientId: recipient.id,
    subject: subject.slice(0, 140),
    body: body.slice(0, 5000),
    isRead: false,
    savedBySender: false,
    savedByRecipient: false,
    deletedBySender: false,
    deletedByRecipient: false,
    parentMessageId,
    createdAt: Date.now(),
  });

  revalidatePath("/mail");
  revalidatePath("/home");
  redirect("/mail?folder=sent&sent=1");
}

export async function toggleSaveMailAction(formData: FormData): Promise<void> {
  const user = await requireUser();
  const messageId = String(formData.get("messageId") || "");
  if (!messageId) return;

  const [msg] = await db.select().from(messages).where(eq(messages.id, messageId)).limit(1);
  if (!msg) return;

  if (msg.recipientId === user.id) {
    await db
      .update(messages)
      .set({ savedByRecipient: !msg.savedByRecipient })
      .where(eq(messages.id, msg.id));
  } else if (msg.senderId === user.id) {
    await db
      .update(messages)
      .set({ savedBySender: !msg.savedBySender })
      .where(eq(messages.id, msg.id));
  }

  revalidatePath("/mail");
  revalidatePath(`/mail/${msg.id}`);
}

export async function deleteMailAction(formData: FormData): Promise<void> {
  const user = await requireUser();
  const messageId = String(formData.get("messageId") || "");
  if (!messageId) return;

  const [msg] = await db.select().from(messages).where(eq(messages.id, messageId)).limit(1);
  if (!msg) return;

  const deletedBySender = msg.senderId === user.id ? true : msg.deletedBySender;
  const deletedByRecipient = msg.recipientId === user.id ? true : msg.deletedByRecipient;

  if (deletedBySender && deletedByRecipient) {
    await db.delete(messages).where(eq(messages.id, msg.id));
  } else {
    await db
      .update(messages)
      .set({ deletedBySender, deletedByRecipient })
      .where(eq(messages.id, msg.id));
  }

  revalidatePath("/mail");
  revalidatePath("/home");
  redirect("/mail");
}
