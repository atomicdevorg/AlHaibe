"use client"

import { useState, useTransition } from "react"
import type {
  OrderStatus,
  PaymentStatus,
} from "@/lib/generated/prisma/client"
import {
  setInternalNotesAction,
  setOrderDeliveryFeeAction,
  updateOrderStatusAction,
  updatePaymentStatusAction,
} from "../actions"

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

export function OrderControls({
  orderId,
  status,
  paymentStatus,
  deliveryFee,
  internalNotes,
}: {
  orderId: string
  status: OrderStatus
  paymentStatus: PaymentStatus
  deliveryFee: number
  internalNotes: string
}) {
  const [pending, startTransition] = useTransition()
  const [fee, setFee] = useState(String(deliveryFee))
  const [notes, setNotes] = useState(internalNotes)

  return (
    <section className="bg-background border border-border p-5 space-y-4">
      <p className="text-[10px] tracking-[0.2em] uppercase text-muted-foreground">
        Manage
      </p>

      <label className="block">
        <span className="text-xs text-muted-foreground block mb-1.5">
          Order status
        </span>
        <select
          value={status}
          disabled={pending}
          onChange={(e) =>
            startTransition(async () => {
              await updateOrderStatusAction(orderId, e.target.value as OrderStatus)
            })
          }
          className="w-full border border-border bg-background px-3 py-2 text-sm"
        >
          {ORDER_STATUSES.map((s) => (
            <option key={s} value={s}>
              {s.replace(/_/g, " ")}
            </option>
          ))}
        </select>
      </label>

      <label className="block">
        <span className="text-xs text-muted-foreground block mb-1.5">
          Payment status
        </span>
        <select
          value={paymentStatus}
          disabled={pending}
          onChange={(e) =>
            startTransition(async () => {
              await updatePaymentStatusAction(
                orderId,
                e.target.value as PaymentStatus
              )
            })
          }
          className="w-full border border-border bg-background px-3 py-2 text-sm"
        >
          {PAYMENT_STATUSES.map((s) => (
            <option key={s} value={s}>
              {s.replace(/_/g, " ")}
            </option>
          ))}
        </select>
      </label>

      <div>
        <span className="text-xs text-muted-foreground block mb-1.5">
          Delivery fee
        </span>
        <div className="flex gap-2">
          <input
            type="number"
            step="0.01"
            min="0"
            value={fee}
            onChange={(e) => setFee(e.target.value)}
            className="flex-1 border border-border bg-background px-3 py-2 text-sm"
          />
          <button
            type="button"
            disabled={pending}
            onClick={() =>
              startTransition(async () => {
                await setOrderDeliveryFeeAction(orderId, Number(fee) || 0)
              })
            }
            className="bg-foreground text-background px-3 text-xs tracking-[0.2em] uppercase hover:bg-foreground/90 transition-colors disabled:opacity-60"
          >
            Save
          </button>
        </div>
      </div>

      <div>
        <span className="text-xs text-muted-foreground block mb-1.5">
          Internal notes
        </span>
        <textarea
          rows={4}
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          onBlur={() =>
            startTransition(async () => {
              await setInternalNotesAction(orderId, notes)
            })
          }
          placeholder="Visible only to admins"
          className="w-full border border-border bg-background px-3 py-2 text-sm resize-none"
        />
      </div>
    </section>
  )
}
