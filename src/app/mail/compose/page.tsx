import React from "react";
import { asc, ne } from "drizzle-orm";
import { db } from "@/db";
import { users } from "@/db/schema";
import { requireUser } from "@/lib/auth";
import { AppShell } from "@/components/AppShell";
import { ComposeMailForm } from "./ComposeMailForm";

export const dynamic = "force-dynamic";

export default async function ComposeMailPage({
  searchParams,
}: {
  searchParams: Promise<{ to?: string; subject?: string }>;
}) {
  const viewer = await requireUser();
  const { to = "", subject = "" } = await searchParams;

  const recipients = await db
    .select({
      id: users.id,
      username: users.username,
      displayName: users.displayName,
    })
    .from(users)
    .where(ne(users.id, viewer.id))
    .orderBy(asc(users.displayName));

  const target = recipients.find((r) => r.username === to.toLowerCase());

  return (
    <AppShell user={viewer} activeNav="mail">
      <div className="max-w-2xl mx-auto space-y-4">
        <div className="os-alert-box p-3.5">
          <h1 className="text-[16px] font-bold text-[#cc5500] m-0">Send a Classic Mail Message</h1>
          <p className="text-[12px] text-[#444] mt-1 mb-0">
            Private direct message delivered straight to your friend&rsquo;s Inbox.
          </p>
        </div>

        <div className="os-box">
          <div className="os-box-header">Compose Message</div>
          <div className="p-4">
            <ComposeMailForm
              recipients={recipients}
              defaultRecipientId={target?.id}
              defaultSubject={subject}
            />
          </div>
        </div>
      </div>
    </AppShell>
  );
}
