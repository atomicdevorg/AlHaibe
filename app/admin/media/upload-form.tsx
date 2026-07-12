"use client"

import { useActionState, useEffect, useRef } from "react"
import { toast } from "sonner"
import { createMediaAction, type MediaFormState } from "./actions"

const initial: MediaFormState = {}

export function MediaUploadForm() {
  const [state, formAction, pending] = useActionState(
    createMediaAction,
    initial
  )
  const formRef = useRef<HTMLFormElement>(null)

  // Clear inputs and confirm after a successful save. `state` is a fresh
  // object on every dispatch, so consecutive successes re-run this too.
  useEffect(() => {
    if (state.ok) {
      formRef.current?.reset()
      toast.success("Asset added to the library.")
    }
  }, [state])

  return (
    <form
      ref={formRef}
      action={formAction}
      className="bg-background border border-border p-5"
    >
      <h2 className="font-serif text-lg font-medium mb-4">Add asset</h2>
      <div className="grid sm:grid-cols-[1fr_180px_140px_auto] gap-3">
        <input
          name="url"
          required
          aria-label="Asset URL"
          placeholder="https://… or /uploads/foo.jpg"
          className="border border-border bg-background px-3 py-2 text-sm font-mono"
        />
        <input
          name="fileName"
          aria-label="Filename (optional)"
          placeholder="Filename (optional)"
          className="border border-border bg-background px-3 py-2 text-sm"
        />
        <select
          name="kind"
          defaultValue="IMAGE"
          aria-label="Asset kind"
          className="border border-border bg-background px-3 py-2 text-sm"
        >
          <option value="IMAGE">Image</option>
          <option value="MODEL_3D">3D model</option>
        </select>
        <button
          type="submit"
          disabled={pending}
          className="bg-foreground text-background px-5 text-xs tracking-[0.2em] uppercase hover:bg-foreground/90 transition-colors disabled:opacity-60"
        >
          {pending ? "Adding…" : "Add"}
        </button>
      </div>
      {state.error && (
        <p className="mt-3 text-xs text-destructive">{state.error}</p>
      )}
    </form>
  )
}
