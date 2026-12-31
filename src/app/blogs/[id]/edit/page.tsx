import React from "react";
import { notFound } from "next/navigation";
import { and, eq } from "drizzle-orm";
import { db } from "@/db";
import { blogPosts } from "@/db/schema";
import { requireUser } from "@/lib/auth";
import { AppShell } from "@/components/AppShell";
import { BlogEditorForm } from "../../BlogEditorForm";

export const dynamic = "force-dynamic";

export default async function EditBlogPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const user = await requireUser();
  const { id } = await params;

  const [post] = await db
    .select()
    .from(blogPosts)
    .where(and(eq(blogPosts.id, id), eq(blogPosts.authorUserId, user.id)))
    .limit(1);

  if (!post) notFound();

  return (
    <AppShell user={user} activeNav="blogs">
      <div className="max-w-3xl mx-auto space-y-4">
        <div className="os-alert-box p-3.5">
          <h1 className="text-[16px] font-bold text-[#cc5500] m-0">Edit Blog Entry</h1>
        </div>
        <div className="os-box">
          <div className="os-box-header">Update Entry</div>
          <div className="p-4">
            <BlogEditorForm post={post} />
          </div>
        </div>
      </div>
    </AppShell>
  );
}
