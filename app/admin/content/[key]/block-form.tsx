"use client"

import { useState, useTransition } from "react"
import { Check } from "lucide-react"
import { updateContentBlockAction } from "../actions"

interface Props {
  id: string
  eyebrow: string
  headline: string
  body: string
  imageUrl: string
  imageAlt: string
  ctaLabel: string
  ctaHref: string
  ctaLabel2: string
  ctaHref2: string
  isPublished: boolean
}

export function BlockForm(props: Props) {
  const [pending, startTransition] = useTransition()
  const [savedAt, setSavedAt] = useState<number | null>(null)

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const fd = new FormData(e.currentTarget)
    startTransition(async () => {
      await updateContentBlockAction(props.id, fd)
      setSavedAt(Date.now())
    })
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-background border border-border p-6 space-y-5"
    >
      <Field label="Eyebrow" name="eyebrow" defaultValue={props.eyebrow} />
      <Field label="Headline" name="headline" defaultValue={props.headline} />
      <Field
        label="Body"
        name="body"
        defaultValue={props.body}
        textarea
        rows={5}
      />

      <div className="grid sm:grid-cols-2 gap-5">
        <Field
          label="Image URL"
          name="imageUrl"
          defaultValue={props.imageUrl}
          mono
        />
        <Field
          label="Image alt"
          name="imageAlt"
          defaultValue={props.imageAlt}
        />
      </div>

      <div className="grid sm:grid-cols-2 gap-5">
        <Field
          label="Primary CTA label"
          name="ctaLabel"
          defaultValue={props.ctaLabel}
        />
        <Field
          label="Primary CTA href"
          name="ctaHref"
          defaultValue={props.ctaHref}
          mono
        />
      </div>

      <div className="grid sm:grid-cols-2 gap-5">
        <Field
          label="Secondary CTA label"
          name="ctaLabel2"
          defaultValue={props.ctaLabel2}
        />
        <Field
          label="Secondary CTA href"
          name="ctaHref2"
          defaultValue={props.ctaHref2}
          mono
        />
      </div>

      <label className="flex items-center gap-2 text-sm">
        <input
          type="checkbox"
          name="isPublished"
          defaultChecked={props.isPublished}
        />
        Published
      </label>

      <div className="flex items-center justify-end gap-3 pt-2">
        {savedAt && !pending && (
          <span className="text-xs text-muted-foreground">Saved.</span>
        )}
        <button
          type="submit"
          disabled={pending}
          className="bg-foreground text-background px-5 py-2 text-xs tracking-[0.2em] uppercase inline-flex items-center gap-2 disabled:opacity-60"
        >
          <Check className="h-3.5 w-3.5" />
          {pending ? "Saving…" : "Save block"}
        </button>
      </div>
    </form>
  )
}

function Field({
  label,
  name,
  defaultValue,
  textarea,
  rows,
  mono,
}: {
  label: string
  name: string
  defaultValue: string
  textarea?: boolean
  rows?: number
  mono?: boolean
}) {
  const cls = `mt-1 w-full border border-border bg-background px-3 py-2 text-sm ${
    mono ? "font-mono" : ""
  } ${textarea ? "resize-y" : ""}`
  return (
    <div>
      <label className="text-[11px] tracking-[0.2em] uppercase text-muted-foreground">
        {label}
      </label>
      {textarea ? (
        <textarea
          name={name}
          defaultValue={defaultValue}
          rows={rows ?? 3}
          className={cls}
        />
      ) : (
        <input name={name} defaultValue={defaultValue} className={cls} />
      )}
    </div>
  )
}
