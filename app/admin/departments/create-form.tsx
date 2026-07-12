"use client"

import { useActionState, useEffect } from "react"
import { toast } from "sonner"
import {
  createDepartmentAction,
  type DepartmentFormState,
} from "./actions"

const initial: DepartmentFormState = {}

export function DepartmentCreateForm() {
  const [state, formAction, pending] = useActionState(
    createDepartmentAction,
    initial
  )

  useEffect(() => {
    if (state.ok) toast.success("Department created.")
  }, [state])

  return (
    <aside className="bg-background border border-border p-5">
      <h2 className="font-serif text-lg font-medium mb-4">Add department</h2>

      <form action={formAction} className="space-y-4">
        <label className="block">
          <span className="block text-[11px] uppercase tracking-[0.2em] text-muted-foreground mb-1.5">
            Name
          </span>
          <input
            name="name"
            required
            className="w-full border border-border bg-background px-3 py-2 text-sm"
            placeholder="El Haibe Furniture"
          />
        </label>
        <label className="block">
          <span className="block text-[11px] uppercase tracking-[0.2em] text-muted-foreground mb-1.5">
            Short name <span className="text-muted-foreground/60 normal-case">(optional)</span>
          </span>
          <input
            name="shortName"
            className="w-full border border-border bg-background px-3 py-2 text-sm"
            placeholder="Furniture"
          />
        </label>
        <label className="block">
          <span className="block text-[11px] uppercase tracking-[0.2em] text-muted-foreground mb-1.5">
            Slug <span className="text-muted-foreground/60 normal-case">(optional)</span>
          </span>
          <input
            name="slug"
            className="w-full border border-border bg-background px-3 py-2 text-sm font-mono"
            placeholder="furniture"
          />
        </label>
        <label className="block">
          <span className="block text-[11px] uppercase tracking-[0.2em] text-muted-foreground mb-1.5">
            Tagline
          </span>
          <input
            name="tagline"
            required
            className="w-full border border-border bg-background px-3 py-2 text-sm"
            placeholder="Made in our workshop"
          />
        </label>
        <label className="block">
          <span className="block text-[11px] uppercase tracking-[0.2em] text-muted-foreground mb-1.5">
            Description
          </span>
          <textarea
            name="description"
            required
            rows={3}
            className="w-full border border-border bg-background px-3 py-2 text-sm resize-none"
          />
        </label>
        <label className="block">
          <span className="block text-[11px] uppercase tracking-[0.2em] text-muted-foreground mb-1.5">
            Blurb <span className="text-muted-foreground/60 normal-case">(optional)</span>
          </span>
          <textarea
            name="blurb"
            rows={2}
            className="w-full border border-border bg-background px-3 py-2 text-sm resize-none"
          />
        </label>

        {state.error && (
          <p className="text-xs text-destructive">{state.error}</p>
        )}

        <button
          type="submit"
          disabled={pending}
          className="w-full bg-foreground text-background py-2.5 text-xs tracking-[0.2em] uppercase hover:bg-foreground/90 transition-colors disabled:opacity-60"
        >
          {pending ? "Adding…" : "Add department"}
        </button>
      </form>
    </aside>
  )
}
