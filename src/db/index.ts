import { createClient, type Client } from "@libsql/client";
import { drizzle } from "drizzle-orm/libsql";
import fs from "node:fs";
import path from "node:path";
import * as schema from "./schema";

const DEFAULT_DB_FILE = path.join(process.cwd(), "data", "ourspace.db");
const DB_URL = process.env.DATABASE_URL || process.env.TURSO_DATABASE_URL || `file:${DEFAULT_DB_FILE}`;
const DB_AUTH_TOKEN = process.env.DATABASE_AUTH_TOKEN || process.env.TURSO_AUTH_TOKEN;
const IS_LOCAL_SQLITE = DB_URL.startsWith("file:");

const SCHEMA_SQL = `
CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY,
  username TEXT NOT NULL UNIQUE,
  email TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL DEFAULT '',
  role TEXT NOT NULL DEFAULT 'member',
  display_name TEXT NOT NULL,
  headline TEXT NOT NULL DEFAULT '',
  avatar_url TEXT NOT NULL DEFAULT '',
  gender TEXT NOT NULL DEFAULT '',
  age TEXT NOT NULL DEFAULT '',
  location TEXT NOT NULL DEFAULT '',
  mood_text TEXT NOT NULL DEFAULT 'nostalgic',
  mood_emoji TEXT NOT NULL DEFAULT '✨',
  status_text TEXT NOT NULL DEFAULT '',
  about_me TEXT NOT NULL DEFAULT '',
  who_id_like_to_meet TEXT NOT NULL DEFAULT '',
  interests_general TEXT NOT NULL DEFAULT '',
  interests_music TEXT NOT NULL DEFAULT '',
  interests_movies TEXT NOT NULL DEFAULT '',
  interests_television TEXT NOT NULL DEFAULT '',
  interests_books TEXT NOT NULL DEFAULT '',
  interests_heroes TEXT NOT NULL DEFAULT '',
  details_status TEXT NOT NULL DEFAULT '',
  details_here_for TEXT NOT NULL DEFAULT 'Friends & Family',
  details_hometown TEXT NOT NULL DEFAULT '',
  details_zodiac TEXT NOT NULL DEFAULT '',
  details_occupation TEXT NOT NULL DEFAULT '',
  is_default_friend INTEGER NOT NULL DEFAULT 0,
  top_friends_limit INTEGER NOT NULL DEFAULT 8,
  require_comment_approval INTEGER NOT NULL DEFAULT 0,
  autoplay_profile_music INTEGER NOT NULL DEFAULT 0,
  theme_json TEXT NOT NULL DEFAULT '',
  custom_css TEXT NOT NULL DEFAULT '',
  custom_html_banner TEXT NOT NULL DEFAULT '',
  plain_view_default INTEGER NOT NULL DEFAULT 0,
  profile_views INTEGER NOT NULL DEFAULT 1,
  last_active_at INTEGER NOT NULL,
  created_at INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS sessions (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  token_hash TEXT NOT NULL UNIQUE,
  expires_at INTEGER NOT NULL,
  created_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS sessions_user_id_idx ON sessions(user_id);

CREATE TABLE IF NOT EXISTS invites (
  id TEXT PRIMARY KEY,
  code TEXT NOT NULL UNIQUE,
  label TEXT NOT NULL DEFAULT '',
  created_by_user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  max_uses INTEGER,
  uses_count INTEGER NOT NULL DEFAULT 0,
  revoked INTEGER NOT NULL DEFAULT 0,
  expires_at INTEGER,
  created_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS invites_code_idx ON invites(code);

CREATE TABLE IF NOT EXISTS friendships (
  id TEXT PRIMARY KEY,
  requester_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  addressee_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  status TEXT NOT NULL DEFAULT 'accepted',
  created_at INTEGER NOT NULL
);
CREATE UNIQUE INDEX IF NOT EXISTS friendships_pair_idx ON friendships(requester_id, addressee_id);
CREATE INDEX IF NOT EXISTS friendships_addressee_idx ON friendships(addressee_id);

CREATE TABLE IF NOT EXISTS top_friends (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  friend_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  position INTEGER NOT NULL
);
CREATE UNIQUE INDEX IF NOT EXISTS top_friends_user_friend_idx ON top_friends(user_id, friend_id);
CREATE INDEX IF NOT EXISTS top_friends_user_pos_idx ON top_friends(user_id, position);

CREATE TABLE IF NOT EXISTS status_updates (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  content TEXT NOT NULL,
  mood_text TEXT NOT NULL DEFAULT '',
  mood_emoji TEXT NOT NULL DEFAULT '',
  created_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS status_updates_created_idx ON status_updates(created_at);

CREATE TABLE IF NOT EXISTS profile_comments (
  id TEXT PRIMARY KEY,
  profile_user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  author_user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  parent_id TEXT,
  body TEXT NOT NULL DEFAULT '',
  sticker_code TEXT NOT NULL DEFAULT '',
  image_url TEXT NOT NULL DEFAULT '',
  approved INTEGER NOT NULL DEFAULT 1,
  created_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS profile_comments_profile_idx ON profile_comments(profile_user_id, created_at);
CREATE INDEX IF NOT EXISTS profile_comments_parent_idx ON profile_comments(parent_id);

CREATE TABLE IF NOT EXISTS bulletins (
  id TEXT PRIMARY KEY,
  author_user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  body TEXT NOT NULL,
  pinned INTEGER NOT NULL DEFAULT 0,
  expires_at INTEGER,
  created_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS bulletins_created_idx ON bulletins(created_at);

CREATE TABLE IF NOT EXISTS bulletin_comments (
  id TEXT PRIMARY KEY,
  bulletin_id TEXT NOT NULL REFERENCES bulletins(id) ON DELETE CASCADE,
  author_user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  parent_id TEXT,
  body TEXT NOT NULL,
  created_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS bulletin_comments_bulletin_idx ON bulletin_comments(bulletin_id, created_at);
CREATE INDEX IF NOT EXISTS bulletin_comments_parent_idx ON bulletin_comments(parent_id);

CREATE TABLE IF NOT EXISTS announcements (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  body TEXT NOT NULL,
  active INTEGER NOT NULL DEFAULT 1,
  created_by_user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  updated_at INTEGER NOT NULL,
  created_at INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS password_resets (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  token_hash TEXT NOT NULL UNIQUE,
  created_by_user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  expires_at INTEGER NOT NULL,
  used_at INTEGER,
  created_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS password_resets_user_idx ON password_resets(user_id);

CREATE TABLE IF NOT EXISTS oauth_accounts (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  provider TEXT NOT NULL,
  provider_account_id TEXT NOT NULL,
  provider_email TEXT NOT NULL DEFAULT '',
  created_at INTEGER NOT NULL
);
CREATE UNIQUE INDEX IF NOT EXISTS oauth_provider_account_idx ON oauth_accounts(provider, provider_account_id);
CREATE INDEX IF NOT EXISTS oauth_user_idx ON oauth_accounts(user_id);

CREATE TABLE IF NOT EXISTS profile_tracks (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  source_type TEXT NOT NULL,
  title TEXT NOT NULL,
  artist TEXT NOT NULL DEFAULT '',
  audio_url TEXT NOT NULL DEFAULT '',
  embed_url TEXT NOT NULL DEFAULT '',
  source_url TEXT NOT NULL DEFAULT '',
  cover_url TEXT NOT NULL DEFAULT '',
  position INTEGER NOT NULL DEFAULT 1,
  created_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS profile_tracks_user_pos_idx ON profile_tracks(user_id, position);

CREATE TABLE IF NOT EXISTS shared_layouts (
  id TEXT PRIMARY KEY,
  author_user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  theme_json TEXT NOT NULL DEFAULT '',
  custom_css TEXT NOT NULL DEFAULT '',
  custom_html_banner TEXT NOT NULL DEFAULT '',
  uses_count INTEGER NOT NULL DEFAULT 0,
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS shared_layouts_created_idx ON shared_layouts(created_at);

CREATE TABLE IF NOT EXISTS layout_comments (
  id TEXT PRIMARY KEY,
  layout_id TEXT NOT NULL REFERENCES shared_layouts(id) ON DELETE CASCADE,
  author_user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  body TEXT NOT NULL,
  created_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS layout_comments_layout_idx ON layout_comments(layout_id, created_at);

CREATE TABLE IF NOT EXISTS photo_albums (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  cover_photo_url TEXT NOT NULL DEFAULT '',
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS photo_albums_user_idx ON photo_albums(user_id, updated_at);

CREATE TABLE IF NOT EXISTS photos (
  id TEXT PRIMARY KEY,
  album_id TEXT NOT NULL REFERENCES photo_albums(id) ON DELETE CASCADE,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  image_url TEXT NOT NULL,
  caption TEXT NOT NULL DEFAULT '',
  created_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS photos_album_idx ON photos(album_id, created_at);

CREATE TABLE IF NOT EXISTS photo_comments (
  id TEXT PRIMARY KEY,
  photo_id TEXT NOT NULL REFERENCES photos(id) ON DELETE CASCADE,
  author_user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  parent_id TEXT,
  body TEXT NOT NULL,
  created_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS photo_comments_photo_idx ON photo_comments(photo_id, created_at);

CREATE TABLE IF NOT EXISTS blog_posts (
  id TEXT PRIMARY KEY,
  author_user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  category TEXT NOT NULL DEFAULT 'Life Updates',
  body_html TEXT NOT NULL,
  currently_listening TEXT NOT NULL DEFAULT '',
  currently_mood TEXT NOT NULL DEFAULT '',
  currently_drinking TEXT NOT NULL DEFAULT '',
  visibility TEXT NOT NULL DEFAULT 'everyone',
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS blog_posts_author_idx ON blog_posts(author_user_id, created_at);
CREATE INDEX IF NOT EXISTS blog_posts_category_idx ON blog_posts(category, created_at);

CREATE TABLE IF NOT EXISTS blog_comments (
  id TEXT PRIMARY KEY,
  post_id TEXT NOT NULL REFERENCES blog_posts(id) ON DELETE CASCADE,
  author_user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  parent_id TEXT,
  body TEXT NOT NULL,
  created_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS blog_comments_post_idx ON blog_comments(post_id, created_at);

CREATE TABLE IF NOT EXISTS groups (
  id TEXT PRIMARY KEY,
  slug TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  category TEXT NOT NULL DEFAULT 'Family & Friends',
  icon_emoji TEXT NOT NULL DEFAULT '🏡',
  created_by_user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  created_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS groups_slug_idx ON groups(slug);

CREATE TABLE IF NOT EXISTS group_members (
  id TEXT PRIMARY KEY,
  group_id TEXT NOT NULL REFERENCES groups(id) ON DELETE CASCADE,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  role TEXT NOT NULL DEFAULT 'member',
  joined_at INTEGER NOT NULL
);
CREATE UNIQUE INDEX IF NOT EXISTS group_members_pair_idx ON group_members(group_id, user_id);

CREATE TABLE IF NOT EXISTS group_posts (
  id TEXT PRIMARY KEY,
  group_id TEXT NOT NULL REFERENCES groups(id) ON DELETE CASCADE,
  author_user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  parent_id TEXT,
  body TEXT NOT NULL,
  created_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS group_posts_group_idx ON group_posts(group_id, created_at);

CREATE TABLE IF NOT EXISTS messages (
  id TEXT PRIMARY KEY,
  sender_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  recipient_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  subject TEXT NOT NULL,
  body TEXT NOT NULL,
  is_read INTEGER NOT NULL DEFAULT 0,
  saved_by_sender INTEGER NOT NULL DEFAULT 0,
  saved_by_recipient INTEGER NOT NULL DEFAULT 0,
  deleted_by_sender INTEGER NOT NULL DEFAULT 0,
  deleted_by_recipient INTEGER NOT NULL DEFAULT 0,
  parent_message_id TEXT,
  created_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS messages_recipient_idx ON messages(recipient_id, created_at);
CREATE INDEX IF NOT EXISTS messages_sender_idx ON messages(sender_id, created_at);
`;

