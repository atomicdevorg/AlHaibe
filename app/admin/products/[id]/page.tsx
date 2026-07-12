import Link from "next/link"
import { notFound } from "next/navigation"
import { prisma } from "@/lib/prisma"
import { ProductForm, type ProductInitial } from "../product-form"
import { updateProductAction, deleteProductAction } from "../actions"
import { DeleteProductButton } from "./delete-button"

export default async function EditProductPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params

  const [product, departments, assets] = await Promise.all([
    prisma.product.findUnique({
      where: { id },
      include: {
        images: { include: { asset: true }, orderBy: { sortOrder: "asc" } },
        models: { include: { asset: true }, orderBy: { sortOrder: "asc" } },
        fields: {
          include: { options: { orderBy: { sortOrder: "asc" } } },
          orderBy: { sortOrder: "asc" },
        },
      },
    }),
    prisma.department.findMany({
      orderBy: { sortOrder: "asc" },
      select: { id: true, name: true, slug: true },
    }),
    prisma.mediaAsset.findMany({
      orderBy: { createdAt: "desc" },
      select: { id: true, url: true, fileName: true, kind: true },
    }),
  ])

  if (!product) notFound()

  const imageAssets = assets.filter((a) => a.kind === "IMAGE")
  const modelAssets = assets.filter((a) => a.kind === "MODEL_3D")

  const initial: ProductInitial = {
    name: product.name,
    slug: product.slug,
    meta: product.meta ?? "",
    shortDescription: product.shortDescription ?? "",
    description: product.description ?? "",
    departmentId: product.departmentId,
    price: product.price !== null ? String(product.price) : "",
    priceLabel: product.priceLabel ?? "",
    currency: product.currency,
    badge: product.badge ?? "",
    inStock: product.inStock,
    isPublished: product.isPublished,
    isFeatured: product.isFeatured,
    previewMode: product.previewMode,
    modelAssetId: product.models[0]?.assetId ?? null,
    images: product.images.map((img) => ({
      id: img.id,
      assetId: img.assetId,
      alt: img.alt ?? "",
      url: img.asset.url,
    })),
    fields: product.fields.map((f) => ({
      id: f.id,
      label: f.label,
      type: f.type,
      required: f.required,
      placeholder: f.placeholder ?? "",
      helpText: f.helpText ?? "",
      options: f.options.map((o) => ({ id: o.id, label: o.label, value: o.value })),
    })),
  }

  const update = updateProductAction.bind(null, product.id)
  const remove = deleteProductAction.bind(null, product.id)

  return (
    <div>
      <div className="mb-8 flex items-end justify-between gap-4">
        <div>
          <Link
            href="/admin/products"
            className="text-xs tracking-[0.2em] uppercase text-muted-foreground hover:text-foreground transition-colors"
          >
            ← Back to products
          </Link>
          <h1 className="mt-3 font-serif text-3xl lg:text-4xl font-medium">
            {product.name}
          </h1>
          <p className="text-xs text-muted-foreground mt-1">
            /{product.slug} ·{" "}
            <Link href={`/products/${product.slug}`} className="underline">
              View on site
            </Link>
          </p>
        </div>

        <DeleteProductButton action={remove} />
      </div>

      <ProductForm
        mode="edit"
        initial={initial}
        departments={departments}
        imageAssets={imageAssets}
        modelAssets={modelAssets}
        action={update}
      />
    </div>
  )
}
