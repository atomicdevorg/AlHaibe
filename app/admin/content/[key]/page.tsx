import Link from "next/link"
import { notFound } from "next/navigation"
import { ArrowLeft } from "lucide-react"
import { prisma } from "@/lib/prisma"
import { BlockForm } from "./block-form"
import { ItemList } from "./item-list"
import { CreateItemForm } from "./create-item-form"

export const dynamic = "force-dynamic"

const KIND_LABELS: Record<string, string> = {
  HERO: "Hero",
  CTA: "Call to action",
  FEATURE_BANNER: "Feature banner",
  FEATURE_GRID: "Feature grid",
  TIMELINE: "Timeline",
  PROCESS: "Process",
  RICH_SECTIONS: "Rich sections",
}

/**
 * Whether this kind of block is expected to have child items. HERO / CTA /
 * FEATURE_BANNER are flat and have no children.
 */
const KINDS_WITH_ITEMS = new Set([
  "FEATURE_GRID",
  "TIMELINE",
  "PROCESS",
  "RICH_SECTIONS",
])

interface PageProps {
  params: Promise<{ key: string }>
}

export default async function AdminContentEditPage({ params }: PageProps) {
  const { key: rawKey } = await params
  const key = decodeURIComponent(rawKey)

  const block = await prisma.contentBlock.findUnique({
    where: { key },
    include: {
      items: { orderBy: { sortOrder: "asc" } },
    },
  })

  if (!block) notFound()

  const showItems = KINDS_WITH_ITEMS.has(block.kind)

  return (
    <div className="space-y-10">
      <div>
        <Link
          href="/admin/content"
          className="inline-flex items-center gap-2 text-xs text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          All content
        </Link>
      </div>

      <header>
        <p className="text-[11px] tracking-[0.25em] uppercase text-muted-foreground mb-2">
          {KIND_LABELS[block.kind] ?? block.kind}
        </p>
        <h1 className="font-serif text-3xl lg:text-4xl font-medium">
          {block.label}
        </h1>
        <p className="mt-2 text-xs text-muted-foreground font-mono">
          {block.key}
        </p>
      </header>

      <BlockForm
        id={block.id}
        eyebrow={block.eyebrow ?? ""}
        headline={block.headline ?? ""}
        body={block.body ?? ""}
        imageUrl={block.imageUrl ?? ""}
        imageAlt={block.imageAlt ?? ""}
        ctaLabel={block.ctaLabel ?? ""}
        ctaHref={block.ctaHref ?? ""}
        ctaLabel2={block.ctaLabel2 ?? ""}
        ctaHref2={block.ctaHref2 ?? ""}
        isPublished={block.isPublished}
      />

      {showItems && (
        <section className="space-y-4">
          <div className="flex items-end justify-between">
            <h2 className="font-serif text-2xl">Items</h2>
            <p className="text-xs text-muted-foreground">
              {block.items.length}{" "}
              {block.items.length === 1 ? "item" : "items"}
            </p>
          </div>

          <ItemList
            items={block.items.map((i) => ({
              id: i.id,
              iconName: i.iconName ?? "",
              eyebrow: i.eyebrow ?? "",
              title: i.title ?? "",
              body: i.body ?? "",
              imageUrl: i.imageUrl ?? "",
              imageAlt: i.imageAlt ?? "",
              href: i.href ?? "",
              ctaLabel: i.ctaLabel ?? "",
            }))}
          />

          <CreateItemForm blockId={block.id} />
        </section>
      )}
    </div>
  )
}
