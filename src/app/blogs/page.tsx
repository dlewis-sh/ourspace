import React from "react";
import Link from "next/link";
import { desc, eq, sql } from "drizzle-orm";
import { BookOpen, MessageSquare, PlusCircle } from "lucide-react";
import { db } from "@/db";
import { blogPosts, users } from "@/db/schema";
import { requireUser } from "@/lib/auth";
import { BLOG_CATEGORIES } from "@/lib/blogs";
import { getAcceptedFriends } from "@/lib/friends";
import { formatClassicDate } from "@/lib/format";
import { AppShell } from "@/components/AppShell";
import { Avatar } from "@/components/Avatar";

export const dynamic = "force-dynamic";

export default async function BlogsPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string; user?: string; mine?: string }>;
}) {
  const viewer = await requireUser();
  const { category = "", user: filterUser = "", mine = "" } = await searchParams;
  const cleanedUser = filterUser.trim().toLowerCase();
  const onlyMine = mine === "1";

  const [allPosts, myFriends] = await Promise.all([
    db
      .select({
        post: blogPosts,
        author: {
          id: users.id,
          username: users.username,
          displayName: users.displayName,
          avatarUrl: users.avatarUrl,
        },
        commentCount: sql<number>`(SELECT COUNT(*) FROM blog_comments WHERE blog_comments.post_id = ${blogPosts.id})`,
      })
      .from(blogPosts)
      .innerJoin(users, eq(blogPosts.authorUserId, users.id))
      .orderBy(desc(blogPosts.createdAt)),
    getAcceptedFriends(viewer.id),
  ]);

  const friendIdSet = new Set(myFriends.map((f) => f.id));

  const visiblePosts = allPosts.filter(({ post, author }) => {
    const isOwn = author.id === viewer.id;
    if (post.visibility === "draft" && !isOwn) return false;
    if (post.visibility === "friends" && !isOwn && !friendIdSet.has(author.id)) return false;
    if (onlyMine && !isOwn) return false;
    if (cleanedUser && author.username !== cleanedUser) return false;
    if (category && post.category !== category) return false;
    return true;
  });

  return (
    <AppShell user={viewer} activeNav="blogs">
      <div className="space-y-4">
        <div className="os-alert-box p-3.5 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-[16px] font-bold text-[#cc5500] m-0 flex items-center gap-1.5">
              <BookOpen className="w-4 h-4" />
              Classic Blogs &amp; Journals
              {cleanedUser ? ` — @${cleanedUser}` : ""}
            </h1>
            <p className="text-[12px] text-[#444] mt-1 mb-0">
              Stories, recipes, travel recaps, and throwbacks—organized by category, strictly
              chronological.
            </p>
          </div>
          <Link href="/blogs/new" className="os-btn os-btn-orange">
            <PlusCircle className="w-3.5 h-3.5" />
            New Blog Entry
          </Link>
        </div>

        {/* Category Filter Bar */}
        <div className="os-box p-2.5 bg-[#f5f9fe] flex flex-wrap items-center gap-1.5 text-[11.5px]">
          <Link
            href="/blogs"
            className={`os-btn !py-1 !px-2.5 ${!category && !onlyMine && !cleanedUser ? "os-btn-primary" : ""}`}
          >
            All Categories
          </Link>
          {BLOG_CATEGORIES.map((cat) => (
            <Link
              key={cat}
              href={`/blogs?category=${encodeURIComponent(cat)}`}
              className={`os-btn !py-1 !px-2.5 ${category === cat ? "os-btn-primary" : ""}`}
            >
              {cat}
            </Link>
          ))}
          <Link
            href="/blogs?mine=1"
            className={`os-btn !py-1 !px-2.5 ${onlyMine ? "os-btn-orange" : ""}`}
          >
            My Posts &amp; Drafts
          </Link>
        </div>

        {/* Posts List */}
        <div className="os-box">
          <div className="os-box-header">
            {onlyMine
              ? "My Blog Entries & Drafts"
              : category
                ? `Category: ${category}`
                : "Latest Blog Entries"}{" "}
            ({visiblePosts.length})
          </div>
          <div className="divide-y divide-[#d5e8fb]">
            {visiblePosts.length === 0 ? (
              <div className="p-5 text-center space-y-2">
                <p className="text-[12.5px] text-[#666] m-0">
                  No blog entries matched this filter yet.
                </p>
                <Link href="/blogs/new" className="os-btn os-btn-primary">
                  Write the First Entry
                </Link>
              </div>
            ) : (
              visiblePosts.map(({ post, author, commentCount }) => (
                <div key={post.id} className="p-3.5 hover:bg-[#f7fbff] flex gap-3 items-start">
                  <Link href={`/u/${author.username}`} className="shrink-0">
                    <Avatar src={author.avatarUrl} name={author.displayName} size={52} />
                  </Link>
                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <Link
                        href={`/blogs/${post.id}`}
                        className="font-bold text-[14.5px] text-[#003399]"
                      >
                        {post.title}
                      </Link>
                      <div className="flex items-center gap-1.5 text-[10.5px]">
                        <span className="bg-[#eef5fd] border border-[#b1d0f0] text-[#003399] px-1.5 py-0.5 font-bold">
                          {post.category}
                        </span>
                        {post.visibility !== "everyone" && (
                          <span className="bg-[#fff8e7] border border-[#ff9933] text-[#993d00] px-1.5 py-0.5 font-bold uppercase">
                            {post.visibility}
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="text-[11.5px] text-[#555] flex flex-wrap items-center gap-x-3 gap-y-0.5">
                      <span>
                        by{" "}
                        <Link href={`/u/${author.username}`} className="font-bold">
                          {author.displayName}
                        </Link>
                      </span>
                      <span>{formatClassicDate(post.createdAt)}</span>
                      <Link
                        href={`/blogs/${post.id}#comments`}
                        className="inline-flex items-center gap-1 font-bold"
                      >
                        <MessageSquare className="w-3 h-3 text-[#ff6600]" />
                        {Number(commentCount) || 0} comments
                      </Link>
                    </div>

                    {(post.currentlyListening || post.currentlyMood) && (
                      <div className="text-[11px] text-[#666] pt-0.5">
                        {post.currentlyListening && (
                          <span className="mr-3">
                            <strong>♪ Listening:</strong> {post.currentlyListening}
                          </span>
                        )}
                        {post.currentlyMood && (
                          <span>
                            <strong>Mood:</strong> {post.currentlyMood}
                          </span>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </AppShell>
  );
}
