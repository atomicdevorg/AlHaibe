"use client"

import { useTransition } from "react"
import Link from "next/link"
import { Minus, Plus, X } from "lucide-react"
import { toast } from "sonner"
import type { CartLine } from "@/lib/cart"
import {
  removeItemAction,
  updateQuantityAction,
  type CartActionResult,
} from "./actions"

export function CartLines({
  lines,
  currency,
}: {
  lines: CartLine[]
  currency: string
}) {
  const [pending, startTransition] = useTransition()

  function run(action: () => Promise<CartActionResult>) {
    startTransition(async () => {
      const result = await action()
      if (!result.ok) {
        toast.error(result.error ?? "Something went wrong. Please try again.")
      }
    })
  }

  return (
    <ul className={`divide-y divide-border border-y border-border ${pending ? "opacity-60" : ""}`}>
      {lines.map((line) => (
        <li key={line.id} className="py-6 flex gap-5">
          <Link href={`/products/${line.product.slug}`} className="flex-shrink-0">
            {line.product.image ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={line.product.image}
                alt={line.product.name}
                className="h-28 w-28 object-cover bg-secondary"
              />
            ) : (
              <div className="h-28 w-28 bg-secondary" />
            )}
          </Link>

          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <Link
                  href={`/products/${line.product.slug}`}
                  className="font-serif text-lg block hover:text-primary transition-colors"
                >
                  {line.product.name}
                </Link>
                {line.product.meta && (
                  <p className="text-xs text-muted-foreground italic mt-0.5">
                    {line.product.meta}
                  </p>
                )}
              </div>

              <button
                onClick={() => run(() => removeItemAction(line.id))}
                disabled={pending}
                aria-label="Remove item"
                className="text-muted-foreground hover:text-foreground transition-colors flex-shrink-0"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {line.fields.length > 0 && (
              <dl className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-1 text-xs">
                {line.fields.map((f) => (
                  <div key={f.fieldId} className="flex gap-2 min-w-0">
                    <dt className="text-muted-foreground flex-shrink-0">{f.label}:</dt>
                    <dd className="text-foreground truncate">{f.value}</dd>
                  </div>
                ))}
              </dl>
            )}

            <div className="mt-4 flex items-center justify-between gap-4">
              <div className="inline-flex items-center border border-border">
                <button
                  onClick={() =>
                    run(() => updateQuantityAction(line.id, Math.max(0, line.quantity - 1)))
                  }
                  disabled={pending}
                  className="h-9 w-9 flex items-center justify-center text-muted-foreground hover:text-foreground transition-colors"
                  aria-label="Decrease quantity"
                >
                  <Minus className="h-3.5 w-3.5" />
                </button>
                <span className="h-9 w-10 flex items-center justify-center text-sm font-medium">
                  {line.quantity}
                </span>
                <button
                  onClick={() => run(() => updateQuantityAction(line.id, line.quantity + 1))}
                  disabled={pending}
                  className="h-9 w-9 flex items-center justify-center text-muted-foreground hover:text-foreground transition-colors"
                  aria-label="Increase quantity"
                >
                  <Plus className="h-3.5 w-3.5" />
                </button>
              </div>

              <p className="text-sm font-medium">
                {line.unitPrice
                  ? `${currency} ${(line.unitPrice * line.quantity).toLocaleString()}`
                  : "Price on request"}
              </p>
            </div>
          </div>
        </li>
      ))}
    </ul>
  )
}
