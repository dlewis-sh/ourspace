import crypto from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";
import {
  DeleteObjectCommand,
  GetObjectCommand,
  PutObjectCommand,
  S3Client,
} from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";

export interface StorageAdapter {
  save(folder: string, ext: string, buffer: Buffer): Promise<string>;
  read(relativePath: string): Promise<Buffer | null>;
  remove(relativePath: string): Promise<void>;
  /** Optional: returns a short-lived private presigned URL (used for Cloudflare R2 / S3) */
  getSignedReadUrl?(relativePath: string): Promise<string | null>;
}

const UPLOAD_ROOT = path.join(process.cwd(), "data", "uploads");

const ALLOWED_IMAGE_MIMES: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/gif": "gif",
};

const ALLOWED_AUDIO_MIMES: Record<string, string> = {
  "audio/mpeg": "mp3",
  "audio/mp3": "mp3",
  "audio/ogg": "ogg",
  "audio/wav": "wav",
  "audio/x-wav": "wav",
  "audio/mp4": "m4a",
  "audio/x-m4a": "m4a",
  "audio/aac": "m4a",
};

const ALLOWED_AUDIO_EXTS = new Set(["mp3", "ogg", "wav", "m4a"]);

export const MAX_AVATAR_BYTES = 5 * 1024 * 1024; // 5MB
export const MAX_AUDIO_BYTES = 15 * 1024 * 1024; // 15MB

export function getExtensionForImageMime(mime: string): string | null {
  return ALLOWED_IMAGE_MIMES[mime] ?? null;
}

export function getExtensionForAudioFile(mime: string, filename: string): string | null {
  const fromMime = ALLOWED_AUDIO_MIMES[mime.toLowerCase()];
  if (fromMime) return fromMime;
  const ext = path.extname(filename).replace(/^\./, "").toLowerCase();
  if (ALLOWED_AUDIO_EXTS.has(ext)) return ext;
  return null;
}

export function getMimeForExtension(filePath: string): string {
  const ext = path.extname(filePath).toLowerCase();
  switch (ext) {
    case ".jpg":
    case ".jpeg":
      return "image/jpeg";
    case ".png":
      return "image/png";
    case ".webp":
      return "image/webp";
    case ".gif":
      return "image/gif";
    case ".svg":
      return "image/svg+xml";
    case ".mp3":
      return "audio/mpeg";
    case ".ogg":
      return "audio/ogg";
    case ".wav":
      return "audio/wav";
    case ".m4a":
      return "audio/mp4";
    default:
      return "application/octet-stream";
  }
}

function sanitizeKey(relativePath: string): string | null {
  const cleaned = relativePath.replace(/^\/+/, "");
  if (!cleaned || cleaned.includes("..") || cleaned.includes("\\")) {
    return null;
  }
  return cleaned;
}

function safeResolveLocal(relativePath: string): string | null {
  const cleaned = sanitizeKey(relativePath);
  if (!cleaned) return null;
  const resolved = path.resolve(UPLOAD_ROOT, cleaned);
  if (!resolved.startsWith(UPLOAD_ROOT + path.sep)) {
    return null;
  }
  return resolved;
}

class LocalDiskStorage implements StorageAdapter {
  async save(folder: string, ext: string, buffer: Buffer): Promise<string> {
    const safeFolder = folder.replace(/[^a-z0-9_-]/gi, "");
    const safeExt = ext.replace(/[^a-z0-9]/gi, "").toLowerCase();
    const filename = `${Date.now()}-${crypto.randomBytes(8).toString("hex")}.${safeExt}`;
    const rel = path.posix.join(safeFolder, filename);
    const full = safeResolveLocal(rel);
    if (!full) throw new Error("Invalid storage path");
    await fs.mkdir(path.dirname(full), { recursive: true });
    await fs.writeFile(full, buffer);
    return rel;
  }

