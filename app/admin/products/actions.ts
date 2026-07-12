"use server"

import { revalidatePath } from "next/cache"
import { redirect } from "next/navigation"
import { requireAdmin } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import type { FieldType, PreviewMode } from "@/lib/generated/prisma/client"

export interface ProductFormState {
  error?: string
  ok?: boolean
}

const FIELD_TYPES: FieldType[] = [
  "TEXT",
  "TEXTAREA",
  "NUMBER",
  "SELECT",
  "RADIO",
  "CHECKBOX",
  "CHECKBOX_GROUP",
  "DATE",
  "FILE",
]

const PREVIEW_MODES: PreviewMode[] = ["IMAGE_ONLY", "MODEL_ONLY", "IMAGE_AND_MODEL"]

function slugify(s: string): string {
  return s
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
}

interface ParsedField {
  id?: string
  label: string
  type: FieldType
  required: boolean
  placeholder?: string
  helpText?: string
  options: { id?: string; label: string; value: string }[]
}

interface ParsedImage {
  id?: string
  assetId: string
  alt?: string
}

function parseProductForm(form: FormData) {
  const name = String(form.get("name") ?? "").trim()
  const slug = String(form.get("slug") ?? "").trim() || slugify(name)
  const meta = String(form.get("meta") ?? "").trim() || null
  const shortDescription =
    String(form.get("shortDescription") ?? "").trim() || null
  const description = String(form.get("description") ?? "").trim() || null
  const departmentId = String(form.get("departmentId") ?? "").trim()
  const priceRaw = String(form.get("price") ?? "").trim()
  const price = priceRaw === "" ? null : Number(priceRaw)
  const priceLabel = String(form.get("priceLabel") ?? "").trim() || null
  const currency = String(form.get("currency") ?? "USD").trim().toUpperCase()
  const badge = String(form.get("badge") ?? "").trim() || null
  const inStock = form.get("inStock") === "on" || form.get("inStock") === "true"
  const isPublished =
    form.get("isPublished") === "on" || form.get("isPublished") === "true"
  const isFeatured =
    form.get("isFeatured") === "on" || form.get("isFeatured") === "true"
  const previewModeRaw = String(form.get("previewMode") ?? "IMAGE_ONLY") as PreviewMode
  const previewMode: PreviewMode = PREVIEW_MODES.includes(previewModeRaw)
    ? previewModeRaw
    : "IMAGE_ONLY"
  const modelAssetId = String(form.get("modelAssetId") ?? "").trim() || null

  let images: ParsedImage[] = []
  let fields: ParsedField[] = []
  try {
    images = JSON.parse(String(form.get("images") ?? "[]"))
  } catch {}
  try {
    const raw = JSON.parse(String(form.get("fields") ?? "[]"))
    fields = (raw as ParsedField[]).map((f) => ({
      ...f,
      type: FIELD_TYPES.includes(f.type) ? f.type : "TEXT",
      options: Array.isArray(f.options) ? f.options : [],
    }))
  } catch {}

  return {
    name,
    slug,
    meta,
    shortDescription,
    description,
    departmentId,
    price: price !== null && Number.isFinite(price) ? price : null,
    priceLabel,
    currency,
    badge,
    inStock,
    isPublished,
    isFeatured,
    previewMode,
    modelAssetId,
    images,
    fields,
  }
}

