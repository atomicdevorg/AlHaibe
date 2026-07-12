import "server-only"
import { prisma } from "@/lib/prisma"
import {
  getCurrentUser,
  getGuestToken,
  getOrCreateGuestToken,
} from "@/lib/auth"
import type { Cart, CartItem, Product } from "@/lib/generated/prisma/client"

// Shape returned to the UI — Decimal is serialized to number.
export interface CartLine {
  id: string
  quantity: number
  unitPrice: number | null
  product: {
    id: string
    name: string
    slug: string
    meta: string | null
    departmentId: string
    image: string | null
  }
  fields: {
    fieldId: string
    label: string
    type: string
    value: string
  }[]
}

export interface CartSummary {
  id: string
  itemCount: number
  subtotal: number
  currency: string
  lines: CartLine[]
}

// Pull the current cart for a user *or* a guest session, creating one if needed.
export async function getOrCreateActiveCart(): Promise<Cart> {
  const user = await getCurrentUser()

  if (user) {
    const existing = await prisma.cart.findFirst({
      where: { userId: user.id },
      orderBy: { updatedAt: "desc" },
    })
    if (existing) return existing
    return prisma.cart.create({ data: { userId: user.id } })
  }

  // Guest path — provision a token cookie if missing
  const token = await getOrCreateGuestToken()
  const existing = await prisma.cart.findUnique({ where: { sessionToken: token } })
  if (existing) return existing
  return prisma.cart.create({ data: { sessionToken: token } })
}

// Read-only fetch — does NOT create a guest cookie.
export async function readCart(): Promise<CartSummary | null> {
  const user = await getCurrentUser()
  const guestToken = await getGuestToken()

  const cart = user
    ? await prisma.cart.findFirst({
        where: { userId: user.id },
        orderBy: { updatedAt: "desc" },
      })
    : guestToken
      ? await prisma.cart.findUnique({ where: { sessionToken: guestToken } })
      : null

  if (!cart) return null

  const items = await prisma.cartItem.findMany({
    where: { cartId: cart.id },
    orderBy: { createdAt: "asc" },
    include: {
      product: { include: { images: { include: { asset: true }, take: 1, orderBy: { sortOrder: "asc" } } } },
      fieldValues: { include: { field: true } },
    },
  })

  let subtotal = 0
  const lines: CartLine[] = items.map((item) => {
    const unit = item.unitPrice ? Number(item.unitPrice) : null
    if (unit) subtotal += unit * item.quantity
    return {
      id: item.id,
      quantity: item.quantity,
      unitPrice: unit,
      product: {
        id: item.product.id,
        name: item.product.name,
        slug: item.product.slug,
        meta: item.product.meta,
        departmentId: item.product.departmentId,
        image: item.product.images[0]?.asset.url ?? null,
      },
      fields: item.fieldValues.map((v) => ({
        fieldId: v.fieldId,
        label: v.field.label,
        type: v.field.type,
        value: v.value,
      })),
    }
  })

  return {
    id: cart.id,
    itemCount: items.reduce((acc, i) => acc + i.quantity, 0),
    subtotal,
    currency: cart.currency,
    lines,
  }
}

// Add a product to the cart with optional custom field values.
// fieldValues maps ProductField id -> string (or JSON-encoded for CHECKBOX_GROUP).
export async function addToCart(
  productId: string,
  quantity: number,
  fieldValues: Record<string, string> = {}
): Promise<CartItem> {
  if (quantity < 1) throw new Error("Quantity must be at least 1")

  const product = await prisma.product.findUnique({
    where: { id: productId },
    include: { fields: true },
  })
  if (!product || !product.isPublished) throw new Error("Product unavailable")

  // Validate required fields
  for (const field of product.fields) {
    if (field.required) {
      const v = fieldValues[field.id]
      if (!v || v.trim() === "") {
        throw new Error(`Required field missing: ${field.label}`)
      }
    }
  }

  const cart = await getOrCreateActiveCart()

  // Each add creates a fresh line — different field values mean different
  // configured items, so we don't try to merge by productId.
  const item = await prisma.cartItem.create({
    data: {
      cartId: cart.id,
      productId: product.id,
      quantity,
      unitPrice: product.price ?? null,
      fieldValues: {
        create: product.fields
          .filter((f) => fieldValues[f.id] !== undefined && fieldValues[f.id] !== "")
          .map((f) => ({
            fieldId: f.id,
            value: fieldValues[f.id],
          })),
      },
    },
  })

  await prisma.cart.update({ where: { id: cart.id }, data: { updatedAt: new Date() } })
  return item
}

export async function updateCartItemQuantity(itemId: string, quantity: number): Promise<void> {
  if (quantity < 0) throw new Error("Invalid quantity")
  if (quantity === 0) {
    await removeCartItem(itemId)
    return
  }
  await prisma.cartItem.update({ where: { id: itemId }, data: { quantity } })
}

export async function removeCartItem(itemId: string): Promise<void> {
  await prisma.cartItem.delete({ where: { id: itemId } }).catch(() => null)
}

export async function clearCart(cartId: string): Promise<void> {
  await prisma.cartItem.deleteMany({ where: { cartId } })
}

// Merge a guest cart into a user cart on login.
export async function mergeGuestCartIntoUser(userId: string, guestToken: string): Promise<void> {
  const guestCart = await prisma.cart.findUnique({
    where: { sessionToken: guestToken },
    include: { items: { include: { fieldValues: true } } },
  })
  if (!guestCart || guestCart.items.length === 0) return

  const userCart = await prisma.cart.upsert({
    where: { id: (await prisma.cart.findFirst({ where: { userId } }))?.id ?? "__none__" },
    update: {},
    create: { userId },
  })

  // Move items
  for (const item of guestCart.items) {
    await prisma.cartItem.create({
      data: {
        cartId: userCart.id,
        productId: item.productId,
        quantity: item.quantity,
        unitPrice: item.unitPrice ?? undefined,
        fieldValues: {
          create: item.fieldValues.map((v) => ({
            fieldId: v.fieldId,
            value: v.value,
          })),
        },
      },
    })
  }

  // Drop the guest cart
  await prisma.cart.delete({ where: { id: guestCart.id } }).catch(() => null)
}
