"use server"

import { revalidatePath } from "next/cache"
import { redirect } from "next/navigation"
import { getCurrentUser } from "@/lib/auth"
import { readCart } from "@/lib/cart"
import { placeOrder } from "@/lib/orders"
import {
  sendOrderConfirmationEmail,
  sendNewOrderAdminEmail,
} from "@/lib/email/notifications"
import type { FulfillmentMethod } from "@/lib/generated/prisma/client"

export interface CheckoutState {
  error?: string
  ok?: boolean
}

export async function placeOrderAction(
  _prev: CheckoutState,
  form: FormData
): Promise<CheckoutState> {
  const user = await getCurrentUser()
  const cart = await readCart()
  if (!cart || cart.lines.length === 0) {
    return { error: "Your cart is empty." }
  }

  const customerName = String(form.get("customerName") ?? "").trim()
  const customerEmail = String(form.get("customerEmail") ?? "").trim().toLowerCase()
  const customerPhone = String(form.get("customerPhone") ?? "").trim() || undefined
  const fulfillment = (String(form.get("fulfillment") ?? "PICKUP") as FulfillmentMethod)
  const customerNotes = String(form.get("customerNotes") ?? "").trim() || undefined

  if (!customerName) return { error: "Please enter your name." }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(customerEmail))
    return { error: "Please enter a valid email." }

  let deliveryAddress: string | undefined
  let deliveryCity: string | undefined
  let deliveryPostal: string | undefined
  let deliveryCountry: string | undefined
  let deliveryNotes: string | undefined

  if (fulfillment === "DELIVERY") {
    deliveryAddress = String(form.get("deliveryAddress") ?? "").trim()
    deliveryCity = String(form.get("deliveryCity") ?? "").trim() || undefined
    deliveryPostal = String(form.get("deliveryPostal") ?? "").trim() || undefined
    deliveryCountry = String(form.get("deliveryCountry") ?? "Lebanon").trim() || "Lebanon"
    deliveryNotes = String(form.get("deliveryNotes") ?? "").trim() || undefined
    if (!deliveryAddress) return { error: "Please enter your delivery address." }
  }

  let order
  try {
    order = await placeOrder({
      cartId: cart.id,
      userId: user?.id ?? null,
      customerName,
      customerEmail,
      customerPhone,
      fulfillment,
      deliveryAddress,
      deliveryCity,
      deliveryPostal,
      deliveryCountry,
      deliveryNotes,
      customerNotes,
    })
  } catch (e) {
    return { error: e instanceof Error ? e.message : "Could not place your order." }
  }

  // Fire-and-forget transactional emails. Don't await sequentially in a way
  // that could fail the redirect — Promise.allSettled + a top-level catch
  // means the user always lands on the confirmation page.
  try {
    await Promise.allSettled([
      sendOrderConfirmationEmail({ orderId: order.id }),
      sendNewOrderAdminEmail({ orderId: order.id }),
    ])
  } catch (err) {
    console.warn("[email] order emails failed", err)
  }

  revalidatePath("/", "layout")
  redirect(`/checkout/confirmation/${order.orderNumber}`)
}
