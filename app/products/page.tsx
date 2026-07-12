import type { Metadata } from "next"
import { Header } from "@/components/header"
import { Footer } from "@/components/footer"
import { ProductCard } from "@/components/product-card"
import { listAllProducts } from "@/lib/catalog"

export const metadata: Metadata = {
  title: "All pieces — Galerie Antoine El Haibe",
  description:
    "Furniture, firewood, iron stands and live-edge slabs — the full Galerie Antoine El Haibe collection.",
}

export const dynamic = "force-dynamic"

export default async function AllProductsPage(props: {
  searchParams?: Promise<{ q?: string }>
}) {
  const searchParams = await props.searchParams
  const q = searchParams?.q

  const products = await listAllProducts(q)

  return (
    <>
      <Header />
      <main className="pt-32 pb-20 lg:pt-40">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-12 pb-8 border-b border-border">
            <p className="text-[11px] tracking-[0.25em] uppercase text-primary mb-2">
              The collection
            </p>
            <h1 className="font-serif text-4xl lg:text-5xl font-medium text-foreground">
              {q ? `Search results for "${q}"` : "Every piece in the gallery"}
            </h1>
            <p className="mt-3 text-muted-foreground max-w-2xl">
              {q 
                ? "Showing matches from our collection."
                : "Workshop-built furniture, sourced antiques, dry firewood, iron stands, and French live-edge slabs — all in one place."
              }
            </p>
          </div>

          {products.length === 0 ? (
            <div className="border border-dashed border-border py-20 text-center text-muted-foreground">
              {q 
                ? `No products found matching "${q}". Please try a different search term.` 
                : "The catalogue is being prepared — please check back soon."
              }
            </div>
          ) : (
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {products.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </div>
      </main>
      <Footer />
    </>
  )
}
