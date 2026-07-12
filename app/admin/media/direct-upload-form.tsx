"use client"

import { useRef, useState, useTransition } from "react"
import { toast } from "sonner"
import type { MediaKind } from "@/lib/generated/prisma/client"
import { registerUploadedAssetAction } from "./actions"

type Phase = "idle" | "signing" | "uploading" | "registering" | "done" | "error"

interface SignResponse {
  uploadUrl: string
  key: string
  publicUrl: string
  headers: Record<string, string>
}

// Read intrinsic dimensions from a File (best-effort; ignored on failure).
function readImageDimensions(
  file: File
): Promise<{ width: number; height: number } | null> {
  return new Promise((resolve) => {
    if (!file.type.startsWith("image/") || file.type === "image/svg+xml") {
      resolve(null)
      return
    }
    const url = URL.createObjectURL(file)
    const img = new Image()
    img.onload = () => {
      const out = { width: img.naturalWidth, height: img.naturalHeight }
      URL.revokeObjectURL(url)
      resolve(out)
    }
    img.onerror = () => {
      URL.revokeObjectURL(url)
      resolve(null)
    }
    img.src = url
  })
}

function inferKind(file: File): MediaKind {
  if (file.type.startsWith("image/")) return "IMAGE"
  // .glb / .gltf
  if (
    file.name.toLowerCase().endsWith(".glb") ||
    file.name.toLowerCase().endsWith(".gltf") ||
    file.type === "model/gltf-binary" ||
    file.type === "model/gltf+json"
  ) {
    return "MODEL_3D"
  }
  return "IMAGE"
}

function inferContentType(file: File): string {
  if (file.type) return file.type
  const lower = file.name.toLowerCase()
  if (lower.endsWith(".glb")) return "model/gltf-binary"
  if (lower.endsWith(".gltf")) return "model/gltf+json"
  return "application/octet-stream"
}

async function uploadWithProgress(
  url: string,
  file: File,
  headers: Record<string, string>,
  onProgress: (percent: number) => void
): Promise<void> {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest()
    xhr.open("PUT", url)
    for (const [k, v] of Object.entries(headers)) xhr.setRequestHeader(k, v)
    xhr.upload.onprogress = (e) => {
      if (e.lengthComputable) onProgress((e.loaded / e.total) * 100)
    }
    xhr.onload = () => {
      if (xhr.status >= 200 && xhr.status < 300) resolve()
      else reject(new Error(`Upload failed: ${xhr.status} ${xhr.statusText}`))
    }
    xhr.onerror = () => reject(new Error("Network error during upload"))
    xhr.send(file)
  })
}

export function DirectUploadForm() {
  const [phase, setPhase] = useState<Phase>("idle")
  const [progress, setProgress] = useState(0)
  const [error, setError] = useState<string | null>(null)
  const [, startTransition] = useTransition()
  const inputRef = useRef<HTMLInputElement>(null)

  async function handleFiles(files: FileList | null) {
    if (!files || files.length === 0) return
    setError(null)
    const list = Array.from(files)
    for (const file of list) {
      try {
        await uploadOne(file)
      } catch (err) {
        const msg = err instanceof Error ? err.message : "Upload failed"
        setError(msg)
        setPhase("error")
        toast.error(msg)
        return
      }
    }
    setPhase("done")
    setProgress(0)
    if (inputRef.current) inputRef.current.value = ""
    toast.success(
      list.length === 1 ? "File uploaded." : `${list.length} files uploaded.`
    )
  }

  async function uploadOne(file: File) {
    const kind = inferKind(file)
    const contentType = inferContentType(file)

    setPhase("signing")
    setProgress(0)

    const signRes = await fetch("/api/admin/media/sign", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        fileName: file.name,
        contentType,
        contentLength: file.size,
        kind,
      }),
    })

    if (!signRes.ok) {
      const payload = (await signRes.json().catch(() => ({}))) as {
        error?: string
      }
      throw new Error(payload.error ?? `Sign failed (${signRes.status})`)
    }

    const sig = (await signRes.json()) as SignResponse

    setPhase("uploading")
    await uploadWithProgress(sig.uploadUrl, file, sig.headers, setProgress)

    setPhase("registering")
    const dims = await readImageDimensions(file).catch(() => null)

    const result = await new Promise<{ ok?: boolean; error?: string }>(
      (resolve) => {
        startTransition(async () => {
          const r = await registerUploadedAssetAction({
            storageKey: sig.key,
            publicUrl: sig.publicUrl,
            fileName: file.name,
            kind,
            mimeType: contentType,
            byteSize: file.size,
            width: dims?.width ?? null,
            height: dims?.height ?? null,
          })
          resolve(r)
        })
      }
    )

    if (result.error) throw new Error(result.error)
  }

  const busy =
    phase === "signing" || phase === "uploading" || phase === "registering"

  const phaseLabel: Record<Phase, string> = {
    idle: "Drop files here, or click to browse.",
    signing: "Requesting upload URL…",
    uploading: `Uploading ${Math.round(progress)}%`,
    registering: "Saving asset…",
    done: "Uploaded.",
    error: "Upload failed.",
  }

  return (
    <div className="bg-background border border-border p-5">
      <h2 className="font-serif text-lg font-medium mb-1">Upload to R2</h2>
      <p className="text-xs text-muted-foreground mb-4">
        Files are sent directly to Cloudflare R2 — they don't pass through this
        server. Images up to 25 MB, models up to 200 MB.
      </p>

      <label
        className={`block border border-dashed border-border bg-secondary/30 px-4 py-10 text-center cursor-pointer transition-colors ${
          busy ? "opacity-60 pointer-events-none" : "hover:bg-secondary/60"
        }`}
        onDragOver={(e) => {
          e.preventDefault()
        }}
        onDrop={(e) => {
          e.preventDefault()
          if (!busy) handleFiles(e.dataTransfer.files)
        }}
      >
        <input
          ref={inputRef}
          type="file"
          multiple
          accept="image/*,.glb,.gltf,model/gltf-binary,model/gltf+json"
          className="sr-only"
          onChange={(e) => handleFiles(e.currentTarget.files)}
        />
        <p className="text-sm">{phaseLabel[phase]}</p>
        {phase === "uploading" && (
          <div className="mt-3 mx-auto h-1.5 w-64 bg-border overflow-hidden">
            <div
              className="h-full bg-foreground transition-[width] duration-150"
              style={{ width: `${progress}%` }}
            />
          </div>
        )}
      </label>

      {error && (
        <p className="mt-3 text-xs text-destructive break-words">{error}</p>
      )}
    </div>
  )
}
