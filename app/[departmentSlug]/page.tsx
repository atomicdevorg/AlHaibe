import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import { Header } from "@/components/header"
import { Footer } from "@/components/footer"
import { Newsletter } from "@/components/newsletter"
import { DepartmentHero } from "@/components/department-hero"
import { ProductCard } from "@/components/product-card"
import { prisma } from "@/lib/prisma"
import { listProductsByDepartment } from "@/lib/catalog"
import { getContentBlock } from "@/lib/content"

export const dynamic = "force-dynamic"

const FALLBACK_HERO_IMAGE =
  "https://images.unsplash.com/photo-1538688525198-9b88f6f53126?q=80&w=2070&auto=format&fit=crop"

function parseHighlights(raw: unknown): string[] | undefined {
  if (!Array.isArray(raw)) return undefined
  const out = raw.filter((v): v is string => typeof v === "string")
  return out.length > 0 ? out : undefined
}

async function loadDepartment(slug: string) {
  return prisma.department.findUnique({ where: { slug } })
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ departmentSlug: string }>
}): Promise<Metadata> {
  const { departmentSlug } = await params
  const dept = await loadDepartment(departmentSlug)
  if (!dept || !dept.isActive) {
    return { title: "Department — Galerie Antoine El Haibe" }
  }
  return {
    title: `${dept.name} — Galerie Antoine El Haibe`,
    description: dept.description,
  }
}

export default async function DepartmentBySlugPage({
  params,
}: {
  params: Promise<{ departmentSlug: string }>
}) {
  const { departmentSlug } = await params
  const dept = await loadDepartment(departmentSlug)
  if (!dept || !dept.isActive) notFound()

  const [products, cta] = await Promise.all([
    listProductsByDepartment(departmentSlug),
    getContentBlock(`${departmentSlug}.cta`),
  ])

  const heroData = {
    slug: dept.slug,
    name: dept.name,
    shortName: dept.shortName,
    tagline: dept.tagline,
    description: dept.description,
    image: dept.heroImage ?? FALLBACK_HERO_IMAGE,
    highlights: parseHighlights(dept.highlights),
  }

  return (
    <main className="min-h-screen bg-background">
      <Header />
      <DepartmentHero department={heroData} />

      <section className="py-20 border-b border-border/30">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 mb-10">
            <div>
              <p className="text-[11px] font-medium tracking-[0.25em] text-primary uppercase mb-3">
                {dept.shortName}
              </p>
              <h2 className="font-serif text-3xl sm:text-4xl font-medium text-foreground">
                The collection
              </h2>
              {dept.blurb && (
                <p className="mt-3 text-muted-foreground max-w-2xl">{dept.blurb}</p>
              )}
            </div>
          </div>

          {products.length === 0 ? (
            <div className="border border-dashed border-border py-16 text-center text-muted-foreground">
              The next pieces are coming out of the workshop — please check back soon.
            </div>
          ) : (
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {products.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </div>
      </section>

      {cta && cta.isPublished && (
        <section className="py-20 bg-secondary/30">
          <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8 text-center">
            {cta.eyebrow && (
              <p className="text-[11px] font-medium tracking-[0.25em] text-primary uppercase mb-3">
                {cta.eyebrow}
              </p>
            )}
            {cta.headline && (
              <h2 className="font-serif text-3xl sm:text-4xl font-medium text-foreground">
                {cta.headline}
              </h2>
            )}
            {cta.body && (
              <p className="mt-4 text-muted-foreground leading-relaxed">{cta.body}</p>
            )}
            {cta.ctaLabel && cta.ctaHref && (
              <Link
                href={cta.ctaHref}
                className="inline-flex items-center justify-center gap-2 h-12 px-8 mt-8 bg-foreground text-background text-sm font-medium hover:bg-foreground/90 transition-colors"
              >
                {cta.ctaLabel}
              </Link>
            )}
          </div>
        </section>
      )}

      <Newsletter />
      <Footer />
    </main>
  )
}
