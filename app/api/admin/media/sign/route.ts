import { NextResponse } from "next/server"
import { requireAdmin } from "@/lib/auth"
import {
  buildObjectKey,
  buildPublicUrl,
  presignUpload,
  r2IsConfigured,
  validateUpload,
  type MediaKindLite,
} from "@/lib/r2"

export const runtime = "nodejs"

interface PresignBody {
  fileName?: string
  contentType?: string
  contentLength?: number
  kind?: string
}

const KINDS: MediaKindLite[] = ["IMAGE", "MODEL_3D"]

// POST /api/admin/media/sign
//
// Body: { fileName, contentType, contentLength, kind }
// Returns: { uploadUrl, key, publicUrl, headers }
//
// The browser then PUTs the file to `uploadUrl` with the exact
// `Content-Type` it sent here (any drift will void the signature).
// After a 200 OK from R2, the client calls the
// `registerUploadedAssetAction` server action with `key` + `publicUrl`.
export async function POST(req: Request) {
  try {
    await requireAdmin()
  } catch {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  if (!r2IsConfigured()) {
    return NextResponse.json(
      {
        error:
          "R2 is not configured. Set R2_ACCOUNT_ID, R2_ACCESS_KEY_ID, R2_SECRET_ACCESS_KEY, R2_BUCKET, and R2_PUBLIC_BASE_URL in .env.",
      },
      { status: 503 }
    )
  }

  let body: PresignBody
  try {
    body = (await req.json()) as PresignBody
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 })
  }

  const fileName = (body.fileName ?? "").trim()
  const contentType = (body.contentType ?? "").trim()
  const contentLength =
    typeof body.contentLength === "number" ? body.contentLength : undefined
  const kindRaw = (body.kind ?? "IMAGE") as MediaKindLite
  const kind: MediaKindLite = KINDS.includes(kindRaw) ? kindRaw : "IMAGE"

  if (!fileName) {
    return NextResponse.json({ error: "fileName is required" }, { status: 400 })
  }
  if (!contentType) {
    return NextResponse.json(
      { error: "contentType is required" },
      { status: 400 }
    )
  }

  const v = validateUpload({ kind, contentType, contentLength })
  if (!v.ok) {
    return NextResponse.json({ error: v.error }, { status: 400 })
  }

  const key = buildObjectKey(kind, fileName)
  const uploadUrl = await presignUpload({
    key,
    contentType,
    contentLength,
    expiresInSeconds: 300,
  })
  const publicUrl = buildPublicUrl(key)

  return NextResponse.json({
    uploadUrl,
    key,
    publicUrl,
    headers: { "Content-Type": contentType },
  })
}
