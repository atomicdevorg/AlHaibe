"use client"

import { useTransition } from "react"
import { Trash2, Box } from "lucide-react"
import { toast } from "sonner"
import type { MediaKind } from "@/lib/generated/prisma/client"
import { deleteMediaAction } from "./actions"

interface Props {
  id: string
  url: string
  fileName: string
  kind: MediaKind
  usage: number
}

export function MediaTile({ id, url, fileName, kind, usage }: Props) {
  const [pending, startTransition] = useTransition()

  return (
    <li className="border border-border bg-background group relative">
      <div className="aspect-square w-full bg-secondary flex items-center justify-center overflow-hidden">
        {kind === "IMAGE" ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={url}
            alt=""
            className="w-full h-full object-cover"
          />
        ) : (
          <Box className="h-10 w-10 text-muted-foreground" />
        )}
      </div>
      <div className="p-2.5">
        <p className="text-xs truncate" title={fileName}>
          {fileName}
        </p>
        <div className="mt-1 flex items-center justify-between text-[10px] text-muted-foreground">
          <span className="tracking-[0.15em] uppercase">
            {kind === "IMAGE" ? "Image" : "3D"}
          </span>
          <span>
            {usage} {usage === 1 ? "use" : "uses"}
          </span>
        </div>
      </div>
      <button
        disabled={usage > 0 || pending}
        onClick={() => {
          if (!confirm(`Delete "${fileName}"?`)) return
          startTransition(async () => {
            const res = await deleteMediaAction(id)
            if (res?.error) toast.error(res.error)
            else toast.success("Asset deleted.")
          })
        }}
        title={usage > 0 ? "Remove from products first" : "Delete"}
        aria-label={`Delete ${fileName}`}
        className="absolute top-2 right-2 h-7 w-7 flex items-center justify-center bg-background/90 border border-border opacity-100 lg:opacity-0 lg:group-hover:opacity-100 focus-visible:opacity-100 hover:text-destructive disabled:opacity-30 transition-opacity"
      >
        <Trash2 className="h-3.5 w-3.5" />
      </button>
    </li>
  )
}
