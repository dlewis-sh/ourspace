"use client";

import React, { useActionState, useEffect, useState } from "react";
import Link from "next/link";
import {
  ChevronLeft,
  ChevronRight,
  MessageSquare,
  Trash2,
  Upload,
  UserCheck,
  X,
} from "lucide-react";
import {
  deletePhotoAction,
  deletePhotoCommentAction,
  postPhotoCommentAction,
  setPhotoAsAvatarAction,
  updatePhotoCaptionAction,
  uploadAlbumPhotosAction,
} from "@/app/actions/albums";
import type { ActionState } from "@/app/actions/auth";
import { Avatar } from "@/components/Avatar";

export interface SerializedPhotoComment {
  id: string;
  body: string;
  createdLabel: string;
  author: {
    id: string;
    username: string;
    displayName: string;
    avatarUrl: string;
  };
}

export interface SerializedPhoto {
  id: string;
  imageUrl: string;
  caption: string;
  createdLabel: string;
  comments: SerializedPhotoComment[];
}

const initialState: ActionState = {};

export function AlbumViewer({
  albumId,
  isOwner,
  viewerId,
  viewerIsAdmin,
  photos,
}: {
  albumId: string;
  isOwner: boolean;
  viewerId: string;
  viewerIsAdmin: boolean;
  photos: SerializedPhoto[];
}) {
  const [uploadState, uploadAction, uploadPending] = useActionState(
    uploadAlbumPhotosAction,
    initialState
  );
  const [commentState, commentAction, commentPending] = useActionState(
    postPhotoCommentAction,
    initialState
  );

  const [selectedFilesLabel, setSelectedFilesLabel] = useState("");
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);

  const activePhoto = lightboxIdx !== null ? photos[lightboxIdx] ?? null : null;

  useEffect(() => {
    if (lightboxIdx === null) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") setLightboxIdx(null);
      if (e.key === "ArrowLeft") {
        setLightboxIdx((i) => (i === null ? null : (i - 1 + photos.length) % photos.length));
      }
      if (e.key === "ArrowRight") {
        setLightboxIdx((i) => (i === null ? null : (i + 1) % photos.length));
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [lightboxIdx, photos.length]);

  return (
    <div className="space-y-4">
      {/* Multi-Photo Uploader (Album Owner Only) */}
      {isOwner && (
        <div className="os-box">
          <div className="os-box-header">Upload Photos to This Album</div>
          <form action={uploadAction} className="p-4 space-y-3">
            <input type="hidden" name="albumId" value={albumId} />

            {uploadState.error && (
              <div className="border border-[#cc0000] bg-[#fff0f0] text-[#990000] px-3 py-2 text-[12px] font-semibold">
                {uploadState.error}
              </div>
            )}
            {uploadState.success && (
              <div className="border border-[#22a722] bg-[#f2fff2] text-[#137a13] px-3 py-2 text-[12px] font-semibold">
                {uploadState.success}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[12px] font-bold text-[#003399] mb-1">
                  Select Photos (Up to 10 at once, max 5 MB each) *
                </label>
                <label className="os-btn w-full cursor-pointer">
                  <Upload className="w-3.5 h-3.5" />
                  <span className="truncate">
                    {selectedFilesLabel || "Choose Photos (JPG, PNG, WebP, GIF)"}
                  </span>
                  <input
                    type="file"
                    name="photos"
                    multiple
                    required
                    accept="image/jpeg,image/png,image/webp,image/gif"
                    className="hidden"
                    onChange={(e) => {
                      const count = e.target.files?.length ?? 0;
                      setSelectedFilesLabel(
                        count === 0
                          ? ""
                          : count === 1
                            ? e.target.files![0].name
                            : `${count} photos selected`
                      );
                    }}
                  />
                </label>
              </div>
              <div>
                <label
                  htmlFor="photo-caption"
                  className="block text-[12px] font-bold text-[#003399] mb-1"
                >
                  Caption (Optional)
                </label>
                <input
                  id="photo-caption"
                  name="caption"
                  maxLength={300}
                  placeholder="Add a caption..."
                  className="os-input"
                />
              </div>
            </div>

            <button type="submit" disabled={uploadPending} className="os-btn os-btn-orange">
              <Upload className="w-3.5 h-3.5" />
              {uploadPending ? "Uploading Photos..." : "Upload Photos"}
            </button>
          </form>
        </div>
      )}

      {/* Photo Grid */}
      <div className="os-box">
        <div className="os-box-header">
          Photos ({photos.length}) — Tap any photo to open Lightbox &amp; Comments
        </div>
        <div className="p-4">
          {photos.length === 0 ? (
            <p className="text-[12.5px] text-[#666] m-0">
              No photos in this album yet.
            </p>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
              {photos.map((photo, idx) => (
                <button
                  key={photo.id}
                  type="button"
                  onClick={() => setLightboxIdx(idx)}
                  className="border border-[#b1d0f0] bg-white p-1.5 text-left hover:border-[#003399] cursor-pointer flex flex-col gap-1.5"
                >
                  <div className="aspect-square overflow-hidden bg-[#eef5fd]">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={photo.imageUrl}
                      alt={photo.caption || "Album photo"}
                      loading="lazy"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="text-[11px] text-[#333] truncate">
                    {photo.caption || <span className="text-[#888] italic">No caption</span>}
                  </div>
                  <div className="text-[10.5px] text-[#003399] font-semibold inline-flex items-center gap-1">
                    <MessageSquare className="w-3 h-3 text-[#ff6600]" />
                    {photo.comments.length}
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Interactive Lightbox Modal */}
      {activePhoto && lightboxIdx !== null && (
        <div
          className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-2 sm:p-5 overflow-y-auto"
          onClick={() => setLightboxIdx(null)}
        >
          <div
            className="bg-white border-2 border-[#6699cc] max-w-4xl w-full max-h-[92vh] overflow-y-auto shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Top Bar */}
            <div className="bg-[#003399] text-white px-3 py-2 flex items-center justify-between gap-2">
              <span className="font-bold text-[12.5px]">
                Photo {lightboxIdx + 1} of {photos.length} · {activePhoto.createdLabel}
              </span>
              <div className="flex items-center gap-1.5">
                {photos.length > 1 && (
                  <>
                    <button
                      type="button"
                      onClick={() =>
                        setLightboxIdx((lightboxIdx - 1 + photos.length) % photos.length)
                      }
                      className="bg-[#6699cc] text-white border-0 px-2 py-1 rounded-[2px] cursor-pointer"
                      aria-label="Previous photo"
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setLightboxIdx((lightboxIdx + 1) % photos.length)}
                      className="bg-[#6699cc] text-white border-0 px-2 py-1 rounded-[2px] cursor-pointer"
                      aria-label="Next photo"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </>
                )}
                <button
                  type="button"
                  onClick={() => setLightboxIdx(null)}
                  className="bg-[#cc0000] text-white border-0 px-2 py-1 rounded-[2px] cursor-pointer"
                  aria-label="Close lightbox"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Image Stage */}
            <div className="bg-[#111827] flex items-center justify-center p-3">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={activePhoto.imageUrl}
                alt={activePhoto.caption || "Photo"}
                className="max-h-[55vh] max-w-full object-contain"
              />
            </div>

            {/* Caption, Owner Actions & Comments */}
            <div className="p-4 space-y-4">
              <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#d5e8fb] pb-3">
                <div className="flex-1 min-w-0">
                  {isOwner ? (
                    <form action={updatePhotoCaptionAction} className="flex gap-2">
                      <input type="hidden" name="photoId" value={activePhoto.id} />
                      <input type="hidden" name="albumId" value={albumId} />
                      <input
                        name="caption"
                        defaultValue={activePhoto.caption}
                        placeholder="Add or edit caption..."
                        className="os-input !py-1"
                      />
                      <button type="submit" className="os-btn !py-1 !px-2.5 !text-[11px]">
                        Save
                      </button>
                    </form>
                  ) : (
                    <p className="m-0 text-[13px] font-semibold">
                      {activePhoto.caption || (
                        <span className="text-[#777] italic font-normal">No caption</span>
                      )}
                    </p>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {isOwner && (
                    <form action={setPhotoAsAvatarAction}>
                      <input type="hidden" name="photoId" value={activePhoto.id} />
                      <input type="hidden" name="albumId" value={albumId} />
                      <button type="submit" className="os-btn os-btn-primary !py-1 !px-2.5 !text-[11px]">
                        <UserCheck className="w-3.5 h-3.5" />
                        Set as Profile Pic
                      </button>
                    </form>
                  )}
                  {(isOwner || viewerIsAdmin) && (
                    <form
                      action={deletePhotoAction}
                      onSubmit={() => setLightboxIdx(null)}
                    >
                      <input type="hidden" name="photoId" value={activePhoto.id} />
                      <input type="hidden" name="albumId" value={albumId} />
                      <button type="submit" className="os-btn os-btn-danger !py-1 !px-2.5 !text-[11px]">
                        <Trash2 className="w-3.5 h-3.5" />
                        Delete Photo
                      </button>
                    </form>
                  )}
                </div>
              </div>

              {/* Photo Comments */}
              <div className="space-y-3">
                <div className="font-bold text-[12.5px] text-[#cc5500]">
                  Photo Comments ({activePhoto.comments.length})
                </div>

                <form action={commentAction} className="flex gap-2">
                  <input type="hidden" name="photoId" value={activePhoto.id} />
                  <input type="hidden" name="albumId" value={albumId} />
                  <input
                    name="body"
                    required
                    placeholder="Comment on this photo..."
                    className="os-input"
                  />
                  <button
                    type="submit"
                    disabled={commentPending}
                    className="os-btn os-btn-orange whitespace-nowrap"
                  >
                    Post
                  </button>
                </form>
                {commentState.error && (
                  <div className="text-[11.5px] text-[#990000] font-semibold">
                    {commentState.error}
                  </div>
                )}

                <div className="space-y-2">
                  {activePhoto.comments.map((c) => (
                    <div
                      key={c.id}
                      className="border border-[#d5e8fb] bg-[#f9fbfe] p-2 flex gap-2 items-start text-[12px]"
                    >
                      <Link href={`/u/${c.author.username}`} className="shrink-0">
                        <Avatar src={c.author.avatarUrl} name={c.author.displayName} size={32} />
                      </Link>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <Link href={`/u/${c.author.username}`} className="font-bold">
                            {c.author.displayName}
                          </Link>
                          <div className="flex items-center gap-2 text-[10.5px]">
                            <span className="text-[#666]">{c.createdLabel}</span>
                            {(viewerIsAdmin || isOwner || c.author.id === viewerId) && (
                              <form action={deletePhotoCommentAction}>
                                <input type="hidden" name="commentId" value={c.id} />
                                <input type="hidden" name="albumId" value={albumId} />
                                <button
                                  type="submit"
                                  className="text-[#cc0000] hover:underline bg-transparent border-0 p-0 cursor-pointer"
                                >
                                  Delete
                                </button>
                              </form>
                            )}
                          </div>
                        </div>
                        <p className="m-0 mt-0.5 text-[#222]">{c.body}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
