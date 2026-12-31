import { sqliteTable, text, integer, uniqueIndex, index } from "drizzle-orm/sqlite-core";

export const users = sqliteTable("users", {
  id: text("id").primaryKey(),
  username: text("username").notNull().unique(),
  email: text("email").notNull().unique(),
  passwordHash: text("password_hash").notNull().default(""),
  role: text("role", { enum: ["admin", "member"] }).notNull().default("member"),
  displayName: text("display_name").notNull(),
  headline: text("headline").notNull().default(""),
  avatarUrl: text("avatar_url").notNull().default(""),
  gender: text("gender").notNull().default(""),
  age: text("age").notNull().default(""),
  location: text("location").notNull().default(""),
  moodText: text("mood_text").notNull().default("nostalgic"),
  moodEmoji: text("mood_emoji").notNull().default("✨"),
  statusText: text("status_text").notNull().default(""),
  aboutMe: text("about_me").notNull().default(""),
  whoIdLikeToMeet: text("who_id_like_to_meet").notNull().default(""),
  interestsGeneral: text("interests_general").notNull().default(""),
  interestsMusic: text("interests_music").notNull().default(""),
  interestsMovies: text("interests_movies").notNull().default(""),
  interestsTelevision: text("interests_television").notNull().default(""),
  interestsBooks: text("interests_books").notNull().default(""),
  interestsHeroes: text("interests_heroes").notNull().default(""),
  detailsStatus: text("details_status").notNull().default(""),
  detailsHereFor: text("details_here_for").notNull().default("Friends & Family"),
  detailsHometown: text("details_hometown").notNull().default(""),
  detailsZodiac: text("details_zodiac").notNull().default(""),
  detailsOccupation: text("details_occupation").notNull().default(""),
  isDefaultFriend: integer("is_default_friend", { mode: "boolean" }).notNull().default(false),
  topFriendsLimit: integer("top_friends_limit").notNull().default(8),
  requireCommentApproval: integer("require_comment_approval", { mode: "boolean" })
    .notNull()
    .default(false),
  autoplayProfileMusic: integer("autoplay_profile_music", { mode: "boolean" })
    .notNull()
    .default(false),
  themeJson: text("theme_json").notNull().default(""),
  customCss: text("custom_css").notNull().default(""),
  customHtmlBanner: text("custom_html_banner").notNull().default(""),
  plainViewDefault: integer("plain_view_default", { mode: "boolean" })
    .notNull()
    .default(false),
  profileViews: integer("profile_views").notNull().default(1),
  lastActiveAt: integer("last_active_at").notNull(),
  createdAt: integer("created_at").notNull(),
});

export const sessions = sqliteTable(
  "sessions",
  {
    id: text("id").primaryKey(),
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    tokenHash: text("token_hash").notNull().unique(),
    expiresAt: integer("expires_at").notNull(),
    createdAt: integer("created_at").notNull(),
  },
  (table) => [index("sessions_user_id_idx").on(table.userId)]
);

