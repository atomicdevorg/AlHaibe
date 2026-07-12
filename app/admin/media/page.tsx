import { prisma } from "@/lib/prisma"
import { MediaUploadForm } from "./upload-form"
import { DirectUploadForm } from "./direct-upload-form"
import { MediaTile } from "./media-tile"
import { r2IsConfigured } from "@/lib/r2"

export const dynamic = "force-dynamic"

export default async function AdminMediaPage() {
  const assets = await prisma.mediaAsset.findMany({
    orderBy: { createdAt: "desc" },
    include: {
      _count: {
        select: { productImages: true, productModels: true },
      },
    },
  })

  const r2Ready = r2IsConfigured()

  return (
    <div className="space-y-10">
      <header>
        <p className="text-[11px] tracking-[0.25em] uppercase text-muted-foreground mb-2">
          Library
        </p>
        <h1 className="font-serif text-3xl lg:text-4xl font-medium">Media</h1>
        <p className="mt-2 text-sm text-muted-foreground max-w-xl">
          Images and 3D models referenced by products. Upload directly to
          Cloudflare R2, or paste a URL to a file hosted elsewhere.
        </p>
      </header>

      {r2Ready ? (
        <DirectUploadForm />
      ) : (
        <div className="border border-dashed border-border bg-secondary/30 p-5 text-sm text-muted-foreground">
          R2 direct uploads are disabled — set <code>R2_ACCOUNT_ID</code>,{" "}
          <code>R2_ACCESS_KEY_ID</code>, <code>R2_SECRET_ACCESS_KEY</code>,{" "}
          <code>R2_BUCKET</code>, and <code>R2_PUBLIC_BASE_URL</code> in{" "}
          <code>.env</code> to enable.
        </div>
      )}

      <MediaUploadForm />

      <div className="bg-background border border-border p-6">
        {assets.length === 0 ? (
          <p className="py-12 text-center text-sm text-muted-foreground">
            No assets yet.
          </p>
        ) : (
          <ul className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
            {assets.map((a) => {
              const usage = a._count.productImages + a._count.productModels
              return (
                <MediaTile
                  key={a.id}
                  id={a.id}
                  url={a.url}
                  fileName={a.fileName}
                  kind={a.kind}
                  usage={usage}
                />
              )
            })}
          </ul>
        )}
      </div>
    </div>
  )
}
