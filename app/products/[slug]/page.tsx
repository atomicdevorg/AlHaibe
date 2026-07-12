import Link from "next/link"
import { notFound } from "next/navigation"
import { Header } from "@/components/header"
import { Footer } from "@/components/footer"
import { prisma } from "@/lib/prisma"
import { ProductPurchase } from "./product-purchase"

export const dynamic = "force-dynamic"

export default async function ProductPage({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  const { slug } = await params

  const product = await prisma.product.findUnique({
    where: { slug },
    include: {
      department: true,
      images: { include: { asset: true }, orderBy: { sortOrder: "asc" } },
      models: { include: { asset: true }, orderBy: { sortOrder: "asc" } },
      fields: {
        include: { options: { orderBy: { sortOrder: "asc" } } },
        orderBy: { sortOrder: "asc" },
      },
    },
  })

  if (!product || !product.isPublished) notFound()

  return (
    <>
      <Header />
      <main className="pt-32 pb-20 lg:pt-40">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Link
            href={`/${product.department.slug}`}
            className="text-xs tracking-[0.2em] uppercase text-muted-foreground hover:text-foreground transition-colors"
          >
            ← {product.department.name}
          </Link>

          <div className="mt-6 grid lg:grid-cols-2 gap-12">
            {/* Gallery */}
            <div>
              {product.images[0] ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={product.images[0].asset.url}
                  alt={product.images[0].alt ?? product.name}
                  className="w-full aspect-[4/5] object-cover bg-secondary"
                />
              ) : (
                <div className="w-full aspect-[4/5] bg-secondary" />
              )}

              {product.images.length > 1 && (
                <div className="mt-3 grid grid-cols-4 gap-2">
                  {product.images.slice(1).map((img) => (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      key={img.id}
                      src={img.asset.url}
                      alt={img.alt ?? ""}
                      className="aspect-square object-cover bg-secondary"
                    />
                  ))}
                </div>
              )}
            </div>

            {/* Buy panel */}
            <div className="lg:sticky lg:top-32 lg:self-start">
              <p className="text-[11px] tracking-[0.25em] uppercase text-primary mb-3">
                {product.department.name}
              </p>
              <h1 className="font-serif text-4xl lg:text-5xl font-medium">
                {product.name}
              </h1>
              {product.meta && (
                <p className="mt-2 text-sm text-muted-foreground italic">
                  {product.meta}
                </p>
              )}

              <p className="mt-6 text-2xl font-serif">
                {product.price !== null
                  ? `${product.currency} ${Number(product.price).toLocaleString()}`
                  : (product.priceLabel ?? "Price on request")}
              </p>

              {product.badge && (
                <span className="inline-block mt-3 text-[10px] tracking-[0.2em] uppercase border border-foreground/30 px-2.5 py-1">
                  {product.badge}
                </span>
              )}

              {product.shortDescription && (
                <p className="mt-6 text-sm text-foreground/80 leading-relaxed">
                  {product.shortDescription}
                </p>
              )}

              {product.description && (
                <p className="mt-4 text-sm leading-relaxed text-foreground/70 whitespace-pre-line">
                  {product.description}
                </p>
              )}

              <div className="mt-8 pt-8 border-t border-border">
                <ProductPurchase
                  productId={product.id}
                  fields={product.fields.map((f) => ({
                    id: f.id,
                    label: f.label,
                    type: f.type,
                    required: f.required,
                    placeholder: f.placeholder ?? "",
                    helpText: f.helpText ?? "",
                    options: f.options.map((o) => ({
                      label: o.label,
                      value: o.value,
                    })),
                  }))}
                />
              </div>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </>
  )
}
