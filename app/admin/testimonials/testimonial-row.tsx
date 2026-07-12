"use client"

import { useState, useTransition } from "react"
import { Pencil, Trash2, Check, X, Eye, EyeOff, Star } from "lucide-react"
import { toast } from "sonner"
import {
  deleteTestimonialAction,
  togglePublishedAction,
  updateTestimonialAction,
} from "./actions"

interface Props {
  id: string
  quote: string
  authorName: string
  authorContext: string
  rating: number
  departmentSlug: string
  isPublished: boolean
  departments: { slug: string; name: string }[]
}

export function TestimonialRow(props: Props) {
  const {
    id,
    quote,
    authorName,
    authorContext,
    rating,
    departmentSlug,
    isPublished,
    departments,
  } = props
  const [editing, setEditing] = useState(false)
  const [pending, startTransition] = useTransition()

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const fd = new FormData(e.currentTarget)
    startTransition(async () => {
      const res = await updateTestimonialAction(id, fd)
      if (res?.error) {
        toast.error(res.error)
        return // keep the editor open so nothing is lost
      }
      toast.success("Testimonial saved.")
      setEditing(false)
    })
  }

  if (editing) {
    return (
      <li className="p-5 bg-secondary/30">
        <form onSubmit={handleSubmit} className="space-y-3">
          <textarea
            name="quote"
            defaultValue={quote}
            required
            rows={3}
            placeholder="Quote"
            className="w-full border border-border bg-background px-3 py-2 text-sm resize-none"
          />
          <div className="grid sm:grid-cols-2 gap-3">
            <input
              name="authorName"
              defaultValue={authorName}
              required
              placeholder="Author name"
              className="w-full border border-border bg-background px-3 py-2 text-sm"
            />
            <input
              name="authorContext"
              defaultValue={authorContext}
              placeholder="Achrafieh · Live edge"
              className="w-full border border-border bg-background px-3 py-2 text-sm"
            />
          </div>
          <div className="grid sm:grid-cols-3 gap-3">
            <select
              name="rating"
              defaultValue={String(rating)}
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
              defaultValue={departmentSlug}
              className="w-full border border-border bg-background px-3 py-2 text-sm"
            >
              <option value="">All departments</option>
              {departments.map((d) => (
                <option key={d.slug} value={d.slug}>
                  {d.name}
                </option>
              ))}
            </select>
            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                name="isPublished"
                defaultChecked={isPublished}
              />
              Published
            </label>
          </div>
          <div className="flex gap-2 justify-end">
            <button
              type="button"
              onClick={() => setEditing(false)}
              className="text-xs text-muted-foreground hover:text-foreground inline-flex items-center gap-1"
            >
              <X className="h-3.5 w-3.5" />
              Cancel
            </button>
            <button
              type="submit"
              disabled={pending}
              className="bg-foreground text-background px-4 py-1.5 text-xs tracking-[0.2em] uppercase inline-flex items-center gap-1 disabled:opacity-60"
            >
              <Check className="h-3.5 w-3.5" />
              Save
            </button>
          </div>
        </form>
      </li>
    )
  }

  return (
    <li className="p-5 flex items-start justify-between gap-4">
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2 mb-1">
          {[...Array(rating)].map((_, i) => (
            <Star key={i} className="h-3 w-3 fill-current text-primary" />
          ))}
        </div>
        <p className="text-sm leading-relaxed">&ldquo;{quote}&rdquo;</p>
        <p className="text-xs text-muted-foreground mt-2">
          — {authorName}
          {authorContext ? ` · ${authorContext}` : ""}
          {departmentSlug ? ` · /${departmentSlug}` : ""}
        </p>
        {!isPublished && (
          <p className="text-[10px] tracking-[0.2em] uppercase text-muted-foreground mt-2">
            Draft
          </p>
        )}
      </div>
      <div className="flex items-center gap-3 flex-shrink-0">
        <button
          onClick={() =>
            startTransition(async () => {
              const res = await togglePublishedAction(id)
              if (res?.error) toast.error(res.error)
              else toast.success(isPublished ? "Unpublished." : "Published.")
            })
          }
          disabled={pending}
          className="text-muted-foreground hover:text-foreground disabled:opacity-30"
          aria-label={isPublished ? "Unpublish" : "Publish"}
          title={isPublished ? "Unpublish" : "Publish"}
        >
          {isPublished ? (
            <Eye className="h-4 w-4" />
          ) : (
            <EyeOff className="h-4 w-4" />
          )}
        </button>
        <button
          onClick={() => setEditing(true)}
          className="text-muted-foreground hover:text-foreground"
          aria-label="Edit"
        >
          <Pencil className="h-4 w-4" />
        </button>
        <button
          disabled={pending}
          onClick={() => {
            if (!confirm(`Delete testimonial from ${authorName}?`)) return
            startTransition(async () => {
              const res = await deleteTestimonialAction(id)
              if (res?.error) toast.error(res.error)
              else toast.success("Testimonial deleted.")
            })
          }}
          className="text-muted-foreground hover:text-destructive disabled:opacity-30"
          aria-label="Delete"
        >
          <Trash2 className="h-4 w-4" />
        </button>
      </div>
    </li>
  )
}
