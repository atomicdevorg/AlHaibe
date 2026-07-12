import type { Metadata } from "next"
import Link from "next/link"
import dynamicImport from "next/dynamic"
import { Header } from "@/components/header"
import { Footer } from "@/components/footer"
import { Newsletter } from "@/components/newsletter"
import { DepartmentHero } from "@/components/department-hero"
import { ProductCard } from "@/components/product-card"
import { departmentBySlug } from "@/lib/site"
import { listProductsByDepartment } from "@/lib/catalog"
import { getContentBlocks } from "@/lib/content"

const department = departmentBySlug("live-edge")

const Viewer3D = dynamicImport(
  () => import("@/components/viewer-3d").then((m) => m.Viewer3D)
)

export const metadata: Metadata = {
  title: `${department.name} — Galerie Antoine El Haibe`,
  description: department.description,
}

export const dynamic = "force-dynamic"

export default async function LiveEdgePage() {
  const [products, blocks] = await Promise.all([
    listProductsByDepartment("live-edge"),
    getContentBlocks([
      "liveEdge.preview",
      "liveEdge.inventoryHeader",
      "liveEdge.process",
      "liveEdge.upholsteryCta",
    ]),
  ])

  const preview = blocks["liveEdge.preview"]
  const inventory = blocks["liveEdge.inventoryHeader"]
  const process = blocks["liveEdge.process"]
  const upholstery = blocks["liveEdge.upholsteryCta"]

  return (
    <main className="min-h-screen bg-background">
      <Header />
      <DepartmentHero department={department} />

      {/* 3D Preview */}
      {preview && preview.isPublished && (
        <section className="py-20 border-b border-border/30">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="grid lg:grid-cols-2 gap-10 items-center">
              <div>
                {preview.eyebrow && (
                  <p className="text-[11px] font-medium tracking-[0.25em] text-primary uppercase mb-3">
                    {preview.eyebrow}
                  </p>
                )}
                {preview.headline && (
                  <h2 className="font-serif text-3xl sm:text-4xl font-medium text-foreground">
                    {preview.headline}
                  </h2>
                )}
                {preview.body && (
                  <p className="mt-4 text-muted-foreground leading-relaxed">
                    {preview.body}
                  </p>
                )}
                {preview.ctaLabel && preview.ctaHref && (
                  <Link
                    href={preview.ctaHref}
                    className="inline-flex items-center justify-center gap-2 h-12 px-8 mt-8 bg-foreground text-background text-sm font-medium hover:bg-foreground/90 transition-colors"
                  >
                    {preview.ctaLabel}
                  </Link>
                )}
              </div>
              <div className="aspect-[4/3] overflow-hidden bg-secondary/40 border border-border/40">
                <Viewer3D className="w-full h-full" />
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Slab Inventory */}
      <section className="py-20 border-b border-border/30">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-10">
            {inventory && inventory.isPublished ? (
              <>
                {inventory.eyebrow && (
                  <p className="text-[11px] font-medium tracking-[0.25em] text-primary uppercase mb-3">
                    {inventory.eyebrow}
                  </p>
                )}
                {inventory.headline && (
                  <h2 className="font-serif text-3xl sm:text-4xl font-medium text-foreground">
                    {inventory.headline}
                  </h2>
                )}
                {inventory.body && (
                  <p className="mt-3 text-muted-foreground max-w-2xl leading-relaxed">
                    {inventory.body}
                  </p>
                )}
              </>
            ) : (
              <>
                <p className="text-[11px] font-medium tracking-[0.25em] text-primary uppercase mb-3">
                  In Stock
                </p>
                <h2 className="font-serif text-3xl sm:text-4xl font-medium text-foreground">
                  Current slab inventory
                </h2>
              </>
            )}
          </div>

          {products.length === 0 ? (
            <div className="border border-dashed border-border py-16 text-center text-muted-foreground">
              The next shipment of slabs is on its way — please check back soon.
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

      {/* Process */}
      {process && process.isPublished && process.items.length > 0 && (
        <section className="py-20 bg-secondary/30">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="mb-12 text-center">
              {process.eyebrow && (
                <p className="text-[11px] font-medium tracking-[0.25em] text-primary uppercase mb-3">
                  {process.eyebrow}
                </p>
              )}
              {process.headline && (
                <h2 className="font-serif text-3xl sm:text-4xl font-medium text-foreground">
                  {process.headline}
                </h2>
              )}
            </div>

            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {process.items.map((p) => (
                <div key={p.id} className="border-t border-foreground/20 pt-5">
                  {p.eyebrow && (
                    <p className="font-serif text-3xl text-primary/70">{p.eyebrow}</p>
                  )}
                  {p.title && (
                    <h3 className="font-serif text-lg font-medium text-foreground mt-3">
                      {p.title}
                    </h3>
                  )}
                  {p.body && (
                    <p className="text-sm text-muted-foreground mt-2 leading-relaxed">
                      {p.body}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Upholstery note */}
      {upholstery && upholstery.isPublished && (
        <section className="py-20">
          <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8 text-center">
            {upholstery.eyebrow && (
              <p className="text-[11px] font-medium tracking-[0.25em] text-primary uppercase mb-3">
                {upholstery.eyebrow}
              </p>
            )}
            {upholstery.headline && (
              <h2 className="font-serif text-3xl sm:text-4xl font-medium text-foreground">
                {upholstery.headline}
              </h2>
            )}
            {upholstery.body && (
              <p className="mt-4 text-muted-foreground leading-relaxed">
                {upholstery.body}
              </p>
            )}
            {upholstery.ctaLabel && upholstery.ctaHref && (
              <Link
                href={upholstery.ctaHref}
                className="inline-flex items-center justify-center gap-2 h-12 px-8 mt-8 bg-foreground text-background text-sm font-medium hover:bg-foreground/90 transition-colors"
              >
                {upholstery.ctaLabel}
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
