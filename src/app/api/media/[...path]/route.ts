import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { getMimeForExtension, storage } from "@/lib/storage";

export async function GET(
  request: Request,
  context: { params: Promise<{ path: string[] }> }
) {
  const user = await getCurrentUser({ touchActivity: false });
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { path: segments } = await context.params;
  if (!segments || segments.length === 0) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const relPath = segments.join("/");

  // When using Cloudflare R2 / S3, redirect authenticated members to a short-lived private presigned URL.
  // This streams photos & MP3s (with full byte-range scrubbing) directly from Cloudflare's edge with zero Vercel bandwidth!
  if (storage.getSignedReadUrl) {
    const signedUrl = await storage.getSignedReadUrl(relPath);
    if (!signedUrl) {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }
    return NextResponse.redirect(signedUrl, {
      status: 302,
      headers: {
        "Cache-Control": "private, max-age=240",
      },
    });
  }

  const fileBuffer = await storage.read(relPath);
  if (!fileBuffer) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const mime = getMimeForExtension(relPath);
  const totalSize = fileBuffer.length;
  const rangeHeader = request.headers.get("range");

  // Support HTTP Byte Ranges (206 Partial Content) so iOS Safari/Chrome audio seeking works smoothly
  if (rangeHeader && rangeHeader.startsWith("bytes=")) {
    const parts = rangeHeader.replace(/^bytes=/, "").split("-");
    const start = Number.parseInt(parts[0], 10);
    const end = parts[1] ? Number.parseInt(parts[1], 10) : totalSize - 1;

    if (
      Number.isNaN(start) ||
      start < 0 ||
      start >= totalSize ||
      end >= totalSize ||
      start > end
    ) {
      return new NextResponse(null, {
        status: 416,
        headers: { "Content-Range": `bytes */${totalSize}` },
      });
    }

    const chunk = fileBuffer.subarray(start, end + 1);
    return new NextResponse(new Uint8Array(chunk), {
      status: 206,
      headers: {
        "Content-Type": mime,
        "Content-Range": `bytes ${start}-${end}/${totalSize}`,
        "Accept-Ranges": "bytes",
        "Content-Length": String(chunk.length),
        "Cache-Control": "private, max-age=31536000, immutable",
      },
    });
  }

  return new NextResponse(new Uint8Array(fileBuffer), {
    status: 200,
    headers: {
      "Content-Type": mime,
      "Accept-Ranges": "bytes",
      "Content-Length": String(totalSize),
      "Cache-Control": "private, max-age=31536000, immutable",
    },
  });
}
