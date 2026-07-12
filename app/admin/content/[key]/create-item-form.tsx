"use client"

import { useRef, useTransition } from "react"
import { Plus } from "lucide-react"
import { createContentItemAction } from "../actions"

export function CreateItemForm({ blockId }: { blockId: string }) {
  const formRef = useRef<HTMLFormElement>(null)
  const [pending, startTransition] = useTransition()

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const fd = new FormData(e.currentTarget)
    startTransition(async () => {
      await createContentItemAction(blockId, fd)
      formRef.current?.reset()
    })
  }

  return (
    <form
      ref={formRef}
      onSubmit={handleSubmit}
      className="bg-background border border-border p-6 space-y-4"
    >
      <h3 className="font-serif text-lg">Add an item</h3>

      <div className="grid sm:grid-cols-3 gap-3">
        <Field
          name="iconName"
          label="Icon"
          placeholder="Hammer"
        />
        <Field name="eyebrow" label="Eyebrow" />
        <Field name="title" label="Title" />
      </div>
      <div>
        <label className="text-[11px] tracking-[0.2em] uppercase text-muted-foreground">
          Body
        </label>
        <textarea
          name="body"
          rows={3}
          className="mt-1 w-full border border-border bg-background px-3 py-2 text-sm resize-y"
        />
      </div>
      <div className="grid sm:grid-cols-2 gap-3">
        <Field name="imageUrl" label="Image URL" mono />
        <Field name="imageAlt" label="Image alt" />
      </div>
      <div className="grid sm:grid-cols-2 gap-3">
        <Field name="href" label="Link href" mono />
        <Field name="ctaLabel" label="Link label" />
      </div>

      <div className="flex justify-end">
        <button
          type="submit"
          disabled={pending}
          className="bg-foreground text-background px-5 py-2 text-xs tracking-[0.2em] uppercase inline-flex items-center gap-2 disabled:opacity-60"
        >
          <Plus className="h-3.5 w-3.5" />
          {pending ? "Adding…" : "Add item"}
        </button>
      </div>
    </form>
  )
}

function Field({
  name,
  label,
  placeholder,
  mono,
}: {
  name: string
  label: string
  placeholder?: string
  mono?: boolean
}) {
  return (
    <div>
      <label className="text-[11px] tracking-[0.2em] uppercase text-muted-foreground">
        {label}
      </label>
      <input
        name={name}
        placeholder={placeholder}
        className={`mt-1 w-full border border-border bg-background px-3 py-2 text-sm ${
          mono ? "font-mono" : ""
        }`}
      />
    </div>
  )
}
