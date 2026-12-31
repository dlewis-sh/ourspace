import React from "react";
import Link from "next/link";
import { and, count, desc, eq, gt, isNull, or } from "drizzle-orm";
import {
  Bell,
  BookOpen,
  Camera,
  Edit3,
  GripVertical,
  KeyRound,
  Mail,
  Megaphone,
  Music,
  Palette,
  Pin,
  Sparkles,
  User as UserIcon,
  Users,
} from "lucide-react";
import { db } from "@/db";
import {
  announcements,
  blogPosts,
  bulletins,
  friendships,
  groups,
  messages,
  profileComments,
  statusUpdates,
  users,
} from "@/db/schema";
import { requireUser } from "@/lib/auth";
import { formatClassicDate, formatRelativeTime, isUserOnline } from "@/lib/format";
import { buildProfileThemeCss } from "@/lib/css-sanitizer";
import { isCustomizedProfile, parseProfileTheme } from "@/lib/themes";
import { AppShell } from "@/components/AppShell";
import { Avatar } from "@/components/Avatar";
import { OnlineBadge } from "@/components/OnlineBadge";
import { ClassicHtml } from "@/components/ClassicHtml";
import { SparkleCursor } from "@/components/SparkleCursor";
import { MoodStatusForm } from "./MoodStatusForm";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const user = await requireUser();
  const now = Date.now();

  const [
    allMembers,
    recentStatuses,
    pendingFriendCountRes,
    pendingCommentCountRes,
    unreadMailCountRes,
    activeAnnouncements,
    recentBulletins,
    recentBlogs,
    recentGroups,
  ] = await Promise.all([
    db.select().from(users).orderBy(desc(users.lastActiveAt)),
    db
      .select({
        update: statusUpdates,
        author: {
          id: users.id,
          username: users.username,
          displayName: users.displayName,
          avatarUrl: users.avatarUrl,
          lastActiveAt: users.lastActiveAt,
        },
      })
      .from(statusUpdates)
      .innerJoin(users, eq(statusUpdates.userId, users.id))
      .orderBy(desc(statusUpdates.createdAt))
      .limit(15),
    db
      .select({ value: count() })
      .from(friendships)
      .where(and(eq(friendships.addresseeId, user.id), eq(friendships.status, "pending"))),
    db
      .select({ value: count() })
      .from(profileComments)
      .where(
        and(eq(profileComments.profileUserId, user.id), eq(profileComments.approved, false))
      ),
    db
      .select({ value: count() })
      .from(messages)
      .where(
        and(
          eq(messages.recipientId, user.id),
          eq(messages.isRead, false),
          eq(messages.deletedByRecipient, false)
        )
      ),
    db
      .select()
      .from(announcements)
      .where(eq(announcements.active, true))
      .orderBy(desc(announcements.updatedAt))
      .limit(1),
    db
      .select({
        bulletin: bulletins,
        authorName: users.displayName,
        authorUsername: users.username,
      })
      .from(bulletins)
      .innerJoin(users, eq(bulletins.authorUserId, users.id))
      .where(or(isNull(bulletins.expiresAt), gt(bulletins.expiresAt, now)))
      .orderBy(desc(bulletins.pinned), desc(bulletins.createdAt))
      .limit(5),
    db
      .select({
        post: blogPosts,
        authorName: users.displayName,
      })
      .from(blogPosts)
      .innerJoin(users, eq(blogPosts.authorUserId, users.id))
      .where(eq(blogPosts.visibility, "everyone"))
      .orderBy(desc(blogPosts.createdAt))
      .limit(4),
    db.select().from(groups).orderBy(desc(groups.createdAt)).limit(4),
  ]);

  const onlineMembers = allMembers.filter((m) => isUserOnline(m.lastActiveAt));
  const pendingFriendRequests = pendingFriendCountRes[0]?.value ?? 0;
  const pendingComments = pendingCommentCountRes[0]?.value ?? 0;
  const unreadMail = unreadMailCountRes[0]?.value ?? 0;
  const featuredAnnouncement = activeAnnouncements[0] ?? null;

  const userTheme = parseProfileTheme(user.themeJson);
  const hasCustomTheme = isCustomizedProfile(
    user.themeJson,
    user.customCss,
    user.customHtmlBanner,
    user.aboutMe
  );
  const showHomeTheme = hasCustomTheme && !user.plainViewDefault;
  const homeThemeCss = showHomeTheme
    ? buildProfileThemeCss(userTheme, user.customCss, "", ".profile-canvas")
    : "";

  return (
    <AppShell user={user} activeNav="home">
      {showHomeTheme && (
        <>
          <style dangerouslySetInnerHTML={{ __html: homeThemeCss }} />
          <SparkleCursor enabled={userTheme.sparkleCursor} style={userTheme.cursorTrailStyle} />
        </>
      )}

      <div className="profile-canvas space-y-4">
        {/* Pinned Family Announcement Banner */}
        {featuredAnnouncement && (
          <div className="os-alert-box p-3.5 flex flex-wrap items-start justify-between gap-2">
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1.5 font-bold text-[13.5px]">
                <Pin className="w-3.5 h-3.5 shrink-0" />
                <span>{featuredAnnouncement.title}</span>
              </div>
              <ClassicHtml
                html={featuredAnnouncement.body}
                className="text-[12.5px] opacity-90 mt-1"
              />
            </div>
            {user.role === "admin" && (
              <Link
                href="/admin/users#announcement"
                className="os-btn !py-1 !px-2 !text-[11px] shrink-0"
              >
                Edit Banner
              </Link>
            )}
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-start">
          {/* LEFT COLUMN — Iconic Hello Card, Live Alerts & Who's Online */}
          <div className="md:col-span-5 space-y-4">
            {/* Hello, [Name]! Box */}
            <div className="os-box">
              <div className="os-box-header flex items-center justify-between">
                <span>Hello, {user.displayName}!</span>
                <OnlineBadge compact />
              </div>
              <div className="p-3.5">
                <div className="flex gap-3.5 items-start">
                  <Link href={`/u/${user.username}`} className="shrink-0">
                    <Avatar src={user.avatarUrl} name={user.displayName} size={112} />
                  </Link>
                  <div className="flex-1 min-w-0 text-[12px] space-y-1">
                    <div className="font-bold text-[14px] truncate">{user.displayName}</div>
                    {user.headline && (
                      <div className="italic opacity-80 text-[11.5px]">
                        &ldquo;{user.headline}&rdquo;
                      </div>
                    )}
                    <div className="pt-1">
                      <strong>Mood:</strong> {user.moodEmoji} {user.moodText}
                    </div>
                    <div>
                      <strong>Last Login:</strong> {formatClassicDate(user.lastActiveAt)}
                    </div>
                    <div>
                      <strong>Profile Views:</strong> {user.profileViews}
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-1.5 mt-3 pt-3 border-t border-[#d5e8fb] text-[12px]">
                  <Link href={`/u/${user.username}`} className="os-btn justify-start">
                    <UserIcon className="w-3.5 h-3.5" />
                    View Profile
                  </Link>
                  <Link href="/settings/profile" className="os-btn justify-start">
                    <Edit3 className="w-3.5 h-3.5" />
                    Edit Profile
                  </Link>
                  <Link href="/settings/top-friends" className="os-btn justify-start">
                    <GripVertical className="w-3.5 h-3.5" />
                    Edit Top {user.topFriendsLimit}
                  </Link>
                  <Link href="/settings/music" className="os-btn justify-start">
                    <Music className="w-3.5 h-3.5" />
                    Profile Music
                  </Link>
                  <Link href="/settings/theme" className="os-btn justify-start">
                    <Palette className="w-3.5 h-3.5" />
                    Customize Theme
                  </Link>
                  <Link href="/layouts" className="os-btn justify-start">
                    <Sparkles className="w-3.5 h-3.5" />
                    Layout Gallery
                  </Link>
                  {user.role === "admin" ? (
                    <Link
                      href="/admin/invites"
                      className="os-btn os-btn-orange justify-start col-span-2"
                    >
                      <KeyRound className="w-3.5 h-3.5" />
                      Invite Friends &amp; Family
                    </Link>
                  ) : (
                    <Link href="/friends" className="os-btn justify-start col-span-2">
                      <Users className="w-3.5 h-3.5" />
                      My Friends &amp; Requests
                    </Link>
                  )}
                </div>
              </div>
            </div>

            {/* Iconic Orange-Bordered Live Notifications Box */}
            <div className="os-alert-box">
              <div className="os-orange-bar flex items-center gap-1.5">
                <Bell className="w-3.5 h-3.5" />
                My Alerts &amp; Notifications
              </div>
              <div className="p-3 text-[12px] space-y-2">
                {unreadMail > 0 && (
                  <div className="flex items-center justify-between bg-[#fff0d9] border border-[#ff9933] px-2.5 py-1.5">
                    <strong className="text-[#cc0000] inline-flex items-center gap-1">
                      <Mail className="w-3.5 h-3.5" />
                      {unreadMail} New Mail!
                    </strong>
                    <Link href="/mail" className="font-bold text-[11.5px]">
                      Read Inbox &raquo;
                    </Link>
                  </div>
                )}

                {pendingFriendRequests > 0 && (
                  <div className="flex items-center justify-between bg-[#fff0d9] border border-[#ff9933] px-2.5 py-1.5">
                    <strong className="text-[#cc0000]">
                      ★ {pendingFriendRequests} New Friend{" "}
                      {pendingFriendRequests === 1 ? "Request" : "Requests"}!
                    </strong>
                    <Link href="/friends" className="font-bold text-[11.5px]">
                      Review &raquo;
                    </Link>
                  </div>
                )}

                {pendingComments > 0 && (
                  <div className="flex items-center justify-between bg-[#fff0d9] border border-[#ff9933] px-2.5 py-1.5">
                    <strong className="text-[#cc0000]">
                      ★ {pendingComments} Comment{pendingComments === 1 ? "" : "s"} to Approve!
                    </strong>
                    <Link href={`/u/${user.username}#comments`} className="font-bold text-[11.5px]">
                      Approve &raquo;
                    </Link>
                  </div>
                )}

                <div className="flex items-center justify-between">
                  <span>
                    <strong className="text-[#cc5500]">Online Now:</strong> {onlineMembers.length}{" "}
                    {onlineMembers.length === 1 ? "member" : "members"} active
                  </span>
                  <Link href="/browse?online=1" className="font-bold text-[11px]">
                    See who &raquo;
                  </Link>
                </div>

                {user.role === "admin" && (
                  <div className="flex items-center justify-between pt-1.5 border-t border-[#f3d6b3]">
                    <span>
                      <strong className="text-[#003399]">Admin Tools:</strong> Invites, resets &amp;
                      banners
                    </span>
                    <Link href="/admin/users" className="font-bold text-[11px]">
                      Manage &raquo;
                    </Link>
                  </div>
                )}
              </div>
            </div>

            {/* Latest Bulletins Box */}
            <div className="os-box">
              <div className="os-box-header flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5">
                  <Megaphone className="w-3.5 h-3.5" />
                  Latest Bulletins
                </span>
                <Link href="/bulletins/new" className="text-[#fff2cc] text-[11px] font-bold">
                  + Post New
                </Link>
              </div>
              <div className="divide-y divide-[#d5e8fb]/40 text-[12px]">
                {recentBulletins.length === 0 ? (
                  <div className="p-3 opacity-75">
                    No bulletins yet.{" "}
                    <Link href="/bulletins/new" className="font-bold">
                      Post one!
                    </Link>
                  </div>
                ) : (
                  recentBulletins.map(({ bulletin, authorName, authorUsername }) => (
                    <div key={bulletin.id} className="p-2.5">
                      <Link
                        href={`/bulletins/${bulletin.id}`}
                        className="font-bold block truncate"
                      >
                        {bulletin.pinned ? "📌 " : ""}
                        {bulletin.title}
                      </Link>
                      <div className="text-[11px] opacity-75 mt-0.5 flex items-center justify-between">
                        <span>
                          by <Link href={`/u/${authorUsername}`}>{authorName}</Link>
                        </span>
                        <span>{formatRelativeTime(bulletin.createdAt)}</span>
                      </div>
                    </div>
                  ))
                )}
              </div>
              <div className="px-3 py-1.5 text-right border-t os-themed-divider text-[11.5px] font-bold">
                <Link href="/bulletins">View All Bulletins &raquo;</Link>
              </div>
            </div>

            {/* Who's Online Now! */}
            <div className="os-box">
              <div className="os-box-header flex items-center justify-between">
                <span>Who&rsquo;s Online Now ({onlineMembers.length})</span>
                <Link href="/browse" className="text-[#fff2cc] text-[11px] font-normal">
                  View All
                </Link>
              </div>
              <div className="p-3">
                {onlineMembers.length === 0 ? (
                  <p className="text-[12px] text-[#666] m-0">No one else is online right now.</p>
                ) : (
                  <div className="grid grid-cols-3 gap-2.5">
                    {onlineMembers.slice(0, 6).map((member) => (
                      <Link
                        key={member.id}
                        href={`/u/${member.username}`}
                        className="flex flex-col items-center text-center group"
                      >
                        <Avatar src={member.avatarUrl} name={member.displayName} size={68} />
                        <span className="text-[11px] font-bold mt-1 truncate max-w-full">
                          {member.displayName}
                        </span>
                        <span className="text-[10px] text-[#137a13] font-semibold">● Online</span>
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* RIGHT COLUMN — Mood/Status Updater, Friends Activity Stream & Roadmap */}
          <div className="md:col-span-7 space-y-4">
            {/* Classic Mood & Status Box */}
            <div className="os-box">
              <div className="os-orange-bar">Update Your Mood &amp; Status</div>
              <div className="p-3.5 os-themed-surface">
                <MoodStatusForm
                  currentMoodText={user.moodText}
                  currentMoodEmoji={user.moodEmoji}
                  currentStatus={user.statusText}
                />
              </div>
            </div>

            {/* Friends & Family Status Stream */}
            <div className="os-box">
              <div className="os-box-header flex items-center justify-between">
                <span>Friends &amp; Family Status Updates</span>
                <span className="text-[11px] font-normal text-[#d5e8fb]">
                  Chronological · Zero Algorithms
                </span>
              </div>
              <div className="divide-y divide-[#d5e8fb]/40">
                {recentStatuses.length === 0 ? (
                  <div className="p-4 text-[12px] opacity-75">
                    No status updates yet — post the first one above!
                  </div>
                ) : (
                  recentStatuses.map(({ update, author }) => (
                    <div key={update.id} className="p-3 flex gap-3 items-start">
                      <Link href={`/u/${author.username}`} className="shrink-0">
                        <Avatar src={author.avatarUrl} name={author.displayName} size={52} />
                      </Link>
                      <div className="flex-1 min-w-0">
                        <div className="flex flex-wrap items-center justify-between gap-1">
                          <div className="flex items-center gap-1.5">
                            <Link
                              href={`/u/${author.username}`}
                              className="font-bold text-[13px]"
                            >
                              {author.displayName}
                            </Link>
                            {isUserOnline(author.lastActiveAt) && <OnlineBadge compact />}
                          </div>
                          <span className="text-[11px] opacity-70">
                            {formatRelativeTime(update.createdAt)}
                          </span>
                        </div>
                        <p className="text-[12.5px] mt-1 mb-1 break-words">{update.content}</p>
                        {(update.moodEmoji || update.moodText) && (
                          <div className="text-[11px] opacity-80">
                            <strong>Mood:</strong> {update.moodEmoji} {update.moodText}
                          </div>
                        )}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Community Highlights: Latest Blogs, Photo Albums & Family Groups */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="os-box">
                <div className="os-orange-bar flex items-center justify-between">
                  <span className="inline-flex items-center gap-1">
                    <BookOpen className="w-3.5 h-3.5" />
                    Latest Blogs
                  </span>
                  <Link href="/blogs/new" className="text-[11px] font-bold">
                    + Write
                  </Link>
                </div>
                <div className="p-3 space-y-2 text-[12px]">
                  {recentBlogs.length === 0 ? (
                    <p className="text-[#666] m-0">
                      No blog entries yet.{" "}
                      <Link href="/blogs/new" className="font-bold">
                        Start a journal!
                      </Link>
                    </p>
                  ) : (
                    recentBlogs.map(({ post, authorName }) => (
                      <div key={post.id} className="border-b last:border-b-0 os-themed-divider pb-1.5 last:pb-0">
                        <Link href={`/blogs/${post.id}`} className="font-bold block truncate">
                          {post.title}
                        </Link>
                        <div className="text-[10.5px] opacity-75">
                          by {authorName} · {post.category}
                        </div>
                      </div>
                    ))
                  )}
                  <div className="pt-1 flex items-center justify-between text-[11px] font-bold">
                    <Link href="/blogs">All Blogs &raquo;</Link>
                    <Link href="/albums" className="inline-flex items-center gap-1">
                      <Camera className="w-3 h-3" />
                      Photo Albums &raquo;
                    </Link>
                  </div>
                </div>
              </div>

              <div className="os-box">
                <div className="os-box-header flex items-center justify-between">
                  <span className="inline-flex items-center gap-1">
                    <Users className="w-3.5 h-3.5" />
                    Family Groups
                  </span>
                  <Link href="/groups" className="text-[#fff2cc] text-[11px] font-bold">
                    View All
                  </Link>
                </div>
                <div className="p-3 space-y-2 text-[12px]">
                  {recentGroups.length === 0 ? (
                    <p className="text-[#666] m-0">
                      No groups yet.{" "}
                      <Link href="/groups" className="font-bold">
                        Create a group!
                      </Link>
                    </p>
                  ) : (
                    recentGroups.map((g) => (
                      <Link
                        key={g.id}
                        href={`/groups/${g.slug}`}
                        className="block border-b last:border-b-0 os-themed-divider pb-1.5 last:pb-0 hover:no-underline"
                      >
                        <div className="font-bold truncate">
                          {g.iconEmoji} {g.name}
                        </div>
                        <div className="text-[10.5px] opacity-75 truncate">{g.category}</div>
                      </Link>
                    ))
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
