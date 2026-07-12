import Link from "next/link"
import { Badge } from "@/components/ui/badge"

export interface ProductCardData {
  id: string
  slug: string
  name: string
  meta: string | null
  shortDescription: string | null
  badge: string | null
  price: number | null
  priceLabel: string | null
  currency: string
  imageUrl: string | null
  imageAlt: string | null
  departmentSlug: string
  departmentName: string
}

export function ProductCard({ product }: { product: ProductCardData }) {
  const priceText =
    product.price !== null
      ? `${product.currency} ${product.price.toLocaleString()}`
      : (product.priceLabel ?? "Price on request")

  return (
    <Link href={`/products/${product.slug}`} className="group block">
      <div className="relative aspect-[3/4] overflow-hidden bg-muted mb-4">
        {product.imageUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={product.imageUrl}
            alt={product.imageAlt ?? product.name}
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="w-full h-full bg-secondary" />
        )}

        {product.badge && (
          <Badge
            className="absolute top-3 left-3 rounded-none"
            variant={product.badge.toLowerCase() === "in stock" ? "default" : "secondary"}
          >
            {product.badge}
          </Badge>
        )}

        <div className="absolute inset-0 bg-foreground/0 group-hover:bg-foreground/5 transition-colors duration-300 pointer-events-none" />
      </div>

      <p className="text-[10px] font-medium tracking-[0.18em] text-primary uppercase">
        {product.departmentName}
      </p>
      <h3 className="font-medium text-foreground mt-1.5 group-hover:text-primary transition-colors">
        {product.name}
      </h3>
      {product.meta && (
        <p className="text-sm text-muted-foreground mt-1">{product.meta}</p>
      )}
      <p className="text-sm mt-2 font-medium">{priceText}</p>
    </Link>
  )
}
