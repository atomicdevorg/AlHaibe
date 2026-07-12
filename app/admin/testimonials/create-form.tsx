"use client"

import { useActionState, useEffect } from "react"
import { Plus } from "lucide-react"
import { toast } from "sonner"
import { createTestimonialAction } from "./actions"

interface Props {
  departments: { slug: string; name: string }[]
}

export function TestimonialCreateForm({ departments }: Props) {
  const [state, action, pending] = useActionState(
    createTestimonialAction,
    null
  )

  useEffect(() => {
    if (state?.ok) toast.success("Testimonial added.")
  }, [state])

  return (
    <aside className="bg-background border border-border p-6 lg:sticky lg:top-6">
      <h2 className="font-serif text-lg mb-1">Add a testimonial</h2>
      <p className="text-xs text-muted-foreground mb-5">
        Quotes are shown on the home page and on the corresponding department
        page when one is selected.
      </p>

      <form action={action} className="space-y-3">
        <textarea
          name="quote"
          required
          rows={4}
          placeholder="Quote"
          className="w-full border border-border bg-background px-3 py-2 text-sm resize-none"
        />
        <input
          name="authorName"
          required
          placeholder="Author name"
          className="w-full border border-border bg-background px-3 py-2 text-sm"
        />
        <input
          name="authorContext"
          placeholder="Achrafieh · Live edge dining table"
          className="w-full border border-border bg-background px-3 py-2 text-sm"
        />
        <div className="grid grid-cols-2 gap-3">
          <select
            name="rating"
            defaultValue="5"
            className="w-full border border-border bg-background px-3 py-2 text-sm"
          >
            {[5, 4, 3, 2, 1].map((n) => (
              <option key={n} value={n}>
                {n} star{n === 1 ? "" : "s"}
              </option>
            ))}
          </select>
          <select
            name="departmentSlug"
            defaultValue=""
            className="w-full border border-border bg-background px-3 py-2 text-sm"
          >
            <option value="">All departments</option>
            {departments.map((d) => (
              <option key={d.slug} value={d.slug}>
                {d.name}
              </option>
            ))}
          </select>
        </div>
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" name="isPublished" defaultChecked />
          Publish immediately
        </label>

        {state?.error && (
          <p className="text-xs text-destructive">{state.error}</p>
        )}

        <button
          type="submit"
          disabled={pending}
          className="w-full bg-foreground text-background px-5 py-2.5 text-xs tracking-[0.2em] uppercase inline-flex items-center justify-center gap-2 disabled:opacity-60"
        >
          <Plus className="h-3.5 w-3.5" />
          {pending ? "Adding…" : "Add testimonial"}
        </button>
      </form>
    </aside>
  )
}
