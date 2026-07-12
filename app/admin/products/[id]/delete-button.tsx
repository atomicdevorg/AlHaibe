"use client"

interface Props {
  action: () => void | Promise<void>
}

/**
 * Small client wrapper so we can run a `confirm()` prompt before submitting
 * the form. The actual deletion stays in the server action passed via `action`.
 */
export function DeleteProductButton({ action }: Props) {
  return (
    <form action={action}>
      <button
        type="submit"
        className="text-xs tracking-[0.2em] uppercase text-destructive hover:underline"
        onClick={(e) => {
          if (
            !confirm(
              "Delete this product? Existing orders keep their snapshot."
            )
          ) {
            e.preventDefault()
          }
        }}
      >
        Delete
      </button>
    </form>
  )
}
