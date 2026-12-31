import React from "react";
import { requireUser } from "@/lib/auth";
import { AppShell } from "@/components/AppShell";
import { BlogEditorForm } from "../BlogEditorForm";

export const dynamic = "force-dynamic";

export default async function NewBlogPage() {
  const user = await requireUser();

  return (
    <AppShell user={user} activeNav="blogs">
      <div className="max-w-3xl mx-auto space-y-4">
        <div className="os-alert-box p-3.5">
          <h1 className="text-[16px] font-bold text-[#cc5500] m-0">Write a Classic Blog Entry</h1>
          <p className="text-[12px] text-[#444] mt-1 mb-0">
            Share life updates, family recipes, trip recaps, or music reviews with our WYSIWYG
            editor and classic &ldquo;Currently...&rdquo; mood bar.
          </p>
        </div>
        <div className="os-box">
          <div className="os-box-header">Blog Entry Composer</div>
          <div className="p-4">
            <BlogEditorForm />
          </div>
        </div>
      </div>
    </AppShell>
  );
}
