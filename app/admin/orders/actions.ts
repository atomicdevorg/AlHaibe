"use server"

import { revalidatePath } from "next/cache"
import { requireAdmin } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import {
  sendOrderStatusEmail,
  sendPaymentReceivedEmail,
} from "@/lib/email/notifications"
import type { OrderStatus, PaymentStatus } from "@/lib/generated/prisma/client"

const ORDER_STATUSES: OrderStatus[] = [
  "PENDING",
  "CONFIRMED",
  "IN_WORKSHOP",
  "READY",
  "OUT_FOR_DELIVERY",
  "DELIVERED",
  "CANCELLED",
]

const PAYMENT_STATUSES: PaymentStatus[] = [
  "UNPAID",
  "DEPOSIT_PAID",
  "PAID",
  "REFUNDED",
]

export interface OrderActionResult {
  ok?: boolean
  error?: string
}

export async function updateOrderStatusAction(
  orderId: string,
  status: OrderStatus
): Promise<OrderActionResult> {
  await requireAdmin()
  if (!ORDER_STATUSES.includes(status)) return { error: "Unknown status." }

  // Read previous status so we only email on actual transitions.
  const prev = await prisma.order
    .findUnique({ where: { id: orderId }, select: { status: true } })
    .catch(() => null)

  const data: Record<string, unknown> = { status }
  if (status === "CONFIRMED") data.confirmedAt = new Date()
  if (status === "DELIVERED") data.deliveredAt = new Date()
  if (status === "CANCELLED") data.cancelledAt = new Date()

  try {
    await prisma.order.update({ where: { id: orderId }, data })
  } catch {
    return { error: "Could not update the order status." }
  }

  if (prev?.status !== status) {
    try {
      await sendOrderStatusEmail({ orderId, status })
    } catch (err) {
      console.warn("[email] order status email failed", err)
    }
  }

  revalidatePath("/admin/orders")
  revalidatePath(`/admin/orders/${orderId}`)
  return { ok: true }
}

export async function updatePaymentStatusAction(
  orderId: string,
  paymentStatus: PaymentStatus
): Promise<OrderActionResult> {
  await requireAdmin()
  if (!PAYMENT_STATUSES.includes(paymentStatus))
    return { error: "Unknown payment status." }

  const prev = await prisma.order
    .findUnique({ where: { id: orderId }, select: { paymentStatus: true } })
    .catch(() => null)

  try {
    await prisma.order.update({
      where: { id: orderId },
      data: { paymentStatus },
    })
  } catch {
    return { error: "Could not update the payment status." }
  }

  // Only email on a transition INTO a paid state, not when un-marking.
  if (
    prev?.paymentStatus !== paymentStatus &&
    (paymentStatus === "DEPOSIT_PAID" || paymentStatus === "PAID")
  ) {
    try {
      await sendPaymentReceivedEmail({ orderId, paid: paymentStatus })
    } catch (err) {
      console.warn("[email] payment email failed", err)
    }
  }

  revalidatePath("/admin/orders")
  revalidatePath(`/admin/orders/${orderId}`)
  return { ok: true }
}

export async function setOrderDeliveryFeeAction(
  orderId: string,
  fee: number
): Promise<OrderActionResult> {
  await requireAdmin()
  if (!Number.isFinite(fee) || fee < 0)
    return { error: "Enter a valid delivery fee (0 or more)." }
  const order = await prisma.order.findUnique({
    where: { id: orderId },
    select: { subtotal: true, discount: true },
  })
  if (!order) return { error: "Order not found." }
  try {
    await prisma.order.update({
      where: { id: orderId },
      data: {
        deliveryFee: fee,
        total: Number(order.subtotal) + fee - Number(order.discount ?? 0),
      },
    })
  } catch {
    return { error: "Could not save the delivery fee." }
  }
  revalidatePath("/admin/orders")
  revalidatePath(`/admin/orders/${orderId}`)
  return { ok: true }
}

export async function setInternalNotesAction(
  orderId: string,
  notes: string
): Promise<OrderActionResult> {
  await requireAdmin()
  try {
    await prisma.order.update({
      where: { id: orderId },
      data: { internalNotes: notes || null },
    })
  } catch {
    return { error: "Could not save the notes." }
  }
  revalidatePath(`/admin/orders/${orderId}`)
  return { ok: true }
}
