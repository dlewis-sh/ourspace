import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { asc, desc, eq, inArray } from "drizzle-orm";
import { ArrowLeft, Trash2 } from "lucide-react";
import { db } from "@/db";
import { photoAlbums, photoComments, photos, users } from "@/db/schema";
import { requireUser } from "@/lib/auth";
import { formatRelativeTime } from "@/lib/format";
import { AppShell } from "@/components/AppShell";
import { deleteAlbumAction } from "@/app/actions/albums";
import {
  AlbumViewer,
  type SerializedPhoto,
  type SerializedPhotoComment,
} from "./AlbumViewer";

export const dynamic = "force-dynamic";

export default async function AlbumDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const viewer = await requireUser();
  const { id } = await params;

  const albumRows = await db
    .select({
      album: photoAlbums,
      owner: {
        id: users.id,
        username: users.username,
        displayName: users.displayName,
      },
    })
    .from(photoAlbums)
    .innerJoin(users, eq(photoAlbums.userId, users.id))
    .where(eq(photoAlbums.id, id))
    .limit(1);

  const row = albumRows[0];
  if (!row) notFound();

  const photoRows = await db
    .select()
    .from(photos)
    .where(eq(photos.albumId, row.album.id))
    .orderBy(desc(photos.createdAt));

  const photoIds = photoRows.map((p) => p.id);
  const commentRows =
    photoIds.length > 0
      ? await db
          .select({
            comment: photoComments,
            author: {
              id: users.id,
              username: users.username,
              displayName: users.displayName,
              avatarUrl: users.avatarUrl,
            },
          })
          .from(photoComments)
          .innerJoin(users, eq(photoComments.authorUserId, users.id))
          .where(inArray(photoComments.photoId, photoIds))
          .orderBy(asc(photoComments.createdAt))
      : [];

  const commentsByPhoto = new Map<string, SerializedPhotoComment[]>();
  for (const c of commentRows) {
    const list = commentsByPhoto.get(c.comment.photoId) ?? [];
    list.push({
      id: c.comment.id,
      body: c.comment.body,
      createdLabel: formatRelativeTime(c.comment.createdAt),
      author: c.author,
    });
    commentsByPhoto.set(c.comment.photoId, list);
  }

  const serializedPhotos: SerializedPhoto[] = photoRows.map((p) => ({
    id: p.id,
    imageUrl: p.imageUrl,
    caption: p.caption,
    createdLabel: formatRelativeTime(p.createdAt),
    comments: commentsByPhoto.get(p.id) ?? [],
  }));

  const isOwner = viewer.id === row.owner.id;

  return (
    <AppShell user={viewer} activeNav="albums">
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <Link href="/albums" className="os-btn !py-1 !px-2.5">
            <ArrowLeft className="w-3.5 h-3.5" />
            All Photo Albums
          </Link>
          {(isOwner || viewer.role === "admin") && (
            <form action={deleteAlbumAction}>
              <input type="hidden" name="albumId" value={row.album.id} />
              <button type="submit" className="os-btn os-btn-danger !py-1 !px-2.5 !text-[11px]">
                <Trash2 className="w-3.5 h-3.5" />
                Delete Album
              </button>
            </form>
          )}
        </div>

        <div className="os-alert-box p-3.5">
          <h1 className="text-[17px] font-bold text-[#cc5500] m-0">{row.album.title}</h1>
          <div className="text-[12px] text-[#555] mt-1">
            By{" "}
            <Link href={`/u/${row.owner.username}`} className="font-bold">
              {row.owner.displayName}
            </Link>{" "}
            · {serializedPhotos.length} {serializedPhotos.length === 1 ? "photo" : "photos"}
          </div>
          {row.album.description && (
            <p className="text-[12.5px] text-[#333] mt-1.5 mb-0">{row.album.description}</p>
          )}
        </div>

        <AlbumViewer
          albumId={row.album.id}
          isOwner={isOwner}
          viewerId={viewer.id}
          viewerIsAdmin={viewer.role === "admin"}
          photos={serializedPhotos}
        />
      </div>
    </AppShell>
  );
}
