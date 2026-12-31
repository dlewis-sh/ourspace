import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { and, asc, desc, eq, inArray, isNull, or, sql } from "drizzle-orm";
import {
  Check,
  Clock,
  Edit3,
  Eye,
  EyeOff,
  GripVertical,
  Heart,
  Mail,
  MessageSquare,
  Palette,
  Share2,
  Star,
  UserCheck,
  UserPlus,
  Users,
} from "lucide-react";
import { db } from "@/db";
import { blogPosts, friendships, profileComments, profileTracks, users } from "@/db/schema";
import { requireUser } from "@/lib/auth";
import { getRelationshipStatus, getTopFriendsForUser } from "@/lib/friends";
import { formatClassicDate, formatRelativeTime, isUserOnline } from "@/lib/format";
import { sanitizeClassicHtml } from "@/lib/sanitize";
import { buildProfileThemeCss, extractStyleBlocksFromHtml } from "@/lib/css-sanitizer";
import { isCustomizedProfile, parseProfileTheme } from "@/lib/themes";
import { AppShell } from "@/components/AppShell";
import { Avatar } from "@/components/Avatar";
import { OnlineBadge } from "@/components/OnlineBadge";
import { CopyUrlButton } from "@/components/CopyUrlButton";
import { ClassicHtml } from "@/components/ClassicHtml";
import { ProfileBlinkiesBar } from "@/components/ProfileBlinkiesBar";
import { ProfileMusicPlayer } from "@/components/ProfileMusicPlayer";
import { SparkleCursor } from "@/components/SparkleCursor";
import {
  ProfileCommentWall,
  type SerializedComment,
} from "@/components/ProfileCommentWall";
import {
  acceptFriendRequestAction,
  removeFriendOrRequestAction,
  sendFriendRequestAction,
} from "@/app/actions/friends";

export const dynamic = "force-dynamic";

const COMMENTS_PAGE_SIZE = 10;

