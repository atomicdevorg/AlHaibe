import "server-only"
import { prisma } from "@/lib/prisma"
import type { ProductCardData } from "@/components/product-card"

const productListInclude = {
  department: { select: { slug: true, name: true, shortName: true } },
  images: {
    take: 1,
    orderBy: { sortOrder: "asc" as const },
    include: { asset: { select: { url: true } } },
  },
}

type ProductWithRelations = {
  id: string
  slug: string
  name: string
  meta: string | null
  shortDescription: string | null
  badge: string | null
  price: { toString(): string } | null
  priceLabel: string | null
  currency: string
  department: { slug: string; name: string; shortName: string }
  images: { alt: string | null; asset: { url: string } }[]
}

function toCardData(p: ProductWithRelations): ProductCardData {
  return {
    id: p.id,
    slug: p.slug,
    name: p.name,
    meta: p.meta,
    shortDescription: p.shortDescription,
    badge: p.badge,
    price: p.price !== null ? Number(p.price.toString()) : null,
    priceLabel: p.priceLabel,
    currency: p.currency,
    imageUrl: p.images[0]?.asset.url ?? null,
    imageAlt: p.images[0]?.alt ?? null,
    departmentSlug: p.department.slug,
    departmentName: p.department.shortName || p.department.name,
  }
}

// =============================================================
// Departments — list helper for nav/hero/footer that needs to
// reflect what's in the DB rather than the hardcoded fallback in
// `lib/site.ts`.
// =============================================================

export type DepartmentListItem = {
  id: string
  slug: string
  name: string
  shortName: string
  tagline: string
  blurb: string | null
  heroImage: string | null
  href: string
  sortOrder: number
}

export async function listDepartments(): Promise<DepartmentListItem[]> {
  const rows = await prisma.department.findMany({
    where: { isActive: true },
    orderBy: { sortOrder: "asc" },
    select: {
      id: true,
      slug: true,
      name: true,
      shortName: true,
      tagline: true,
      blurb: true,
      heroImage: true,
      sortOrder: true,
    },
  })
  return rows.map((r) => ({
    id: r.id,
    slug: r.slug,
    name: r.name,
    shortName: r.shortName,
    tagline: r.tagline,
    blurb: r.blurb,
    heroImage: r.heroImage,
    sortOrder: r.sortOrder,
    href: `/${r.slug}`,
  }))
}

export async function listFeaturedProducts(limit = 8): Promise<ProductCardData[]> {
  const items = await prisma.product.findMany({
    where: { isPublished: true, isFeatured: true },
    orderBy: [{ sortOrder: "asc" }, { updatedAt: "desc" }],
    take: limit,
    include: productListInclude,
  })
  return items.map(toCardData)
}

export async function listProductsByDepartment(
  departmentSlug: string
): Promise<ProductCardData[]> {
  const items = await prisma.product.findMany({
    where: {
      isPublished: true,
      department: { slug: departmentSlug },
    },
    orderBy: [{ sortOrder: "asc" }, { updatedAt: "desc" }],
    include: productListInclude,
  })
  return items.map(toCardData)
}

export async function listAllProducts(searchQuery?: string): Promise<ProductCardData[]> {
  const whereClause: any = { isPublished: true }

  if (searchQuery) {
    whereClause.OR = [
      { name: { contains: searchQuery, mode: "insensitive" } },
      { description: { contains: searchQuery, mode: "insensitive" } },
      { shortDescription: { contains: searchQuery, mode: "insensitive" } },
    ]
  }

  const items = await prisma.product.findMany({
    where: whereClause,
    orderBy: [{ sortOrder: "asc" }, { updatedAt: "desc" }],
    include: productListInclude,
  })
  return items.map(toCardData)
}
