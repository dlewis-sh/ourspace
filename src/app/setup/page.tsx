import React from "react";
import { redirect } from "next/navigation";
import { hasAnyUsers } from "@/lib/auth";
import { PublicShell } from "@/components/PublicShell";
import { SetupForm } from "./SetupForm";

export const dynamic = "force-dynamic";

export default async function SetupPage() {
  if (await hasAnyUsers()) {
    redirect("/login");
  }

  return (
    <PublicShell subtitle="First-Time Network Setup">
      <div className="max-w-2xl mx-auto space-y-4">
        <div className="os-alert-box p-4">
          <h1 className="text-[18px] font-bold text-[#cc5500] m-0">
            Welcome to OurSpace — Claim Your &ldquo;Tom&rdquo; Founder Account!
          </h1>
          <p className="text-[12.5px] text-[#333] mt-1.5 mb-0">
            Just like Tom in 2006, your founder account is the network admin and automatically
            becomes every new friend &amp; family member&rsquo;s very first friend when they join
            via an invite link.
          </p>
        </div>

        <div className="os-box">
          <div className="os-box-header">Create Network Founder (Admin)</div>
          <div className="p-4 sm:p-5">
            <SetupForm />
          </div>
        </div>
      </div>
    </PublicShell>
  );
}
