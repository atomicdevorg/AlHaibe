"use client"

import { useState, useTransition } from "react"
import { toast } from "sonner"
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
  // Independent transitions so changing one control doesn't lock the others.
  const [statusPending, startStatusTransition] = useTransition()
  const [paymentPending, startPaymentTransition] = useTransition()
  const [feePending, startFeeTransition] = useTransition()
  const [notesPending, startNotesTransition] = useTransition()

  const [fee, setFee] = useState(String(deliveryFee))
  const [notes, setNotes] = useState(internalNotes)
  const [savedNotes, setSavedNotes] = useState(internalNotes)

  return (
    <section className="bg-background border border-border p-5 space-y-4">
      <p className="text-[10px] tracking-[0.2em] uppercase text-muted-foreground">
        Manage
      </p>

      <label className="block">
        <span className="text-xs text-muted-foreground block mb-1.5">
          Order status{statusPending ? " — saving…" : ""}
        </span>
        <select
          value={status}
          disabled={statusPending}
          onChange={(e) => {
            const next = e.target.value as OrderStatus
            if (
              next === "CANCELLED" &&
              !confirm(
                "Cancel this order? The customer will be emailed about the cancellation."
              )
            ) {
              e.target.value = status
              return
            }
            startStatusTransition(async () => {
              const res = await updateOrderStatusAction(orderId, next)
              if (res?.error) toast.error(res.error)
              else toast.success(`Order marked ${next.replace(/_/g, " ").toLowerCase()}.`)
            })
          }}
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
          Payment status{paymentPending ? " — saving…" : ""}
        </span>
        <select
          value={paymentStatus}
          disabled={paymentPending}
          onChange={(e) => {
            const next = e.target.value as PaymentStatus
            startPaymentTransition(async () => {
              const res = await updatePaymentStatusAction(orderId, next)
              if (res?.error) toast.error(res.error)
              else toast.success(`Payment marked ${next.replace(/_/g, " ").toLowerCase()}.`)
            })
          }}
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
            aria-label="Delivery fee"
            className="flex-1 border border-border bg-background px-3 py-2 text-sm"
          />
          <button
            type="button"
            disabled={feePending}
            onClick={() =>
              startFeeTransition(async () => {
                const res = await setOrderDeliveryFeeAction(
                  orderId,
                  Number(fee) || 0
                )
                if (res?.error) toast.error(res.error)
                else toast.success("Delivery fee saved — total updated.")
              })
            }
            className="bg-foreground text-background px-3 text-xs tracking-[0.2em] uppercase hover:bg-foreground/90 transition-colors disabled:opacity-60"
          >
            {feePending ? "Saving…" : "Save"}
          </button>
        </div>
      </div>

      <div>
        <span className="text-xs text-muted-foreground block mb-1.5">
          Internal notes{notesPending ? " — saving…" : ""}
        </span>
        <textarea
          rows={4}
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          onBlur={() => {
            if (notes === savedNotes) return
            startNotesTransition(async () => {
              const res = await setInternalNotesAction(orderId, notes)
              if (res?.error) {
                toast.error(res.error)
              } else {
                setSavedNotes(notes)
                toast.success("Notes saved.")
              }
            })
          }}
          placeholder="Visible only to admins — saved when you click away"
          className="w-full border border-border bg-background px-3 py-2 text-sm resize-none"
        />
      </div>
    </section>
  )
}