export const invites = sqliteTable(
  "invites",
  {
    id: text("id").primaryKey(),
    code: text("code").notNull().unique(),
    label: text("label").notNull().default(""),
    createdByUserId: text("created_by_user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    maxUses: integer("max_uses"), // null = unlimited
    usesCount: integer("uses_count").notNull().default(0),
    revoked: integer("revoked", { mode: "boolean" }).notNull().default(false),
    expiresAt: integer("expires_at"), // null = never expires
    createdAt: integer("created_at").notNull(),
  },
  (table) => [index("invites_code_idx").on(table.code)]
);

export const friendships = sqliteTable(
  "friendships",
  {
    id: text("id").primaryKey(),
    requesterId: text("requester_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    addresseeId: text("addressee_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    status: text("status", { enum: ["pending", "accepted"] }).notNull().default("accepted"),
    createdAt: integer("created_at").notNull(),
  },
  (table) => [
    uniqueIndex("friendships_pair_idx").on(table.requesterId, table.addresseeId),
    index("friendships_addressee_idx").on(table.addresseeId),
  ]
);

export const topFriends = sqliteTable(
  "top_friends",
  {
    id: text("id").primaryKey(),
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    friendId: text("friend_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    position: integer("position").notNull(),
  },
  (table) => [
    uniqueIndex("top_friends_user_friend_idx").on(table.userId, table.friendId),
    index("top_friends_user_pos_idx").on(table.userId, table.position),
  ]
);

export const statusUpdates = sqliteTable(
  "status_updates",
  {
    id: text("id").primaryKey(),
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    content: text("content").notNull(),
    moodText: text("mood_text").notNull().default(""),
    moodEmoji: text("mood_emoji").notNull().default(""),
    createdAt: integer("created_at").notNull(),
  },
  (table) => [index("status_updates_created_idx").on(table.createdAt)]
);

/* ================= PHASE 2 TABLES ================= */

export const profileComments = sqliteTable(
  "profile_comments",
  {
    id: text("id").primaryKey(),
    profileUserId: text("profile_user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    authorUserId: text("author_user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    parentId: text("parent_id"), // nullable self-reference for threaded replies
    body: text("body").notNull().default(""),
    stickerCode: text("sticker_code").notNull().default(""),
    imageUrl: text("image_url").notNull().default(""),
    approved: integer("approved", { mode: "boolean" }).notNull().default(true),
    createdAt: integer("created_at").notNull(),
  },
  (table) => [
    index("profile_comments_profile_idx").on(table.profileUserId, table.createdAt),
    index("profile_comments_parent_idx").on(table.parentId),
  ]
);

export const bulletins = sqliteTable(
  "bulletins",
  {
    id: text("id").primaryKey(),
    authorUserId: text("author_user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    title: text("title").notNull(),
    body: text("body").notNull(),
    pinned: integer("pinned", { mode: "boolean" }).notNull().default(false),
    expiresAt: integer("expires_at"), // null = never expires
    createdAt: integer("created_at").notNull(),
  },
  (table) => [index("bulletins_created_idx").on(table.createdAt)]
);

export const bulletinComments = sqliteTable(
  "bulletin_comments",
  {
    id: text("id").primaryKey(),
    bulletinId: text("bulletin_id")
      .notNull()
      .references(() => bulletins.id, { onDelete: "cascade" }),
    authorUserId: text("author_user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    parentId: text("parent_id"),
    body: text("body").notNull(),
    createdAt: integer("created_at").notNull(),
  },
  (table) => [
    index("bulletin_comments_bulletin_idx").on(table.bulletinId, table.createdAt),
    index("bulletin_comments_parent_idx").on(table.parentId),
  ]
);

export const announcements = sqliteTable("announcements", {
  id: text("id").primaryKey(),
  title: text("title").notNull(),
  body: text("body").notNull(),
  active: integer("active", { mode: "boolean" }).notNull().default(true),
  createdByUserId: text("created_by_user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  updatedAt: integer("updated_at").notNull(),
  createdAt: integer("created_at").notNull(),
});

export const passwordResets = sqliteTable(
  "password_resets",
  {
    id: text("id").primaryKey(),
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    tokenHash: text("token_hash").notNull().unique(),
    createdByUserId: text("created_by_user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    expiresAt: integer("expires_at").notNull(),
    usedAt: integer("used_at"),
    createdAt: integer("created_at").notNull(),
  },
  (table) => [index("password_resets_user_idx").on(table.userId)]
);

export const oauthAccounts = sqliteTable(
  "oauth_accounts",
  {
    id: text("id").primaryKey(),
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    provider: text("provider", { enum: ["google", "github", "discord"] }).notNull(),
    providerAccountId: text("provider_account_id").notNull(),
    providerEmail: text("provider_email").notNull().default(""),
    createdAt: integer("created_at").notNull(),
  },
  (table) => [
    uniqueIndex("oauth_provider_account_idx").on(table.provider, table.providerAccountId),
    index("oauth_user_idx").on(table.userId),
  ]
);

/* ================= PHASE 3 TABLES ================= */

export const profileTracks = sqliteTable(
  "profile_tracks",
  {
    id: text("id").primaryKey(),
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    sourceType: text("source_type", {
      enum: ["preview", "upload", "youtube", "spotify", "soundcloud"],
    }).notNull(),
    title: text("title").notNull(),
    artist: text("artist").notNull().default(""),
    audioUrl: text("audio_url").notNull().default(""),
    embedUrl: text("embed_url").notNull().default(""),
    sourceUrl: text("source_url").notNull().default(""),
    coverUrl: text("cover_url").notNull().default(""),
    position: integer("position").notNull().default(1),
    createdAt: integer("created_at").notNull(),
  },
  (table) => [index("profile_tracks_user_pos_idx").on(table.userId, table.position)]
);

/* ================= PHASE 4 TABLES ================= */

export const sharedLayouts = sqliteTable(
  "shared_layouts",
  {
    id: text("id").primaryKey(),
    authorUserId: text("author_user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    title: text("title").notNull(),
    description: text("description").notNull().default(""),
    themeJson: text("theme_json").notNull().default(""),
    customCss: text("custom_css").notNull().default(""),
    customHtmlBanner: text("custom_html_banner").notNull().default(""),
    usesCount: integer("uses_count").notNull().default(0),
    createdAt: integer("created_at").notNull(),
    updatedAt: integer("updated_at").notNull(),
  },
  (table) => [index("shared_layouts_created_idx").on(table.createdAt)]
);

export const layoutComments = sqliteTable(
  "layout_comments",
  {
    id: text("id").primaryKey(),
    layoutId: text("layout_id")
      .notNull()
      .references(() => sharedLayouts.id, { onDelete: "cascade" }),
    authorUserId: text("author_user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    body: text("body").notNull(),
    createdAt: integer("created_at").notNull(),
  },
  (table) => [index("layout_comments_layout_idx").on(table.layoutId, table.createdAt)]
);

/* ================= PHASE 5 TABLES ================= */

export const photoAlbums = sqliteTable(
  "photo_albums",
  {
    id: text("id").primaryKey(),
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    title: text("title").notNull(),
    description: text("description").notNull().default(""),
    coverPhotoUrl: text("cover_photo_url").notNull().default(""),
    createdAt: integer("created_at").notNull(),
    updatedAt: integer("updated_at").notNull(),
  },
  (table) => [index("photo_albums_user_idx").on(table.userId, table.updatedAt)]
);

export const photos = sqliteTable(
  "photos",
  {
    id: text("id").primaryKey(),
    albumId: text("album_id")
      .notNull()
      .references(() => photoAlbums.id, { onDelete: "cascade" }),
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    imageUrl: text("image_url").notNull(),
    caption: text("caption").notNull().default(""),
    createdAt: integer("created_at").notNull(),
  },
  (table) => [index("photos_album_idx").on(table.albumId, table.createdAt)]
);

export const photoComments = sqliteTable(
  "photo_comments",
  {
    id: text("id").primaryKey(),
    photoId: text("photo_id")
      .notNull()
      .references(() => photos.id, { onDelete: "cascade" }),
    authorUserId: text("author_user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    parentId: text("parent_id"),
    body: text("body").notNull(),
    createdAt: integer("created_at").notNull(),
  },
  (table) => [index("photo_comments_photo_idx").on(table.photoId, table.createdAt)]
);

export const blogPosts = sqliteTable(
  "blog_posts",
  {
    id: text("id").primaryKey(),
    authorUserId: text("author_user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    title: text("title").notNull(),
    category: text("category").notNull().default("Life Updates"),
    bodyHtml: text("body_html").notNull(),
    currentlyListening: text("currently_listening").notNull().default(""),
    currentlyMood: text("currently_mood").notNull().default(""),
    currentlyDrinking: text("currently_drinking").notNull().default(""),
    visibility: text("visibility", { enum: ["everyone", "friends", "draft"] })
      .notNull()
      .default("everyone"),
    createdAt: integer("created_at").notNull(),
    updatedAt: integer("updated_at").notNull(),
  },
  (table) => [
    index("blog_posts_author_idx").on(table.authorUserId, table.createdAt),
    index("blog_posts_category_idx").on(table.category, table.createdAt),
  ]
);

export const blogComments = sqliteTable(
  "blog_comments",
  {
    id: text("id").primaryKey(),
    postId: text("post_id")
      .notNull()
      .references(() => blogPosts.id, { onDelete: "cascade" }),
    authorUserId: text("author_user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    parentId: text("parent_id"),
    body: text("body").notNull(),
    createdAt: integer("created_at").notNull(),
  },
  (table) => [index("blog_comments_post_idx").on(table.postId, table.createdAt)]
);

export const groups = sqliteTable(
  "groups",
  {
    id: text("id").primaryKey(),
    slug: text("slug").notNull().unique(),
    name: text("name").notNull(),
    description: text("description").notNull().default(""),
    category: text("category").notNull().default("Family & Friends"),
    iconEmoji: text("icon_emoji").notNull().default("🏡"),
    createdByUserId: text("created_by_user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    createdAt: integer("created_at").notNull(),
  },
  (table) => [index("groups_slug_idx").on(table.slug)]
);

export const groupMembers = sqliteTable(
  "group_members",
  {
    id: text("id").primaryKey(),
    groupId: text("group_id")
      .notNull()
      .references(() => groups.id, { onDelete: "cascade" }),
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    role: text("role", { enum: ["owner", "member"] }).notNull().default("member"),
    joinedAt: integer("joined_at").notNull(),
  },
  (table) => [uniqueIndex("group_members_pair_idx").on(table.groupId, table.userId)]
);

export const groupPosts = sqliteTable(
  "group_posts",
  {
    id: text("id").primaryKey(),
    groupId: text("group_id")
      .notNull()
      .references(() => groups.id, { onDelete: "cascade" }),
    authorUserId: text("author_user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    parentId: text("parent_id"),
    body: text("body").notNull(),
    createdAt: integer("created_at").notNull(),
  },
  (table) => [index("group_posts_group_idx").on(table.groupId, table.createdAt)]
);

export const messages = sqliteTable(
  "messages",
  {
    id: text("id").primaryKey(),
    senderId: text("sender_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    recipientId: text("recipient_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    subject: text("subject").notNull(),
    body: text("body").notNull(),
    isRead: integer("is_read", { mode: "boolean" }).notNull().default(false),
    savedBySender: integer("saved_by_sender", { mode: "boolean" }).notNull().default(false),
    savedByRecipient: integer("saved_by_recipient", { mode: "boolean" })
      .notNull()
      .default(false),
    deletedBySender: integer("deleted_by_sender", { mode: "boolean" }).notNull().default(false),
    deletedByRecipient: integer("deleted_by_recipient", { mode: "boolean" })
      .notNull()
      .default(false),
    parentMessageId: text("parent_message_id"),
    createdAt: integer("created_at").notNull(),
  },
  (table) => [
    index("messages_recipient_idx").on(table.recipientId, table.createdAt),
    index("messages_sender_idx").on(table.senderId, table.createdAt),
  ]
);

export type User = typeof users.$inferSelect;
export type NewUser = typeof users.$inferInsert;
export type Invite = typeof invites.$inferSelect;
export type StatusUpdate = typeof statusUpdates.$inferSelect;
export type ProfileComment = typeof profileComments.$inferSelect;
export type Bulletin = typeof bulletins.$inferSelect;
export type BulletinComment = typeof bulletinComments.$inferSelect;
export type Announcement = typeof announcements.$inferSelect;
export type OAuthAccount = typeof oauthAccounts.$inferSelect;
export type ProfileTrack = typeof profileTracks.$inferSelect;
export type SharedLayout = typeof sharedLayouts.$inferSelect;
export type LayoutComment = typeof layoutComments.$inferSelect;
export type PhotoAlbum = typeof photoAlbums.$inferSelect;
export type Photo = typeof photos.$inferSelect;
export type BlogPost = typeof blogPosts.$inferSelect;
export type Group = typeof groups.$inferSelect;
export type Message = typeof messages.$inferSelect;
