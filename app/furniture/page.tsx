import type { Metadata } from "next"
import Link from "next/link"
import { Header } from "@/components/header"
import { Footer } from "@/components/footer"
import { Newsletter } from "@/components/newsletter"
import { DepartmentHero } from "@/components/department-hero"
import { ProductCard } from "@/components/product-card"
import { departmentBySlug } from "@/lib/site"
import { listProductsByDepartment } from "@/lib/catalog"
import { getContentBlock } from "@/lib/content"

const department = departmentBySlug("furniture")

export const metadata: Metadata = {
  title: `${department.name} — Galerie Antoine El Haibe`,
  description: department.description,
}

export const dynamic = "force-dynamic"

export default async function FurniturePage() {
  const [products, cta] = await Promise.all([
    listProductsByDepartment("furniture"),
    getContentBlock("furniture.cta"),
  ])

  return (
    <main className="min-h-screen bg-background">
      <Header />
      <DepartmentHero department={department} />

      <section className="py-20 border-b border-border/30">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 mb-10">
            <div>
              <p className="text-[11px] font-medium tracking-[0.25em] text-primary uppercase mb-3">
                {department.shortName}
              </p>
              <h2 className="font-serif text-3xl sm:text-4xl font-medium text-foreground">
                The collection
              </h2>
              <p className="mt-3 text-muted-foreground max-w-2xl">{department.blurb}</p>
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
