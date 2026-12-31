import React from "react";
import { requireUser } from "@/lib/auth";
import { AppShell } from "@/components/AppShell";
import { ProfileEditorForm } from "./ProfileEditorForm";

export const dynamic = "force-dynamic";

export default async function EditProfilePage() {
  const user = await requireUser();

  return (
    <AppShell user={user} activeNav="edit">
      <div className="space-y-4">
        <div className="os-alert-box p-3.5">
          <h1 className="text-[16px] font-bold text-[#cc5500] m-0">Edit Your OurSpace Profile</h1>
          <p className="text-[12px] text-[#444] mt-1 mb-0">
            Update your photo, blurbs, interests, mood, and details anytime. Theme &amp; Custom CSS
            controls will join this studio in Phase 4!
          </p>
        </div>
        <ProfileEditorForm user={user} />
      </div>
    </AppShell>
  );
}
