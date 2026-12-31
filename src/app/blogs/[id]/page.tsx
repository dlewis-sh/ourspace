import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { asc, eq } from "drizzle-orm";
import { ArrowLeft, Edit3, Trash2 } from "lucide-react";
import { db } from "@/db";
import { blogComments, blogPosts, users } from "@/db/schema";
import { requireUser } from "@/lib/auth";
import { getRelationshipStatus } from "@/lib/friends";
import { formatClassicDate, formatRelativeTime } from "@/lib/format";
import { sanitizeClassicHtml } from "@/lib/sanitize";
import { AppShell } from "@/components/AppShell";
import { Avatar } from "@/components/Avatar";
import { deleteBlogPostAction } from "@/app/actions/blogs";
import { BlogCommentThread, type SerializedBlogComment } from "./BlogCommentThread";

export const dynamic = "force-dynamic";

export default async function BlogDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const viewer = await requireUser();
  const { id } = await params;

  const rows = await db
    .select({
      post: blogPosts,
      author: {
        id: users.id,
        username: users.username,
        displayName: users.displayName,
        avatarUrl: users.avatarUrl,
      },
    })
    .from(blogPosts)
    .innerJoin(users, eq(blogPosts.authorUserId, users.id))
    .where(eq(blogPosts.id, id))
    .limit(1);

  const row = rows[0];
  if (!row) notFound();

  const isAuthor = viewer.id === row.author.id;
  if (row.post.visibility === "draft" && !isAuthor) {
    notFound();
  }
  if (row.post.visibility === "friends" && !isAuthor) {
    const rel = await getRelationshipStatus(viewer.id, row.author.id);
    if (rel.status !== "friends") notFound();
  }

  const commentRows = await db
    .select({
      comment: blogComments,
      author: {
        id: users.id,
        username: users.username,
        displayName: users.displayName,
        avatarUrl: users.avatarUrl,
      },
    })
    .from(blogComments)
    .innerJoin(users, eq(blogComments.authorUserId, users.id))
    .where(eq(blogComments.postId, row.post.id))
    .orderBy(asc(blogComments.createdAt));

  const repliesByParent = new Map<string, SerializedBlogComment[]>();
  const topLevel: SerializedBlogComment[] = [];

  for (const r of commentRows) {
    const item: SerializedBlogComment = {
      id: r.comment.id,
      bodyHtml: sanitizeClassicHtml(r.comment.body),
      createdLabel: formatRelativeTime(r.comment.createdAt),
      author: r.author,
      replies: [],
    };
    if (r.comment.parentId) {
      const list = repliesByParent.get(r.comment.parentId) ?? [];
      list.push(item);
      repliesByParent.set(r.comment.parentId, list);
    } else {
      topLevel.push(item);
    }
  }
  for (const c of topLevel) {
    c.replies = repliesByParent.get(c.id) ?? [];
  }

  return (
    <AppShell user={viewer} activeNav="blogs">
      <div className="max-w-3xl mx-auto space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <Link href="/blogs" className="os-btn !py-1 !px-2.5">
            <ArrowLeft className="w-3.5 h-3.5" />
            All Blog Entries
          </Link>

          {(isAuthor || viewer.role === "admin") && (
            <div className="flex items-center gap-2">
              {isAuthor && (
                <Link href={`/blogs/${row.post.id}/edit`} className="os-btn !py-1 !px-2.5 !text-[11px]">
                  <Edit3 className="w-3 h-3" />
                  Edit
                </Link>
              )}
              <form action={deleteBlogPostAction}>
                <input type="hidden" name="postId" value={row.post.id} />
                <button type="submit" className="os-btn os-btn-danger !py-1 !px-2.5 !text-[11px]">
                  <Trash2 className="w-3 h-3" />
                  Delete
                </button>
              </form>
            </div>
          )}
        </div>

        <article className="os-box">
          <div className="os-box-header flex flex-wrap items-center justify-between gap-2">
            <span>{row.post.title}</span>
            <span className="text-[11px] font-normal text-[#d5e8fb]">
              {row.post.category} · {formatClassicDate(row.post.createdAt)}
            </span>
          </div>

          <div className="p-4 space-y-4">
            <div className="flex items-center gap-3 pb-3 border-b border-[#d5e8fb]">
              <Link href={`/u/${row.author.username}`}>
                <Avatar src={row.author.avatarUrl} name={row.author.displayName} size={48} />
              </Link>
              <div className="text-[12px]">
                <Link href={`/u/${row.author.username}`} className="font-bold text-[13.5px]">
                  {row.author.displayName}
                </Link>
                <div className="text-[#666]">
                  Published {formatClassicDate(row.post.createdAt)}
                  {row.post.visibility !== "everyone" && (
                    <span className="ml-2 uppercase font-bold text-[#cc5500]">
                      ({row.post.visibility})
                    </span>
                  )}
                </div>
              </div>
            </div>

            <div
              className="os-classic-html text-[13.5px] leading-relaxed"
              dangerouslySetInnerHTML={{ __html: sanitizeClassicHtml(row.post.bodyHtml) }}
            />

            {(row.post.currentlyListening ||
              row.post.currentlyMood ||
              row.post.currentlyDrinking) && (
              <div className="border-t border-[#d5e8fb] pt-3 bg-[#f7fbff] p-3 text-[12px] space-y-1">
                {row.post.currentlyListening && (
                  <div>
                    <strong className="text-[#003399]">Currently listening to:</strong>{" "}
                    {row.post.currentlyListening}
                  </div>
                )}
                {row.post.currentlyMood && (
                  <div>
                    <strong className="text-[#003399]">Current mood:</strong>{" "}
                    {row.post.currentlyMood}
                  </div>
                )}
                {row.post.currentlyDrinking && (
                  <div>
                    <strong className="text-[#003399]">Drinking / Eating:</strong>{" "}
                    {row.post.currentlyDrinking}
                  </div>
                )}
              </div>
            )}
          </div>
        </article>

        <BlogCommentThread
          postId={row.post.id}
          viewerId={viewer.id}
          viewerIsAdmin={viewer.role === "admin"}
          comments={topLevel}
        />
      </div>
    </AppShell>
  );
}
