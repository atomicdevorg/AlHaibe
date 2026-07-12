import Link from "next/link"
import { prisma } from "@/lib/prisma"
import { ProductForm, type ProductInitial } from "../product-form"
import { createProductAction } from "../actions"

export default async function NewProductPage() {
  const [departments, assets] = await Promise.all([
    prisma.department.findMany({
      orderBy: { sortOrder: "asc" },
      select: { id: true, name: true, slug: true },
    }),
    prisma.mediaAsset.findMany({
      orderBy: { createdAt: "desc" },
      select: { id: true, url: true, fileName: true, kind: true },
    }),
  ])

  const imageAssets = assets.filter((a) => a.kind === "IMAGE")
  const modelAssets = assets.filter((a) => a.kind === "MODEL_3D")

  const initial: ProductInitial = {
    name: "",
    slug: "",
    meta: "",
    shortDescription: "",
    description: "",
    departmentId: departments[0]?.id ?? "",
    price: "",
    priceLabel: "",
    currency: "USD",
    badge: "",
    inStock: true,
    isPublished: false,
    isFeatured: false,
    previewMode: "IMAGE_ONLY",
    modelAssetId: null,
    images: [],
    fields: [],
  }

  return (
    <div>
      <div className="mb-8">
        <Link
          href="/admin/products"
          className="text-xs tracking-[0.2em] uppercase text-muted-foreground hover:text-foreground transition-colors"
        >
          ← Back to products
        </Link>
        <h1 className="mt-3 font-serif text-3xl lg:text-4xl font-medium">New product</h1>
      </div>

      <ProductForm
        mode="create"
        initial={initial}
        departments={departments}
        imageAssets={imageAssets}
        modelAssets={modelAssets}
        action={createProductAction}
      />
    </div>
  )
}
