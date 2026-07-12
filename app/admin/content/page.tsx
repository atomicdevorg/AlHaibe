import Link from "next/link"
import { ChevronRight } from "lucide-react"
import { prisma } from "@/lib/prisma"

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
 * Best-effort grouping for the content list. Block keys use dotted prefixes
 * like `home.hero`, `about.timeline`, `wood.cta` — the prefix becomes the
 * page bucket.
 */
const PAGE_LABELS: Record<string, string> = {
  home: "Home",
  about: "About",
  contact: "Contact",
  customOrders: "Custom orders",
  care: "Care",
  delivery: "Delivery",
  furniture: "Furniture",
  wood: "Wood",
  liveEdge: "Live edge",
  privacy: "Privacy",
  terms: "Terms",
}

export default async function AdminContentPage() {
  const blocks = await prisma.contentBlock.findMany({
    orderBy: { key: "asc" },
    include: { _count: { select: { items: true } } },
  })

  // Group by page prefix
  const groups = new Map<string, typeof blocks>()
  for (const b of blocks) {
    const page = b.key.split(".")[0] ?? "other"
    if (!groups.has(page)) groups.set(page, [])
    groups.get(page)!.push(b)
  }

  return (
    <div className="space-y-10">
      <header>
        <p className="text-[11px] tracking-[0.25em] uppercase text-muted-foreground mb-2">
          Marketing copy
        </p>
        <h1 className="font-serif text-3xl lg:text-4xl font-medium">
          Content blocks
        </h1>
        <p className="mt-2 text-sm text-muted-foreground max-w-xl">
          Hero copy, CTAs, feature grids, timelines, and the long-form sections
          on policy pages. Edit a block to update its title, body, image and
          children.
        </p>
      </header>

      <div className="space-y-8">
        {blocks.length === 0 && (
          <p className="bg-background border border-border p-12 text-center text-sm text-muted-foreground">
            No content blocks yet. Content blocks are created by the seed script
            (<span className="font-mono">prisma/seed-content.ts</span>).
          </p>
        )}
        {[...groups.entries()].map(([page, items]) => (
          <section key={page} className="bg-background border border-border">
            <h2 className="px-5 py-4 border-b border-border font-serif text-lg">
              {PAGE_LABELS[page] ?? page}
            </h2>
            <ul className="divide-y divide-border">
              {items.map((b) => (
                <li key={b.id}>
                  <Link
                    href={`/admin/content/${encodeURIComponent(b.key)}`}
                    className="flex items-center justify-between gap-4 px-5 py-4 hover:bg-secondary/40 transition-colors"
                  >
                    <div className="min-w-0">
                      <p className="text-sm">{b.label}</p>
                      <p className="text-[11px] text-muted-foreground font-mono truncate">
                        {b.key}
                      </p>
                    </div>
                    <div className="flex items-center gap-4 text-xs text-muted-foreground flex-shrink-0">
                      <span className="hidden sm:inline tracking-[0.2em] uppercase">
                        {KIND_LABELS[b.kind] ?? b.kind}
                      </span>
                      <span>
                        {b._count.items}{" "}
                        {b._count.items === 1 ? "item" : "items"}
                      </span>
                      {!b.isPublished && (
                        <span className="text-[10px] tracking-[0.2em] uppercase text-destructive">
                          Hidden
                        </span>
                      )}
                      <ChevronRight className="h-4 w-4" />
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </div>
  )
}
