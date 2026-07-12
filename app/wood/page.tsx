import type { Metadata } from "next"
import Link from "next/link"
import { Header } from "@/components/header"
import { Footer } from "@/components/footer"
import { Newsletter } from "@/components/newsletter"
import { DepartmentHero } from "@/components/department-hero"
import { ProductCard } from "@/components/product-card"
import { departmentBySlug } from "@/lib/site"
import { listProductsByDepartment } from "@/lib/catalog"
import { getContentBlocks } from "@/lib/content"
import { resolveIcon } from "@/lib/icons"

const department = departmentBySlug("wood")

export const metadata: Metadata = {
  title: `${department.name} — Galerie Antoine El Haibe`,
  description: department.description,
}

export const dynamic = "force-dynamic"

export default async function WoodPage() {
  const [products, blocks] = await Promise.all([
    listProductsByDepartment("wood"),
    getContentBlocks(["wood.catalogueHeader", "wood.accessories", "wood.cta"]),
  ])

  const header = blocks["wood.catalogueHeader"]
  const accessories = blocks["wood.accessories"]
  const cta = blocks["wood.cta"]

  return (
    <main className="min-h-screen bg-background">
      <Header />
      <DepartmentHero department={department} />

      {/* Catalogue */}
      <section className="py-20 border-b border-border/30">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-10">
            {header && header.isPublished ? (
              <>
                {header.eyebrow && (
                  <p className="text-[11px] font-medium tracking-[0.25em] text-primary uppercase mb-3">
                    {header.eyebrow}
                  </p>
                )}
                {header.headline && (
                  <h2 className="font-serif text-3xl sm:text-4xl font-medium text-foreground">
                    {header.headline}
                  </h2>
                )}
                {header.body && (
                  <p className="mt-3 text-muted-foreground max-w-2xl leading-relaxed">
                    {header.body}
                  </p>
                )}
              </>
            ) : (
              <>
                <p className="text-[11px] font-medium tracking-[0.25em] text-primary uppercase mb-3">
                  Firewood & Stands
                </p>
                <h2 className="font-serif text-3xl sm:text-4xl font-medium text-foreground">
                  Cut to 30 cm. Bagged. Ready to burn.
                </h2>
              </>
            )}
          </div>

          {products.length === 0 ? (
            <div className="border border-dashed border-border py-16 text-center text-muted-foreground">
              Stock is being prepared — please check back soon.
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

      {/* What we offer */}
      {accessories && accessories.isPublished && accessories.items.length > 0 && (
        <section className="py-20 bg-secondary/30 border-b border-border/30">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="mb-10">
              {accessories.eyebrow && (
                <p className="text-[11px] font-medium tracking-[0.25em] text-primary uppercase mb-3">
                  {accessories.eyebrow}
                </p>
              )}
              {accessories.headline && (
                <h2 className="font-serif text-3xl sm:text-4xl font-medium text-foreground">
                  {accessories.headline}
                </h2>
              )}
            </div>

            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {accessories.items.map((a) => {
                const Icon = resolveIcon(a.iconName)
                return (
                  <div
                    key={a.id}
                    className="bg-background p-6 border border-border/40"
                  >
                    {Icon && (
                      <span className="inline-flex items-center justify-center w-10 h-10 bg-secondary text-foreground mb-4">
                        <Icon className="h-5 w-5" />
                      </span>
                    )}
                    {a.title && (
                      <h3 className="font-serif text-lg font-medium text-foreground">
                        {a.title}
                      </h3>
                    )}
                    {a.body && (
                      <p className="text-sm text-muted-foreground mt-2 leading-relaxed">
                        {a.body}
                      </p>
                    )}
                  </div>
                )
              })}
            </div>
          </div>
        </section>
      )}

      {/* CTA */}
      {cta && cta.isPublished && (
        <section className="py-20">
          <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8 text-center">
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
