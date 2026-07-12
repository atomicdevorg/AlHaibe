import "server-only"
import { prisma } from "@/lib/prisma"

// =============================================================
// SiteSetting — key/value strings managed in /admin/site
// =============================================================

export type SiteSettings = Record<string, string>

let _settingsCache: SiteSettings | null = null
let _settingsCacheAt = 0
const SETTINGS_TTL_MS = 5_000 // tiny TTL — admin edits should appear immediately

/**
 * Loads all SiteSetting rows into a {key: value} map. Lightly cached for the
 * duration of a request burst so multiple components on one page don't each
 * hit the DB.
 */
export async function getSiteSettings(): Promise<SiteSettings> {
  const now = Date.now()
  if (_settingsCache && now - _settingsCacheAt < SETTINGS_TTL_MS) {
    return _settingsCache
  }
  let rows
  try {
    rows = await prisma.siteSetting.findMany()
  } catch (err) {
    // Settings decorate every page (header/footer) — a DB blip here should
    // not take the whole site down. Serve the stale cache if we have one,
    // otherwise an empty map so callers fall back to their defaults.
    console.error("[settings] load failed", err)
    return _settingsCache ?? {}
  }
  const map: SiteSettings = {}
  for (const r of rows) map[r.key] = r.value
  _settingsCache = map
  _settingsCacheAt = now
  return map
}

export function invalidateSiteSettings() {
  _settingsCache = null
  _settingsCacheAt = 0
}

/** Read a single setting with a fallback. */
export async function getSetting(key: string, fallback = ""): Promise<string> {
  const all = await getSiteSettings()
  return all[key] ?? fallback
}

// =============================================================
// Testimonial
// =============================================================

export type TestimonialData = {
  id: string
  quote: string
  authorName: string
  authorContext: string | null
  rating: number
  departmentSlug: string | null
}

export async function listPublishedTestimonials(): Promise<TestimonialData[]> {
  const rows = await prisma.testimonial.findMany({
    where: { isPublished: true },
    orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
  })
  return rows.map((r) => ({
    id: r.id,
    quote: r.quote,
    authorName: r.authorName,
    authorContext: r.authorContext,
    rating: r.rating,
    departmentSlug: r.departmentSlug,
  }))
}

// =============================================================
// ContentBlock — keyed marketing-copy blocks with items
// =============================================================

export type ContentItemData = {
  id: string
  iconName: string | null
  eyebrow: string | null
  title: string | null
  body: string | null
  imageUrl: string | null
  imageAlt: string | null
  href: string | null
  ctaLabel: string | null
}

export type ContentBlockData = {
  id: string
  key: string
  label: string
  kind:
    | "HERO"
    | "CTA"
    | "FEATURE_BANNER"
    | "FEATURE_GRID"
    | "TIMELINE"
    | "PROCESS"
    | "RICH_SECTIONS"
  eyebrow: string | null
  headline: string | null
  body: string | null
  imageUrl: string | null
  imageAlt: string | null
  ctaLabel: string | null
  ctaHref: string | null
  ctaLabel2: string | null
  ctaHref2: string | null
  isPublished: boolean
  items: ContentItemData[]
}

function toBlockData(
  row: NonNullable<Awaited<ReturnType<typeof prisma.contentBlock.findUnique>>> & {
    items: Awaited<ReturnType<typeof prisma.contentItem.findMany>>
  }
): ContentBlockData {
  return {
    id: row.id,
    key: row.key,
    label: row.label,
    kind: row.kind,
    eyebrow: row.eyebrow,
    headline: row.headline,
    body: row.body,
    imageUrl: row.imageUrl,
    imageAlt: row.imageAlt,
    ctaLabel: row.ctaLabel,
    ctaHref: row.ctaHref,
    ctaLabel2: row.ctaLabel2,
    ctaHref2: row.ctaHref2,
    isPublished: row.isPublished,
    items: row.items
      .slice()
      .sort((a, b) => a.sortOrder - b.sortOrder)
      .map((i) => ({
        id: i.id,
        iconName: i.iconName,
        eyebrow: i.eyebrow,
        title: i.title,
        body: i.body,
        imageUrl: i.imageUrl,
        imageAlt: i.imageAlt,
        href: i.href,
        ctaLabel: i.ctaLabel,
      })),
  }
}

export async function getContentBlock(
  key: string
): Promise<ContentBlockData | null> {
  const row = await prisma.contentBlock.findUnique({
    where: { key },
    include: { items: true },
  })
  if (!row) return null
  return toBlockData(row)
}

export async function listAllContentBlocks(): Promise<ContentBlockData[]> {
  const rows = await prisma.contentBlock.findMany({
    include: { items: true },
    orderBy: { key: "asc" },
  })
  return rows.map((r) => toBlockData(r))
}

/**
 * Convenience: fetch many blocks in one query and return them keyed by `key`.
 * Useful when a single page needs several blocks.
 */
export async function getContentBlocks(
  keys: string[]
): Promise<Record<string, ContentBlockData>> {
  const rows = await prisma.contentBlock.findMany({
    where: { key: { in: keys } },
    include: { items: true },
  })
  const map: Record<string, ContentBlockData> = {}
  for (const r of rows) map[r.key] = toBlockData(r)
  return map
}