  async read(relativePath: string): Promise<Buffer | null> {
    const full = safeResolveLocal(relativePath);
    if (!full) return null;
    try {
      return await fs.readFile(full);
    } catch {
      return null;
    }
  }

  async remove(relativePath: string): Promise<void> {
    const full = safeResolveLocal(relativePath);
    if (!full) return;
    try {
      await fs.unlink(full);
    } catch {
      // ignore missing file
    }
  }
}

class S3R2Storage implements StorageAdapter {
  private client: S3Client;
  private bucket: string;

  constructor(config: {
    endpoint: string;
    bucket: string;
    accessKeyId: string;
    secretAccessKey: string;
    region: string;
  }) {
    this.bucket = config.bucket;
    this.client = new S3Client({
      region: config.region,
      endpoint: config.endpoint,
      credentials: {
        accessKeyId: config.accessKeyId,
        secretAccessKey: config.secretAccessKey,
      },
      // Cloudflare R2 works cleanly with path-style URLs
      forcePathStyle: true,
    });
  }

  async save(folder: string, ext: string, buffer: Buffer): Promise<string> {
    const safeFolder = folder.replace(/[^a-z0-9_-]/gi, "");
    const safeExt = ext.replace(/[^a-z0-9]/gi, "").toLowerCase();
    const filename = `${Date.now()}-${crypto.randomBytes(8).toString("hex")}.${safeExt}`;
    const key = path.posix.join(safeFolder, filename);

    await this.client.send(
      new PutObjectCommand({
        Bucket: this.bucket,
        Key: key,
        Body: buffer,
        ContentType: getMimeForExtension(key),
        CacheControl: "private, max-age=31536000, immutable",
      })
    );
    return key;
  }

  async read(relativePath: string): Promise<Buffer | null> {
    const key = sanitizeKey(relativePath);
    if (!key) return null;
    try {
      const res = await this.client.send(
        new GetObjectCommand({ Bucket: this.bucket, Key: key })
      );
      if (!res.Body) return null;
      const bytes = await res.Body.transformToByteArray();
      return Buffer.from(bytes);
    } catch {
      return null;
    }
  }

  async getSignedReadUrl(relativePath: string): Promise<string | null> {
    const key = sanitizeKey(relativePath);
    if (!key) return null;
    try {
      const command = new GetObjectCommand({
        Bucket: this.bucket,
        Key: key,
        ResponseContentType: getMimeForExtension(key),
      });
      return await getSignedUrl(this.client, command, { expiresIn: 300 }); // 5 minutes
    } catch {
      return null;
    }
  }

  async remove(relativePath: string): Promise<void> {
    const key = sanitizeKey(relativePath);
    if (!key) return;
    try {
      await this.client.send(
        new DeleteObjectCommand({ Bucket: this.bucket, Key: key })
      );
    } catch {
      // ignore missing key
    }
  }
}

function createStorageAdapter(): StorageAdapter {
  const bucket = process.env.R2_BUCKET || process.env.S3_BUCKET;
  const accessKeyId = process.env.R2_ACCESS_KEY_ID || process.env.S3_ACCESS_KEY_ID;
  const secretAccessKey = process.env.R2_SECRET_ACCESS_KEY || process.env.S3_SECRET_ACCESS_KEY;
  const endpoint =
    process.env.R2_ENDPOINT ||
    process.env.S3_ENDPOINT ||
    (process.env.R2_ACCOUNT_ID
      ? `https://${process.env.R2_ACCOUNT_ID}.r2.cloudflarestorage.com`
      : undefined);

  if (bucket && accessKeyId && secretAccessKey && endpoint) {
    return new S3R2Storage({
      endpoint,
      bucket,
      accessKeyId,
      secretAccessKey,
      region: process.env.R2_REGION || process.env.S3_REGION || "auto",
    });
  }

  return new LocalDiskStorage();
}

export const storage: StorageAdapter = createStorageAdapter();
