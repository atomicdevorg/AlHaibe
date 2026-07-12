import "server-only"
import { randomBytes } from "node:crypto"
import {
  S3Client,
  PutObjectCommand,
  DeleteObjectCommand,
} from "@aws-sdk/client-s3"
import { getSignedUrl } from "@aws-sdk/s3-request-presigner"

// =============================================================
// Cloudflare R2 — S3-compatible client + helpers.
//
// The browser uploads files directly to R2 via a presigned PUT
// URL minted by the server (`presignUpload`). This avoids streaming
// big files (3D models, hi-res images) through Next.js. After the
// upload finishes, the client tells the server to register the
// object as a MediaAsset row — at that point we trust the storageKey
// because only this server signed it.
// =============================================================

function envOrThrow(name: string): string {
  const v = process.env[name]
  if (!v || v.trim() === "") {
    throw new Error(
      `Missing env var ${name}. R2 is not configured — set it in .env`
    )
  }
  return v
}

export function r2IsConfigured(): boolean {
  return Boolean(
    process.env.R2_ACCOUNT_ID &&
      process.env.R2_ACCESS_KEY_ID &&
      process.env.R2_SECRET_ACCESS_KEY &&
      process.env.R2_BUCKET &&
      process.env.R2_PUBLIC_BASE_URL
  )
}

let _client: S3Client | null = null
function client(): S3Client {
  if (_client) return _client
  const accountId = envOrThrow("R2_ACCOUNT_ID")
  _client = new S3Client({
    region: "auto",
    endpoint: `https://${accountId}.r2.cloudflarestorage.com`,
    credentials: {
      accessKeyId: envOrThrow("R2_ACCESS_KEY_ID"),
      secretAccessKey: envOrThrow("R2_SECRET_ACCESS_KEY"),
    },
  })
  return _client
}

const SAFE_CHARS = /[^a-zA-Z0-9._-]+/g

function sanitizeFileName(name: string): string {
  const trimmed = name.trim().replace(/^.*[\\/]/, "") // strip any path
  const cleaned = trimmed.replace(SAFE_CHARS, "-").replace(/-+/g, "-")
  return cleaned.length > 0 ? cleaned.slice(0, 80) : "asset"
}

export type MediaKindLite = "IMAGE" | "MODEL_3D"

export function buildObjectKey(
  kind: MediaKindLite,
  fileName: string
): string {
  const now = new Date()
  const yyyy = now.getUTCFullYear()
  const mm = String(now.getUTCMonth() + 1).padStart(2, "0")
  const prefix = kind === "MODEL_3D" ? "models" : "images"
  const rand = randomBytes(8).toString("hex")
  return `${prefix}/${yyyy}/${mm}/${rand}-${sanitizeFileName(fileName)}`
}

export function buildPublicUrl(key: string): string {
  const base = envOrThrow("R2_PUBLIC_BASE_URL").replace(/\/+$/, "")
  return `${base}/${key.replace(/^\/+/, "")}`
}

export async function presignUpload(opts: {
  key: string
  contentType: string
  contentLength?: number
  expiresInSeconds?: number
}): Promise<string> {
  const cmd = new PutObjectCommand({
    Bucket: envOrThrow("R2_BUCKET"),
    Key: opts.key,
    ContentType: opts.contentType,
    ContentLength: opts.contentLength,
  })
  return getSignedUrl(client(), cmd, {
    expiresIn: opts.expiresInSeconds ?? 300,
  })
}

export async function deleteObject(key: string): Promise<void> {
  await client().send(
    new DeleteObjectCommand({
      Bucket: envOrThrow("R2_BUCKET"),
      Key: key,
    })
  )
}

// =============================================================
// Validation helpers used by both the presign route and the
// register action so client-supplied numbers can't slip past.
// =============================================================

export const MAX_IMAGE_BYTES = 25 * 1024 * 1024 //  25 MB
export const MAX_MODEL_BYTES = 200 * 1024 * 1024 // 200 MB

const IMAGE_MIME = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/avif",
  "image/gif",
  "image/svg+xml",
])

const MODEL_MIME = new Set([
  "model/gltf-binary",
  "model/gltf+json",
  "application/octet-stream", // .glb sometimes shows up as this
  "application/json", // .gltf
])

export function validateUpload(opts: {
  kind: MediaKindLite
  contentType: string
  contentLength?: number
}): { ok: true } | { ok: false; error: string } {
  if (opts.kind === "IMAGE") {
    if (!IMAGE_MIME.has(opts.contentType)) {
      return { ok: false, error: `Unsupported image type: ${opts.contentType}` }
    }
    if (opts.contentLength && opts.contentLength > MAX_IMAGE_BYTES) {
      return { ok: false, error: "Image too large (max 25 MB)." }
    }
    return { ok: true }
  }
  if (!MODEL_MIME.has(opts.contentType)) {
    return { ok: false, error: `Unsupported model type: ${opts.contentType}` }
  }
  if (opts.contentLength && opts.contentLength > MAX_MODEL_BYTES) {
    return { ok: false, error: "Model too large (max 200 MB)." }
  }
  return { ok: true }
}
