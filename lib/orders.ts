import "server-only"
import { prisma } from "@/lib/prisma"
import type { FulfillmentMethod } from "@/lib/generated/prisma/client"

// Generate a human-readable order number: ELH-2026-0007
async function nextOrderNumber(): Promise<string> {
  const year = new Date().getFullYear()
  const prefix = `ELH-${year}-`
  const last = await prisma.order.findFirst({
    where: { orderNumber: { startsWith: prefix } },
    orderBy: { orderNumber: "desc" },
    select: { orderNumber: true },
  })
  const lastSeq = last ? parseInt(last.orderNumber.slice(prefix.length), 10) : 0
  const next = (lastSeq + 1).toString().padStart(4, "0")
  return `${prefix}${next}`
}

export interface PlaceOrderInput {
  cartId: string
  userId: string | null
  customerName: string
  customerEmail: string
  customerPhone?: string
  fulfillment: FulfillmentMethod
  deliveryAddress?: string
  deliveryCity?: string
  deliveryPostal?: string
  deliveryCountry?: string
  deliveryNotes?: string
  customerNotes?: string
  deliveryFee?: number
}

// Snapshot the cart into an Order — preserves names, prices, fields and labels
// so the order survives later product/field edits or deletions.
export async function placeOrder(input: PlaceOrderInput) {
  const cart = await prisma.cart.findUnique({
    where: { id: input.cartId },
    include: {
      items: {
        include: {
          product: {
            include: {
              department: true,
              images: { include: { asset: true }, take: 1, orderBy: { sortOrder: "asc" } },
            },
          },
          fieldValues: { include: { field: true } },
        },
      },
    },
  })

  if (!cart || cart.items.length === 0) throw new Error("Cart is empty")

  let subtotal = 0
  const itemsData = cart.items.map((item) => {
    const unit = Number(item.unitPrice ?? item.product.price ?? 0)
    const lineTotal = unit * item.quantity
    subtotal += lineTotal
    return {
      productId: item.productId,
      productName: item.product.name,
      productSlug: item.product.slug,
      productMeta: item.product.meta,
      departmentName: item.product.department.name,
      imageUrl: item.product.images[0]?.asset.url ?? null,
      unitPrice: unit,
      quantity: item.quantity,
      lineTotal,
      fieldValues: {
        create: item.fieldValues.map((v) => ({
          fieldId: v.fieldId,
          label: v.field.label,
          fieldType: v.field.type,
          value: v.value,
        })),
      },
    }
  })

  const deliveryFee = input.deliveryFee ?? 0
  const total = subtotal + deliveryFee
  const orderNumber = await nextOrderNumber()

  const order = await prisma.order.create({
    data: {
      orderNumber,
      userId: input.userId,
      customerName: input.customerName,
      customerEmail: input.customerEmail,
      customerPhone: input.customerPhone,
      fulfillment: input.fulfillment,
      deliveryAddress: input.deliveryAddress,
      deliveryCity: input.deliveryCity,
      deliveryPostal: input.deliveryPostal,
      deliveryCountry: input.deliveryCountry,
      deliveryNotes: input.deliveryNotes,
      customerNotes: input.customerNotes,
      subtotal,
      deliveryFee,
      total,
      currency: cart.currency,
      items: { create: itemsData },
    },
  })

  // Empty the cart
  await prisma.cartItem.deleteMany({ where: { cartId: cart.id } })

  return order
}

export async function getOrdersForUser(userId: string) {
  return prisma.order.findMany({
    where: { userId },
    orderBy: { placedAt: "desc" },
    include: {
      items: {
        include: { fieldValues: true },
      },
    },
  })
}

export async function getOrderByNumber(orderNumber: string) {
  return prisma.order.findUnique({
    where: { orderNumber },
    include: {
      items: { include: { fieldValues: true } },
    },
  })
}
