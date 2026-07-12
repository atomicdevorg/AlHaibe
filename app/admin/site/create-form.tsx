"use client"

import { useActionState, useEffect, useId, useRef } from "react"
import { Plus } from "lucide-react"
import { toast } from "sonner"
import { createSiteSettingAction } from "./actions"

export function CreateSettingForm() {
  const [state, action, pending] = useActionState(
    createSiteSettingAction,
    null
  )
  const formRef = useRef<HTMLFormElement>(null)
  const uid = useId()

  useEffect(() => {
    if (state?.ok) {
      formRef.current?.reset()
      toast.success("Setting created.")
    }
  }, [state])

  return (
    <aside className="bg-background border border-border p-6 lg:sticky lg:top-6">
      <h2 className="font-serif text-lg mb-1">Add a setting</h2>
      <p className="text-xs text-muted-foreground mb-5">
        Create a new key/value pair. Use dotted keys like
        <span className="font-mono"> banner.text</span> for grouping.
      </p>

      <form ref={formRef} action={action} className="space-y-3">
        <div>
          <label
            htmlFor={`${uid}-key`}
            className="text-[11px] tracking-[0.2em] uppercase text-muted-foreground"
          >
            Key
          </label>
          <input
            id={`${uid}-key`}
            name="key"
            required
            placeholder="banner.text"
            className="mt-1 w-full border border-border bg-background px-3 py-2 text-sm font-mono"
          />
        </div>
        <div>
          <label
            htmlFor={`${uid}-label`}
            className="text-[11px] tracking-[0.2em] uppercase text-muted-foreground"
          >
            Label (optional)
          </label>
          <input
            id={`${uid}-label`}
            name="label"
            placeholder="Banner text"
            className="mt-1 w-full border border-border bg-background px-3 py-2 text-sm"
          />
        </div>
        <div>
          <label
            htmlFor={`${uid}-group`}
            className="text-[11px] tracking-[0.2em] uppercase text-muted-foreground"
          >
            Group (optional)
          </label>
          <input
            id={`${uid}-group`}
            name="group"
            placeholder="general"
            className="mt-1 w-full border border-border bg-background px-3 py-2 text-sm"
          />
        </div>
        <div>
          <label
            htmlFor={`${uid}-value`}
            className="text-[11px] tracking-[0.2em] uppercase text-muted-foreground"
          >
            Value
          </label>
          <textarea
            id={`${uid}-value`}
            name="value"
            rows={3}
            className="mt-1 w-full border border-border bg-background px-3 py-2 text-sm resize-y"
          />
        </div>

        {state?.error && (
          <p className="text-xs text-destructive">{state.error}</p>
        )}

        <button
          type="submit"
          disabled={pending}
          className="w-full bg-foreground text-background px-5 py-2.5 text-xs tracking-[0.2em] uppercase inline-flex items-center justify-center gap-2 disabled:opacity-60"
        >
          <Plus className="h-3.5 w-3.5" />
          {pending ? "Creating…" : "Create setting"}
        </button>
      </form>
    </aside>
  )
}