type DbInstance = ReturnType<typeof drizzle<typeof schema>>;

const globalForDb = globalThis as unknown as {
  __ourspaceClient?: Client;
  __ourspaceDb?: DbInstance;
  __ourspaceInitPromise?: Promise<void>;
};

function getClient(): Client {
  if (globalForDb.__ourspaceClient) {
    return globalForDb.__ourspaceClient;
  }

  if (IS_LOCAL_SQLITE) {
    const filePath = DB_URL.slice("file:".length);
    const dir = path.dirname(path.resolve(filePath));
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
  }

  const client = createClient({
    url: DB_URL,
    ...(DB_AUTH_TOKEN ? { authToken: DB_AUTH_TOKEN } : {}),
  });
  globalForDb.__ourspaceClient = client;
  return client;
}

const client = getClient();
export const db: DbInstance = globalForDb.__ourspaceDb ?? drizzle(client, { schema });
if (process.env.NODE_ENV !== "production") {
  globalForDb.__ourspaceDb = db;
}

async function runMigrations(): Promise<void> {
  if (IS_LOCAL_SQLITE) {
    await client.executeMultiple("PRAGMA journal_mode = WAL;\nPRAGMA foreign_keys = ON;");
  } else {
    await client.execute("PRAGMA foreign_keys = ON;");
  }
  await client.executeMultiple(SCHEMA_SQL);

  // Safe idempotent column additions for existing Phase 1 databases
  const userColsRes = await client.execute("PRAGMA table_info(users)");
  const existingCols = new Set(userColsRes.rows.map((r) => String(r.name)));

  if (!existingCols.has("top_friends_limit")) {
    await client.execute(
      "ALTER TABLE users ADD COLUMN top_friends_limit INTEGER NOT NULL DEFAULT 8"
    );
  }
  if (!existingCols.has("require_comment_approval")) {
    await client.execute(
      "ALTER TABLE users ADD COLUMN require_comment_approval INTEGER NOT NULL DEFAULT 0"
    );
  }
  if (!existingCols.has("autoplay_profile_music")) {
    await client.execute(
      "ALTER TABLE users ADD COLUMN autoplay_profile_music INTEGER NOT NULL DEFAULT 0"
    );
  }
  if (!existingCols.has("theme_json")) {
    await client.execute("ALTER TABLE users ADD COLUMN theme_json TEXT NOT NULL DEFAULT ''");
  }
  if (!existingCols.has("custom_css")) {
    await client.execute("ALTER TABLE users ADD COLUMN custom_css TEXT NOT NULL DEFAULT ''");
  }
  if (!existingCols.has("custom_html_banner")) {
    await client.execute(
      "ALTER TABLE users ADD COLUMN custom_html_banner TEXT NOT NULL DEFAULT ''"
    );
  }
  if (!existingCols.has("plain_view_default")) {
    await client.execute(
      "ALTER TABLE users ADD COLUMN plain_view_default INTEGER NOT NULL DEFAULT 0"
    );
  }
}

export function ensureDb(): Promise<void> {
  if (!globalForDb.__ourspaceInitPromise) {
    globalForDb.__ourspaceInitPromise = runMigrations();
  }
  return globalForDb.__ourspaceInitPromise;
}
