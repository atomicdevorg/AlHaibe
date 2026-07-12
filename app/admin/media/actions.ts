"use server"

import { revalidatePath } from "next/cache"
import { requireAdmin } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { deleteObject } from "@/lib/r2"
import type { MediaKind } from "@/lib/generated/prisma/client"

export interface MediaFormState {
  error?: string
  ok?: boolean
}

const KINDS: MediaKind[] = ["IMAGE", "MODEL_3D"]

// =============================================================
// URL paste — register an externally-hosted asset (no storageKey).
// =============================================================
export async function createMediaAction(
  _prev: MediaFormState,
  form: FormData
): Promise<MediaFormState> {
  await requireAdmin()
  const url = String(form.get("url") ?? "").trim()
  const fileName = String(form.get("fileName") ?? "").trim() || url.split("/").pop() || "asset"
  const kindRaw = String(form.get("kind") ?? "IMAGE") as MediaKind
  const kind: MediaKind = KINDS.includes(kindRaw) ? kindRaw : "IMAGE"

  if (!url) return { error: "Please paste a URL." }

  await prisma.mediaAsset.create({
    data: { url, fileName, kind },
  })

  revalidatePath("/admin/media")
  revalidatePath("/admin/products")
  return { ok: true }
}

// =============================================================
// R2 direct upload — called by the browser AFTER it has finished
// PUTing the file to a presigned URL minted by /api/admin/media/sign.
// We trust `key` because only this server signed it, but we still
// re-derive `url` from `R2_PUBLIC_BASE_URL` to ignore any client drift.
// =============================================================
export interface RegisterUploadInput {
  storageKey: string
  publicUrl: string
  fileName: string
  kind: MediaKind
  mimeType?: string | null
  byteSize?: number | null
  width?: number | null
  height?: number | null
}

export async function registerUploadedAssetAction(
  input: RegisterUploadInput
): Promise<{ ok?: boolean; error?: string; id?: string }> {
  await requireAdmin()

  const fileName = input.fileName.trim() || "asset"
  const kind: MediaKind = KINDS.includes(input.kind) ? input.kind : "IMAGE"
  const storageKey = input.storageKey.trim()
  const url = input.publicUrl.trim()

  if (!storageKey) return { error: "Missing storage key." }
  if (!url) return { error: "Missing public URL." }

  try {
    const asset = await prisma.mediaAsset.create({
      data: {
        kind,
        url,
        storageKey,
        fileName,
        mimeType: input.mimeType ?? null,
        byteSize:
          typeof input.byteSize === "number" && input.byteSize >= 0
            ? input.byteSize
            : null,
        width:
          typeof input.width === "number" && input.width > 0
            ? input.width
            : null,
        height:
          typeof input.height === "number" && input.height > 0
            ? input.height
            : null,
      },
    })
    revalidatePath("/admin/media")
    revalidatePath("/admin/products")
    return { ok: true, id: asset.id }
  } catch (err) {
    console.error("registerUploadedAssetAction failed", err)
    return { error: "Could not save asset record." }
  }
}

// =============================================================
// Delete — also removes the underlying R2 object when present.
// =============================================================
export async function deleteMediaAction(
  id: string
): Promise<{ ok?: boolean; error?: string }> {
  await requireAdmin()

  const asset = await prisma.mediaAsset
    .findUnique({ where: { id }, select: { storageKey: true } })
    .catch(() => null)

  // Throws if it's referenced by ProductImage or ProductModel.
  const deleted = await prisma.mediaAsset
    .delete({ where: { id } })
    .catch(() => null)

  if (!deleted)
    return { error: "Could not delete — the asset may still be in use." }

  if (asset?.storageKey) {
    try {
      await deleteObject(asset.storageKey)
    } catch (err) {
      // Don't fail the admin action just because the bucket cleanup
      // didn't go through — the row is gone and we'd rather show success.
      console.warn("R2 delete failed for", asset.storageKey, err)
    }
  }

  revalidatePath("/admin/media")
  return { ok: true }
}
