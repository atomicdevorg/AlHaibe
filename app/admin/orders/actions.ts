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

export async function updateOrderStatusAction(
  orderId: string,
  status: OrderStatus
) {
  await requireAdmin()
  if (!ORDER_STATUSES.includes(status)) return

  // Read previous status so we only email on actual transitions.
  const prev = await prisma.order
    .findUnique({ where: { id: orderId }, select: { status: true } })
    .catch(() => null)

  const data: Record<string, unknown> = { status }
  if (status === "CONFIRMED") data.confirmedAt = new Date()
  if (status === "DELIVERED") data.deliveredAt = new Date()
  if (status === "CANCELLED") data.cancelledAt = new Date()

  await prisma.order.update({ where: { id: orderId }, data })

  if (prev?.status !== status) {
    try {
      await sendOrderStatusEmail({ orderId, status })
    } catch (err) {
      console.warn("[email] order status email failed", err)
    }
  }

  revalidatePath("/admin/orders")
  revalidatePath(`/admin/orders/${orderId}`)
}

export async function updatePaymentStatusAction(
  orderId: string,
  paymentStatus: PaymentStatus
) {
  await requireAdmin()
  if (!PAYMENT_STATUSES.includes(paymentStatus)) return

  const prev = await prisma.order
    .findUnique({ where: { id: orderId }, select: { paymentStatus: true } })
    .catch(() => null)

  await prisma.order.update({
    where: { id: orderId },
    data: { paymentStatus },
  })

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
}

export async function setOrderDeliveryFeeAction(
  orderId: string,
  fee: number
) {
  await requireAdmin()
  if (!Number.isFinite(fee) || fee < 0) return
  const order = await prisma.order.findUnique({
    where: { id: orderId },
    select: { subtotal: true, discount: true },
  })
  if (!order) return
  await prisma.order.update({
    where: { id: orderId },
    data: {
      deliveryFee: fee,
      total: Number(order.subtotal) + fee - Number(order.discount ?? 0),
    },
  })
  revalidatePath("/admin/orders")
  revalidatePath(`/admin/orders/${orderId}`)
}

export async function setInternalNotesAction(orderId: string, notes: string) {
  await requireAdmin()
  await prisma.order.update({
    where: { id: orderId },
    data: { internalNotes: notes || null },
  })
  revalidatePath(`/admin/orders/${orderId}`)
}
