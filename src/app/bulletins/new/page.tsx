import React from "react";
import { requireUser } from "@/lib/auth";
import { AppShell } from "@/components/AppShell";
import { NewBulletinForm } from "./NewBulletinForm";

export const dynamic = "force-dynamic";

export default async function NewBulletinPage() {
  const user = await requireUser();

  return (
    <AppShell user={user} activeNav="bulletins">
      <div className="max-w-2xl mx-auto space-y-4">
        <div className="os-alert-box p-3.5">
          <h1 className="text-[16px] font-bold text-[#cc5500] m-0">Post a New Bulletin</h1>
          <p className="text-[12px] text-[#444] mt-1 mb-0">
            Bulletins appear on the shared board and Home dashboard for everyone in OurSpace—great
            for events, surveys, and group updates!
          </p>
        </div>

        <div className="os-box">
          <div className="os-box-header">Bulletin Composer</div>
          <div className="p-4">
            <NewBulletinForm isAdmin={user.role === "admin"} />
          </div>
        </div>
      </div>
    </AppShell>
  );
}
