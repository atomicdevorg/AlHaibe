"use client"

import { useTransition } from "react"
import { toast } from "sonner"

interface Props {
  action: () => Promise<{ error?: string } | void>
}

/**
 * Client wrapper so we can confirm before deleting and surface failures.
 * The actual deletion stays in the server action passed via `action`;
 * on success it redirects back to the product list.
 */
export function DeleteProductButton({ action }: Props) {
  const [pending, startTransition] = useTransition()

  return (
    <button
      type="button"
      disabled={pending}
      className="text-xs tracking-[0.2em] uppercase text-destructive hover:underline disabled:opacity-60"
      onClick={() => {
        if (
          !confirm("Delete this product? Existing orders keep their snapshot.")
        ) {
          return
        }
        startTransition(async () => {
          const res = await action()
          if (res?.error) toast.error(res.error)
        })
      }}
    >
      {pending ? "Deleting…" : "Delete"}
    </button>
  )
}