export async function createProductAction(
  _prev: ProductFormState,
  form: FormData
): Promise<ProductFormState> {
  await requireAdmin()
  const data = parseProductForm(form)

  if (!data.name) return { error: "Name is required." }
  if (!data.departmentId) return { error: "Pick a department." }

  const exists = await prisma.product.findUnique({ where: { slug: data.slug } })
  if (exists) return { error: "A product with this slug already exists." }

  const product = await prisma.product.create({
    data: {
      name: data.name,
      slug: data.slug,
      meta: data.meta,
      shortDescription: data.shortDescription,
      description: data.description,
      departmentId: data.departmentId,
      price: data.price,
      priceLabel: data.priceLabel,
      currency: data.currency,
      badge: data.badge,
      inStock: data.inStock,
      isPublished: data.isPublished,
      isFeatured: data.isFeatured,
      previewMode: data.previewMode,
      images: {
        create: data.images.map((img, idx) => ({
          assetId: img.assetId,
          alt: img.alt,
          sortOrder: idx,
          isPrimary: idx === 0,
        })),
      },
      models: data.modelAssetId
        ? {
            create: [{ assetId: data.modelAssetId, sortOrder: 0 }],
          }
        : undefined,
      fields: {
        create: data.fields.map((f, idx) => ({
          label: f.label,
          type: f.type,
          required: !!f.required,
          placeholder: f.placeholder ?? null,
          helpText: f.helpText ?? null,
          sortOrder: idx,
          options: {
            create: f.options.map((opt, oIdx) => ({
              label: opt.label,
              value: opt.value,
              sortOrder: oIdx,
            })),
          },
        })),
      },
    },
  })

  revalidatePath("/admin/products")
  revalidatePath("/", "layout")
  redirect(`/admin/products/${product.id}`)
}

export async function updateProductAction(
  productId: string,
  _prev: ProductFormState,
  form: FormData
): Promise<ProductFormState> {
  await requireAdmin()
  const data = parseProductForm(form)

  if (!data.name) return { error: "Name is required." }
  if (!data.departmentId) return { error: "Pick a department." }

  const conflict = await prisma.product.findFirst({
    where: { slug: data.slug, NOT: { id: productId } },
  })
  if (conflict) return { error: "Another product already uses this slug." }

  // Replace images, models and fields wholesale.
  await prisma.$transaction([
    prisma.productImage.deleteMany({ where: { productId } }),
    prisma.productModel.deleteMany({ where: { productId } }),
    prisma.productFieldOption.deleteMany({
      where: { field: { productId } },
    }),
    prisma.productField.deleteMany({ where: { productId } }),
    prisma.product.update({
      where: { id: productId },
      data: {
        name: data.name,
        slug: data.slug,
        meta: data.meta,
        shortDescription: data.shortDescription,
        description: data.description,
        departmentId: data.departmentId,
        price: data.price,
        priceLabel: data.priceLabel,
        currency: data.currency,
        badge: data.badge,
        inStock: data.inStock,
        isPublished: data.isPublished,
        isFeatured: data.isFeatured,
        previewMode: data.previewMode,
        images: {
          create: data.images.map((img, idx) => ({
            assetId: img.assetId,
            alt: img.alt,
            sortOrder: idx,
            isPrimary: idx === 0,
          })),
        },
        models: data.modelAssetId
          ? {
              create: [{ assetId: data.modelAssetId, sortOrder: 0 }],
            }
          : undefined,
        fields: {
          create: data.fields.map((f, idx) => ({
            label: f.label,
            type: f.type,
            required: !!f.required,
            placeholder: f.placeholder ?? null,
            helpText: f.helpText ?? null,
            sortOrder: idx,
            options: {
              create: f.options.map((opt, oIdx) => ({
                label: opt.label,
                value: opt.value,
                sortOrder: oIdx,
              })),
            },
          })),
        },
      },
    }),
  ])

  revalidatePath("/admin/products")
  revalidatePath(`/admin/products/${productId}`)
  revalidatePath("/", "layout")
  return { ok: true }
}

export async function deleteProductAction(
  productId: string
): Promise<ProductFormState> {
  await requireAdmin()
  const deleted = await prisma.product
    .delete({ where: { id: productId } })
    .catch(() => null)
  if (!deleted) return { error: "Could not delete the product." }
  revalidatePath("/admin/products")
  revalidatePath("/", "layout")
  redirect("/admin/products")
}

export async function togglePublishedAction(
  productId: string,
  next: boolean
): Promise<ProductFormState> {
  await requireAdmin()
  try {
    await prisma.product.update({
      where: { id: productId },
      data: { isPublished: next },
    })
  } catch {
    return { error: "Could not update the product." }
  }
  revalidatePath("/admin/products")
  revalidatePath("/", "layout")
  return { ok: true }
}