export default async function ProfilePage({
  params,
  searchParams,
}: {
  params: Promise<{ username: string }>;
  searchParams: Promise<{ page?: string; plain?: string }>;
}) {
  const viewer = await requireUser();
  const { username: rawUsername } = await params;
  const { page: rawPage, plain: rawPlain } = await searchParams;
  const page = Math.max(1, Number(rawPage) || 1);
  const username = decodeURIComponent(rawUsername).toLowerCase();

  const [profile] = await db
    .select()
    .from(users)
    .where(eq(users.username, username))
    .limit(1);

  if (!profile) {
    notFound();
  }

  const isOwnProfile = viewer.id === profile.id;

  if (!isOwnProfile) {
    await db
      .update(users)
      .set({ profileViews: sql`${users.profileViews} + 1` })
      .where(eq(users.id, profile.id));
  }

  // Friendships + relationship with viewer + profile tracks + latest blog entries
  const [friendRows, relationship, topFriendRows, musicTracks, recentBlogs] = await Promise.all([
    db
      .select()
      .from(friendships)
      .where(
        and(
          eq(friendships.status, "accepted"),
          or(eq(friendships.requesterId, profile.id), eq(friendships.addresseeId, profile.id))
        )
      ),
    getRelationshipStatus(viewer.id, profile.id),
    getTopFriendsForUser(profile),
    db
      .select()
      .from(profileTracks)
      .where(eq(profileTracks.userId, profile.id))
      .orderBy(asc(profileTracks.position)),
    db
      .select()
      .from(blogPosts)
      .where(eq(blogPosts.authorUserId, profile.id))
      .orderBy(desc(blogPosts.createdAt))
      .limit(5),
  ]);

  const visibleRecentBlogs = recentBlogs
    .filter((b) => {
      if (isOwnProfile) return b.visibility !== "draft";
      if (b.visibility === "everyone") return true;
      if (b.visibility === "friends") return relationship.status === "friends";
      return false;
    })
    .slice(0, 3);

  // Load approved top-level wall comments (paginated)
  const allApprovedTopLevel = await db
    .select({
      comment: profileComments,
      author: {
        id: users.id,
        username: users.username,
        displayName: users.displayName,
        avatarUrl: users.avatarUrl,
      },
    })
    .from(profileComments)
    .innerJoin(users, eq(profileComments.authorUserId, users.id))
    .where(
      and(
        eq(profileComments.profileUserId, profile.id),
        eq(profileComments.approved, true),
        isNull(profileComments.parentId)
      )
    )
    .orderBy(desc(profileComments.createdAt));

  const totalTopLevelCount = allApprovedTopLevel.length;
  const pageSlice = allApprovedTopLevel.slice(
    (page - 1) * COMMENTS_PAGE_SIZE,
    page * COMMENTS_PAGE_SIZE
  );
  const parentIds = pageSlice.map((r) => r.comment.id);

  // Load approved replies for visible comments
  const replyRows =
    parentIds.length > 0
      ? await db
          .select({
            comment: profileComments,
            author: {
              id: users.id,
              username: users.username,
              displayName: users.displayName,
              avatarUrl: users.avatarUrl,
            },
          })
          .from(profileComments)
          .innerJoin(users, eq(profileComments.authorUserId, users.id))
          .where(
            and(
              inArray(profileComments.parentId, parentIds),
              eq(profileComments.approved, true)
            )
          )
          .orderBy(asc(profileComments.createdAt))
      : [];

  const repliesByParent = new Map<string, SerializedComment[]>();
  for (const r of replyRows) {
    const pid = r.comment.parentId;
    if (!pid) continue;
    const list = repliesByParent.get(pid) ?? [];
    list.push({
      id: r.comment.id,
      parentId: r.comment.parentId,
      bodyHtml: sanitizeClassicHtml(r.comment.body),
      stickerCode: r.comment.stickerCode,
      imageUrl: r.comment.imageUrl,
      approved: r.comment.approved,
      createdAt: r.comment.createdAt,
      createdLabel: formatRelativeTime(r.comment.createdAt),
      author: r.author,
      replies: [],
    });
    repliesByParent.set(pid, list);
  }

  const serializedComments: SerializedComment[] = pageSlice.map((r) => ({
    id: r.comment.id,
    parentId: null,
    bodyHtml: sanitizeClassicHtml(r.comment.body),
    stickerCode: r.comment.stickerCode,
    imageUrl: r.comment.imageUrl,
    approved: r.comment.approved,
    createdAt: r.comment.createdAt,
    createdLabel: formatRelativeTime(r.comment.createdAt),
    author: r.author,
    replies: repliesByParent.get(r.comment.id) ?? [],
  }));

  // Load pending comments if viewing own profile
  const pendingRows = isOwnProfile
    ? await db
        .select({
          comment: profileComments,
          author: {
            id: users.id,
            username: users.username,
            displayName: users.displayName,
            avatarUrl: users.avatarUrl,
          },
        })
        .from(profileComments)
        .innerJoin(users, eq(profileComments.authorUserId, users.id))
        .where(
          and(
            eq(profileComments.profileUserId, profile.id),
            eq(profileComments.approved, false)
          )
        )
        .orderBy(desc(profileComments.createdAt))
    : [];

  const serializedPending: SerializedComment[] = pendingRows.map((r) => ({
    id: r.comment.id,
    parentId: r.comment.parentId,
    bodyHtml: sanitizeClassicHtml(r.comment.body),
    stickerCode: r.comment.stickerCode,
    imageUrl: r.comment.imageUrl,
    approved: false,
    createdAt: r.comment.createdAt,
    createdLabel: formatRelativeTime(r.comment.createdAt),
    author: r.author,
    replies: [],
  }));

  const online = isUserOnline(profile.lastActiveAt);

  // Extract classic `<style>` tags pasted inside About Me (2006 MySpace trick!)
  const { cleanedHtml: aboutMeClean, extractedCss: aboutMeStyleCss } =
    extractStyleBlocksFromHtml(profile.aboutMe);

  const profileTheme = parseProfileTheme(profile.themeJson);
  const hasCustomTheme = isCustomizedProfile(
    profile.themeJson,
    profile.customCss,
    profile.customHtmlBanner,
    profile.aboutMe
  );

  // Plain View safety escape hatch: explicit query param overrides viewer's global preference
  const plainViewActive =
    rawPlain === "1" ? true : rawPlain === "0" ? false : viewer.plainViewDefault;
  const showCustomTheme = hasCustomTheme && !plainViewActive;
  const scopedThemeCss = showCustomTheme
    ? buildProfileThemeCss(profileTheme, profile.customCss, aboutMeStyleCss, ".profile-canvas")
    : "";

  const interestRows = [
    { label: "General", value: profile.interestsGeneral },
    { label: "Music", value: profile.interestsMusic },
    { label: "Movies", value: profile.interestsMovies },
    { label: "Television", value: profile.interestsTelevision },
    { label: "Books", value: profile.interestsBooks },
    { label: "Heroes", value: profile.interestsHeroes },
  ];

  const detailRows = [
    { label: "Status:", value: profile.detailsStatus },
    { label: "Here for:", value: profile.detailsHereFor },
    { label: "Hometown:", value: profile.detailsHometown },
    { label: "Zodiac Sign:", value: profile.detailsZodiac },
    { label: "Occupation:", value: profile.detailsOccupation },
    { label: "Member Since:", value: formatClassicDate(profile.createdAt) },
  ].filter((r) => r.value.trim().length > 0);

  return (
    <AppShell user={viewer} activeNav={isOwnProfile ? "profile" : undefined}>
      {/* Compact Theme & Plain View Safety Bar */}
      {(hasCustomTheme || isOwnProfile) && (
        <div className="mb-3 px-2.5 py-1.5 bg-[#f4f8fd] border border-[#b1d0f0] flex flex-wrap items-center justify-between gap-2 text-[11.5px]">
          <div className="flex items-center gap-2 text-[#003399]">
            <Palette className="w-3.5 h-3.5 text-[#ff6600]" />
            {hasCustomTheme ? (
              plainViewActive ? (
                <span>
                  <strong>Plain View Active</strong> — custom theme hidden for easy reading.
                </span>
              ) : (
                <span>
                  Viewing <strong>{profile.displayName}&rsquo;s</strong> custom theme
                </span>
              )
            ) : (
              <span>Using Classic 2006 Blue layout</span>
            )}
          </div>
          <div className="flex items-center gap-2">
            {hasCustomTheme && (
              <Link
                href={`/u/${profile.username}?plain=${plainViewActive ? "0" : "1"}`}
                className="os-btn !py-0.5 !px-2 !text-[11px]"
              >
                {plainViewActive ? (
                  <>
                    <Eye className="w-3 h-3" />
                    Show Custom Theme
                  </>
                ) : (
                  <>
                    <EyeOff className="w-3 h-3" />
                    Plain View
                  </>
                )}
              </Link>
            )}
            {isOwnProfile && (
              <Link
                href="/settings/theme"
                className="os-btn os-btn-orange !py-0.5 !px-2 !text-[11px]"
              >
                <Palette className="w-3 h-3" />
                Customize Theme
              </Link>
            )}
          </div>
        </div>
      )}

      {showCustomTheme && (
        <>
          <style dangerouslySetInnerHTML={{ __html: scopedThemeCss }} />
          <SparkleCursor enabled={profileTheme.sparkleCursor} style={profileTheme.cursorTrailStyle} />
        </>
      )}

      {/* .profile-canvas scopes Phase 4 custom themes & CSS safely */}
      <div className="profile-canvas space-y-4">
        {showCustomTheme && profile.customHtmlBanner.trim() && (
          <div className="os-box p-2.5">
            <ClassicHtml html={profile.customHtmlBanner} />
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-start">
        {/* ================= LEFT COLUMN (Classic ~40%) ================= */}
        <div className="md:col-span-5 space-y-4">
          {/* Identity & Photo Block */}
          <div className="space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <h1 className="text-[20px] font-bold text-[#000000] m-0 leading-tight">
                  {profile.displayName}
                </h1>
                {profile.isDefaultFriend && (
                  <span
                    title="Network Founder — Everyone's First Friend!"
                    className="inline-flex items-center gap-0.5 bg-[#ffcc99] border border-[#ff9933] text-[#993d00] px-1.5 py-0.5 text-[10px] font-bold uppercase"
                  >
                    <Star className="w-2.5 h-2.5 fill-current" />
                    Founder
                  </span>
                )}
              </div>
              {isOwnProfile && (
                <Link href="/settings/profile" className="os-btn !py-1 !px-2 !text-[11px]">
                  <Edit3 className="w-3 h-3" />
                  Edit Profile
                </Link>
              )}
            </div>

            {showCustomTheme && <ProfileBlinkiesBar badgeIds={profileTheme.badges} />}

            <div className="flex flex-col sm:flex-row md:flex-row gap-3.5 items-start">
              <div className="shrink-0">
                <Avatar src={profile.avatarUrl} name={profile.displayName} size={156} />
                <div className="text-[11px] mt-1.5 flex items-center gap-2">
                  <span className="opacity-75">View My:</span>
                  <Link href={`/albums?user=${profile.username}`} className="font-bold">
                    Pics
                  </Link>
                  <span className="opacity-50">|</span>
                  <Link href={`/blogs?user=${profile.username}`} className="font-bold">
                    Blog
                  </Link>
                </div>
              </div>

              <div className="text-[12px] space-y-1.5 min-w-0 flex-1 overflow-hidden">
                {profile.headline && (
                  <div className="overflow-hidden max-w-full">
                    <div
                      className={
                        showCustomTheme && profileTheme.marqueeHeadline
                          ? "os-marquee italic font-semibold"
                          : "italic font-semibold"
                      }
                    >
                      &ldquo;{profile.headline}&rdquo;
                    </div>
                  </div>
                )}

                <div className="space-y-0.5 pt-1">
                  {profile.gender && <div>{profile.gender}</div>}
                  {profile.age && <div>{profile.age} years old</div>}
                  {profile.location && <div>{profile.location}</div>}
                </div>

                <div className="pt-1">
                  {online ? (
                    <OnlineBadge />
                  ) : (
                    <span className="text-[11px] text-[#666]">
                      Last Login: {formatClassicDate(profile.lastActiveAt)}
                    </span>
                  )}
                </div>

                <div className="pt-1 text-[11.5px]">
                  <strong>Mood:</strong> {profile.moodEmoji} {profile.moodText}
                </div>
              </div>
            </div>
          </div>

          {/* Contacting [Name] Classic Box — Live Friend Actions! */}
          <div className="os-box">
            <div className="os-box-header">Contacting {profile.displayName}</div>
            <div className="p-2.5 grid grid-cols-2 gap-x-3 gap-y-2 text-[11.5px] font-bold">
              {isOwnProfile ? (
                <Link href="/mail" className="inline-flex items-center gap-1.5">
                  <Mail className="w-3.5 h-3.5 text-[#ff6600]" />
                  Check My Mail
                </Link>
              ) : (
                <Link
                  href={`/mail/compose?to=${profile.username}`}
                  className="inline-flex items-center gap-1.5"
                >
                  <Mail className="w-3.5 h-3.5 text-[#ff6600]" />
                  Send Message
                </Link>
              )}

              {/* Dynamic Friend Action */}
              {relationship.status === "self" ? (
                <Link href="/friends" className="inline-flex items-center gap-1.5">
                  <Users className="w-3.5 h-3.5 text-[#003399]" />
                  Manage Friends
                </Link>
              ) : relationship.status === "friends" ? (
                <form action={removeFriendOrRequestAction}>
                  <input type="hidden" name="targetUserId" value={profile.id} />
                  <input type="hidden" name="targetUsername" value={profile.username} />
                  <button
                    type="submit"
                    className="inline-flex items-center gap-1.5 text-[#137a13] hover:text-[#cc0000] bg-transparent border-0 p-0 font-bold text-[11.5px] cursor-pointer"
                    title="Click to remove from friends"
                  >
                    <UserCheck className="w-3.5 h-3.5" />
                    Friends (Remove)
                  </button>
                </form>
              ) : relationship.status === "outgoing_pending" ? (
                <form action={removeFriendOrRequestAction}>
                  <input type="hidden" name="targetUserId" value={profile.id} />
                  <input type="hidden" name="targetUsername" value={profile.username} />
                  <button
                    type="submit"
                    className="inline-flex items-center gap-1.5 text-[#cc5500] hover:underline bg-transparent border-0 p-0 font-bold text-[11.5px] cursor-pointer"
                    title="Click to cancel friend request"
                  >
                    <Clock className="w-3.5 h-3.5" />
                    Request Sent
                  </button>
                </form>
              ) : relationship.status === "incoming_pending" ? (
                <form action={acceptFriendRequestAction}>
                  <input
                    type="hidden"
                    name="friendshipId"
                    value={relationship.friendshipId || ""}
                  />
                  <input type="hidden" name="targetUsername" value={profile.username} />
                  <button
                    type="submit"
                    className="inline-flex items-center gap-1.5 text-[#137a13] hover:underline bg-transparent border-0 p-0 font-bold text-[11.5px] cursor-pointer"
                  >
                    <Check className="w-3.5 h-3.5" />
                    Accept Request
                  </button>
                </form>
              ) : (
                <form action={sendFriendRequestAction}>
                  <input type="hidden" name="targetUserId" value={profile.id} />
                  <input type="hidden" name="targetUsername" value={profile.username} />
                  <button
                    type="submit"
                    className="inline-flex items-center gap-1.5 text-[#003399] hover:text-[#cc0000] hover:underline bg-transparent border-0 p-0 font-bold text-[11.5px] cursor-pointer"
                  >
                    <UserPlus className="w-3.5 h-3.5 text-[#ff6600]" />
                    Add to Friends
                  </button>
                </form>
              )}

              <a href="#comments" className="inline-flex items-center gap-1.5">
                <MessageSquare className="w-3.5 h-3.5 text-[#ff6600]" />
                Leave Comment
              </a>

              <Link href="/settings/top-friends" className="inline-flex items-center gap-1.5">
                <Heart className="w-3.5 h-3.5 text-[#cc0066]" />
                {isOwnProfile ? "Edit Top Friends" : "Manage My Top 8"}
              </Link>

              <Link href="/bulletins" className="inline-flex items-center gap-1.5">
                <Share2 className="w-3.5 h-3.5 text-[#336699]" />
                View Bulletins
              </Link>

              <Link href="/browse" className="inline-flex items-center gap-1.5">
                <Users className="w-3.5 h-3.5 text-[#336699]" />
                Browse Family
              </Link>
            </div>
          </div>

          {/* OurSpace URL Box */}
          <div className="os-box p-2.5 flex items-center justify-between gap-2">
            <div className="min-w-0">
              <div className="text-[11px] font-bold">OurSpace URL:</div>
              <div className="text-[11.5px] font-mono opacity-85 truncate">
                /u/{profile.username}
              </div>
            </div>
            <CopyUrlButton relativePath={`/u/${profile.username}`} label="Copy URL" />
          </div>

          {/* Retro Flash-Era Profile Music Player */}
          <ProfileMusicPlayer
            profileDisplayName={profile.displayName}
            tracks={musicTracks}
            isOwnProfile={isOwnProfile}
            viewerAutoplay={viewer.autoplayProfileMusic}
          />

          {/* Classic Two-Tone Interests Table */}
          <div className="os-box">
            <div className="os-box-header">{profile.displayName}&rsquo;s Interests</div>
            <div className="p-1">
              <table className="os-classic-table">
                <tbody>
                  {interestRows.map((row) => (
                    <tr key={row.label}>
                      <th>{row.label}</th>
                      <td className="whitespace-pre-line">
                        {row.value.trim() || (
                          <span className="text-[#667a94] italic">Not listed yet</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Classic Two-Tone Details Table */}
          <div className="os-box">
            <div className="os-box-header">{profile.displayName}&rsquo;s Details</div>
            <div className="p-1">
              <table className="os-classic-table">
                <tbody>
                  {detailRows.map((row) => (
                    <tr key={row.label}>
                      <th>{row.label}</th>
                      <td>{row.value}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* ================= RIGHT COLUMN (Classic ~60%) ================= */}
        <div className="md:col-span-7 space-y-4">
          {/* Iconic Extended Network Banner */}
          <div className="os-extended-banner">
            {isOwnProfile ? (
              <span>Welcome to your OurSpace profile!</span>
            ) : relationship.status === "friends" ? (
              <span>{profile.displayName} is in your friends list!</span>
            ) : (
              <span>{profile.displayName} is in your extended network</span>
            )}
          </div>

          {/* Current Status Strip */}
          {profile.statusText && (
            <div className="os-alert-box px-3.5 py-2.5 text-[12.5px]">
              <strong className="text-[#cc5500]">{profile.displayName} is:</strong>{" "}
              <span>{profile.statusText}</span>
            </div>
          )}

          {/* Classic MySpace Latest Blog Entries Block */}
          <div className="px-1 space-y-1.5 text-[12.5px]">
            <div className="font-bold">
              {profile.displayName}&rsquo;s Latest Blog Entry{" "}
              <span className="font-normal text-[11.5px]">
                [
                <Link href={`/blogs?user=${profile.username}`} className="font-semibold">
                  View All Blog Entries
                </Link>
                ]
              </span>
            </div>
            {visibleRecentBlogs.length === 0 ? (
              <div className="text-[11.5px] opacity-75 italic">
                No blog entries yet.{" "}
                {isOwnProfile && (
                  <Link href="/blogs/new" className="not-italic font-bold">
                    Write your first entry &raquo;
                  </Link>
                )}
              </div>
            ) : (
              <ul className="m-0 pl-0 list-none space-y-1">
                {visibleRecentBlogs.map((b) => (
                  <li key={b.id} className="text-[12px]">
                    <span className="font-semibold">{b.title}</span>{" "}
                    <span className="opacity-70 text-[11px]">({b.category})</span>{" "}
                    (
                    <Link href={`/blogs/${b.id}`} className="font-bold">
                      view more
                    </Link>
                    )
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* Blurbs: About Me & Who I'd Like to Meet (Safe Classic HTML!) */}
          <div className="space-y-3">
            <div className="os-orange-bar">{profile.displayName}&rsquo;s Blurbs</div>
            <div className="px-2 space-y-4 text-[12.5px]">
              <div>
                <h2 className="text-[13px] font-bold text-[#ff6600] m-0 mb-1">About me:</h2>
                {aboutMeClean.trim() ? (
                  <ClassicHtml html={aboutMeClean} />
                ) : (
                  <p className="m-0 opacity-70 italic">
                    {isOwnProfile
                      ? "You haven't written an About Me yet. Click 'Edit Profile' to tell friends & family what you're up to!"
                      : `${profile.displayName} hasn't written an About Me yet.`}
                  </p>
                )}
              </div>

              <div>
                <h2 className="text-[13px] font-bold text-[#ff6600] m-0 mb-1">
                  Who I&rsquo;d like to meet:
                </h2>
                {profile.whoIdLikeToMeet.trim() ? (
                  <ClassicHtml html={profile.whoIdLikeToMeet} />
                ) : (
                  <p className="m-0 opacity-70 italic">
                    Friends, family, and fellow 2006 nostalgia lovers!
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Friend Space / Configurable Top 4 / 8 / 12 / 16 */}
          <div className="space-y-2.5 pt-2">
            <div className="os-orange-bar flex items-center justify-between">
              <span>{profile.displayName}&rsquo;s Friend Space</span>
              <div className="flex items-center gap-2">
                <span className="text-[11px] font-normal text-[#993d00]">
                  Top {profile.topFriendsLimit}
                </span>
                {isOwnProfile && (
                  <Link
                    href="/settings/top-friends"
                    className="inline-flex items-center gap-0.5 text-[11px] text-[#003399] font-bold hover:underline"
                  >
                    <GripVertical className="w-3 h-3" />
                    Edit
                  </Link>
                )}
              </div>
            </div>

            <div className="px-2 space-y-3">
              <div className="text-[12.5px] font-bold">
                {profile.displayName} has{" "}
                <span className="text-[#cc0000]">{friendRows.length}</span>{" "}
                {friendRows.length === 1 ? "friend" : "friends"}.
              </div>

              {topFriendRows.length === 0 ? (
                <p className="text-[12px] text-[#666] italic m-0">
                  No friends in Top {profile.topFriendsLimit} yet.{" "}
                  {isOwnProfile && (
                    <Link href="/settings/top-friends" className="font-bold not-italic">
                      Pick your Top Friends &raquo;
                    </Link>
                  )}
                </p>
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {topFriendRows.map(({ friend }) => {
                    const friendOnline = isUserOnline(friend.lastActiveAt);
                    return (
                      <Link
                        key={friend.id}
                        href={`/u/${friend.username}`}
                        className="flex flex-col items-center text-center group"
                      >
                        <span className="text-[11.5px] font-bold mb-1 truncate max-w-full">
                          {friend.displayName}
                        </span>
                        <Avatar src={friend.avatarUrl} name={friend.displayName} size={96} />
                        {friendOnline && (
                          <span className="mt-1">
                            <OnlineBadge compact />
                          </span>
                        )}
                      </Link>
                    );
                  })}
                </div>
              )}

              <div className="text-right text-[12px] font-bold">
                <Link href="/browse" className="text-[#cc0000]">
                  View All Friends &amp; Family &raquo;
                </Link>
              </div>
            </div>
          </div>

          {/* Classic Threaded Friends Comments Wall */}
          <ProfileCommentWall
            profileUserId={profile.id}
            profileUsername={profile.username}
            profileDisplayName={profile.displayName}
            viewerId={viewer.id}
            viewerIsAdmin={viewer.role === "admin"}
            isOwnProfile={isOwnProfile}
            requireApproval={profile.requireCommentApproval}
            totalTopLevelCount={totalTopLevelCount}
            page={page}
            pageSize={COMMENTS_PAGE_SIZE}
            comments={serializedComments}
            pendingComments={serializedPending}
          />
        </div>
        </div>
      </div>
    </AppShell>
  );
}
