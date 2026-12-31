import React from "react";
import Link from "next/link";
import { desc, eq, sql } from "drizzle-orm";
import { Camera, Image as ImageIcon } from "lucide-react";
import { db } from "@/db";
import { photoAlbums, users } from "@/db/schema";
import { requireUser } from "@/lib/auth";
import { formatRelativeTime } from "@/lib/format";
import { AppShell } from "@/components/AppShell";
import { CreateAlbumForm } from "./CreateAlbumForm";

export const dynamic = "force-dynamic";

export default async function AlbumsPage({
  searchParams,
}: {
  searchParams: Promise<{ user?: string }>;
}) {
  const viewer = await requireUser();
  const { user: filterUsername = "" } = await searchParams;
  const cleanedUser = filterUsername.trim().toLowerCase();

  const allAlbums = await db
    .select({
      album: photoAlbums,
      author: {
        id: users.id,
        username: users.username,
        displayName: users.displayName,
      },
      photoCount: sql<number>`(SELECT COUNT(*) FROM photos WHERE photos.album_id = ${photoAlbums.id})`,
    })
    .from(photoAlbums)
    .innerJoin(users, eq(photoAlbums.userId, users.id))
    .orderBy(desc(photoAlbums.updatedAt));

  const filtered = cleanedUser
    ? allAlbums.filter((a) => a.author.username === cleanedUser)
    : allAlbums;

  return (
    <AppShell user={viewer} activeNav="albums">
      <div className="space-y-4">
        <div className="os-alert-box p-3.5 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h1 className="text-[16px] font-bold text-[#cc5500] m-0 flex items-center gap-1.5">
              <Camera className="w-4 h-4" />
              Photo Albums
              {cleanedUser ? ` — @${cleanedUser}` : ""}
            </h1>
            <p className="text-[12px] text-[#444] mt-1 mb-0">
              Private photo sharing for friends &amp; family. Every uploaded photo is protected
              behind your invite-only login.
            </p>
          </div>
          <div className="flex items-center gap-2 text-[12px]">
            <Link
              href="/albums"
              className={`os-btn !py-1 !px-2.5 ${!cleanedUser ? "os-btn-primary" : ""}`}
            >
              All Albums
            </Link>
            <Link
              href={`/albums?user=${viewer.username}`}
              className={`os-btn !py-1 !px-2.5 ${
                cleanedUser === viewer.username ? "os-btn-primary" : ""
              }`}
            >
              My Albums
            </Link>
          </div>
        </div>

        {/* Create New Album */}
        <div className="os-box">
          <div className="os-box-header">Create a New Photo Album</div>
          <div className="p-4">
            <CreateAlbumForm />
          </div>
        </div>

        {/* Album Grid */}
        <div className="os-box">
          <div className="os-box-header">
            {cleanedUser ? `@${cleanedUser}'s Albums` : "Friends & Family Albums"} ({filtered.length})
          </div>
          <div className="p-4">
            {filtered.length === 0 ? (
              <p className="text-[12.5px] text-[#666] m-0">
                No photo albums yet! Create your first album above and upload a few memories.
              </p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                {filtered.map(({ album, author, photoCount }) => (
                  <Link
                    key={album.id}
                    href={`/albums/${album.id}`}
                    className="border-2 border-[#b1d0f0] bg-[#fcfdff] hover:border-[#003399] hover:no-underline flex flex-col overflow-hidden group"
                  >
                    <div className="aspect-[4/3] bg-[#e8f1fb] flex items-center justify-center overflow-hidden border-b border-[#b1d0f0]">
                      {album.coverPhotoUrl ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={album.coverPhotoUrl}
                          alt={album.title}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-200"
                        />
                      ) : (
                        <div className="text-center text-[#6699cc] p-4">
                          <ImageIcon className="w-8 h-8 mx-auto mb-1 opacity-60" />
                          <div className="text-[11px] font-semibold">Empty Album</div>
                        </div>
                      )}
                    </div>
                    <div className="p-3 space-y-1 text-[12px]">
                      <div className="font-bold text-[13.5px] text-[#003399] truncate">
                        {album.title}
                      </div>
                      <div className="text-[11px] text-[#555]">
                        by <strong>{author.displayName}</strong> · {Number(photoCount) || 0}{" "}
                        {Number(photoCount) === 1 ? "photo" : "photos"}
                      </div>
                      <div className="text-[10.5px] text-[#777]">
                        Updated {formatRelativeTime(album.updatedAt)}
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </AppShell>
  );
}
