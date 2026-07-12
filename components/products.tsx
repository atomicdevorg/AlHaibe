import Link from "next/link"
import dynamic from "next/dynamic"
import { Badge } from "@/components/ui/badge"
import { ProductCard } from "@/components/product-card"
import { listFeaturedProducts } from "@/lib/catalog"
import { getContentBlocks } from "@/lib/content"

const Viewer3D = dynamic(
  () => import("@/components/viewer-3d").then((mod) => mod.Viewer3D)
)

export async function Products() {
  const [products, blocks] = await Promise.all([
    listFeaturedProducts(8),
    getContentBlocks(["home.featured", "home.featuredBanner"]),
  ])

  const featured = blocks["home.featured"]
  const banner = blocks["home.featuredBanner"]

  return (
    <section className="py-24" id="shop">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 mb-12">
          <div>
            <p className="text-[11px] font-medium tracking-[0.25em] text-primary uppercase mb-4">
              {featured?.eyebrow ?? "Featured"}
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-medium text-foreground">
              {featured?.headline ?? "From the Gallery Floor"}
            </h2>
          </div>
          <Link
            href={featured?.ctaHref ?? "/products"}
            className="inline-flex items-center justify-center h-11 px-6 text-sm font-medium border border-foreground/20 text-foreground hover:bg-foreground hover:text-background transition-all w-fit"
          >
            {featured?.ctaLabel ?? "View All"}
          </Link>
        </div>

        {products.length === 0 ? (
          <div className="border border-dashed border-border py-16 text-center text-muted-foreground">
            New pieces are being added — please check back soon.
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {products.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}

        {/* 3D Feature Banner */}
        {banner && banner.isPublished && (
          <div className="mt-20 bg-secondary/50 border border-border/30 p-8 lg:p-12">
            <div className="grid lg:grid-cols-2 gap-8 items-center">
              <div>
                {banner.eyebrow && (
                  <Badge variant="outline" className="mb-4 rounded-none">
                    {banner.eyebrow}
                  </Badge>
                )}
                {banner.headline && (
                  <h3 className="font-serif text-2xl lg:text-3xl font-medium text-foreground">
                    {banner.headline}
                  </h3>
                )}
                {banner.body && (
                  <p className="mt-4 text-muted-foreground leading-relaxed">
                    {banner.body}
                  </p>
                )}
                {banner.ctaLabel && banner.ctaHref && (
                  <Link
                    href={banner.ctaHref}
                    className="inline-flex items-center justify-center h-11 px-6 text-sm font-medium border border-foreground/20 text-foreground hover:bg-foreground hover:text-background transition-all mt-6"
                  >
                    {banner.ctaLabel}
                  </Link>
                )}
              </div>
              <div className="h-64 lg:h-80 overflow-hidden bg-background border border-border/30">
                <Viewer3D className="w-full h-full" />
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  )
}
