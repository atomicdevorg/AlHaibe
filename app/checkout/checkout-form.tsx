"use client"

import { useActionState, useState } from "react"
import { placeOrderAction, type CheckoutState } from "./actions"

const initial: CheckoutState = {}

interface Props {
  defaultName?: string
  defaultEmail?: string
  defaultPhone?: string
}

export function CheckoutForm({ defaultName, defaultEmail, defaultPhone }: Props) {
  const [state, formAction, pending] = useActionState(placeOrderAction, initial)
  const [fulfillment, setFulfillment] = useState<"PICKUP" | "DELIVERY">("PICKUP")

  return (
    <form action={formAction} className="space-y-10">
      {/* Contact */}
      <section>
        <h2 className="font-serif text-xl font-medium mb-5 pb-3 border-b border-border">
          Contact details
        </h2>
        <div className="grid sm:grid-cols-2 gap-4">
          <Field
            label="Full name"
            name="customerName"
            required
            autoComplete="name"
            defaultValue={defaultName}
          />
          <Field
            label="Email"
            name="customerEmail"
            type="email"
            required
            autoComplete="email"
            defaultValue={defaultEmail}
          />
          <Field
            label="Phone"
            name="customerPhone"
            type="tel"
            autoComplete="tel"
            defaultValue={defaultPhone}
            className="sm:col-span-2"
          />
        </div>
      </section>

      {/* Fulfilment */}
      <section>
        <h2 className="font-serif text-xl font-medium mb-5 pb-3 border-b border-border">
          How would you like to receive your order?
        </h2>

        <div className="grid sm:grid-cols-2 gap-3">
          <label
            className={`flex flex-col p-5 border cursor-pointer transition-colors ${
              fulfillment === "PICKUP"
                ? "border-foreground bg-secondary/40"
                : "border-border hover:border-foreground/30"
            }`}
          >
            <input
              type="radio"
              name="fulfillment"
              value="PICKUP"
              checked={fulfillment === "PICKUP"}
              onChange={() => setFulfillment("PICKUP")}
              className="sr-only"
            />
            <span className="font-serif text-base">Collect from showroom</span>
            <span className="text-xs text-muted-foreground mt-1">
              Beit Ikiko, Tariq el 3am · 9am – 7pm
            </span>
          </label>

          <label
            className={`flex flex-col p-5 border cursor-pointer transition-colors ${
              fulfillment === "DELIVERY"
                ? "border-foreground bg-secondary/40"
                : "border-border hover:border-foreground/30"
            }`}
          >
            <input
              type="radio"
              name="fulfillment"
              value="DELIVERY"
              checked={fulfillment === "DELIVERY"}
              onChange={() => setFulfillment("DELIVERY")}
              className="sr-only"
            />
            <span className="font-serif text-base">Delivery</span>
            <span className="text-xs text-muted-foreground mt-1">
              Lebanon-wide. Cost confirmed by our team.
            </span>
          </label>
        </div>

        {fulfillment === "DELIVERY" && (
          <div className="grid sm:grid-cols-2 gap-4 mt-6">
            <Field
              label="Address"
              name="deliveryAddress"
              required
              autoComplete="street-address"
              className="sm:col-span-2"
            />
            <Field label="City / Town" name="deliveryCity" autoComplete="address-level2" />
            <Field label="Postal code" name="deliveryPostal" autoComplete="postal-code" />
            <Field
              label="Country"
              name="deliveryCountry"
              defaultValue="Lebanon"
              autoComplete="country-name"
              className="sm:col-span-2"
            />
            <TextareaField
              label="Delivery notes (gate code, floor, landmarks…)"
              name="deliveryNotes"
              className="sm:col-span-2"
            />
          </div>
        )}
      </section>

      {/* Notes */}
      <section>
        <h2 className="font-serif text-xl font-medium mb-5 pb-3 border-b border-border">
          Anything else we should know?
        </h2>
        <TextareaField
          label="Notes for our team"
          name="customerNotes"
          placeholder="Special requests, finishing preferences, timing…"
        />
      </section>

      {state.error && (
        <p className="text-sm text-destructive border border-destructive/30 bg-destructive/5 px-3 py-2">
          {state.error}
        </p>
      )}

      <button
        type="submit"
        disabled={pending}
        className="w-full bg-foreground text-background py-4 text-sm tracking-[0.2em] uppercase hover:bg-foreground/90 transition-colors disabled:opacity-60"
      >
        {pending ? "Placing your order…" : "Place order"}
      </button>
    </form>
  )
}

// ---------- Field primitives ----------

function Field({
  label,
  className = "",
  ...props
}: React.InputHTMLAttributes<HTMLInputElement> & { label: string }) {
  return (
    <label className={`block ${className}`}>
      <span className="block text-[11px] uppercase tracking-[0.2em] text-muted-foreground mb-2">
        {label}
        {props.required && <span className="text-primary"> *</span>}
      </span>
      <input
        {...props}
        className="w-full border border-border bg-background px-4 py-3 text-sm focus:border-foreground focus:outline-none transition-colors"
      />
    </label>
  )
}

function TextareaField({
  label,
  className = "",
  ...props
}: React.TextareaHTMLAttributes<HTMLTextAreaElement> & { label: string }) {
  return (
    <label className={`block ${className}`}>
      <span className="block text-[11px] uppercase tracking-[0.2em] text-muted-foreground mb-2">
        {label}
      </span>
      <textarea
        {...props}
        rows={props.rows ?? 4}
        className="w-full border border-border bg-background px-4 py-3 text-sm focus:border-foreground focus:outline-none transition-colors resize-none"
      />
    </label>
  )
}
