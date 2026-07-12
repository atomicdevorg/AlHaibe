"use client"

import { useState, useTransition } from "react"
import { Pencil, Trash2, Check, X } from "lucide-react"
import { toast } from "sonner"
import { deleteDepartmentAction, updateDepartmentAction } from "./actions"

interface Props {
  id: string
  slug: string
  name: string
  tagline: string
  description: string
  productCount: number
}

export function DepartmentRow({
  id,
  slug,
  name,
  tagline,
  description,
  productCount,
}: Props) {
  const [editing, setEditing] = useState(false)
  const [pending, startTransition] = useTransition()

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const fd = new FormData(e.currentTarget)
    startTransition(async () => {
      const res = await updateDepartmentAction(id, fd)
      if (res?.error) {
        toast.error(res.error)
        return // keep the editor open so nothing is lost
      }
      toast.success("Department saved.")
      setEditing(false)
    })
  }

  if (editing) {
    return (
      <li className="p-5 bg-secondary/30">
        <form onSubmit={handleSubmit} className="space-y-3">
          <input
            name="name"
            defaultValue={name}
            required
            className="w-full border border-border bg-background px-3 py-2 text-sm"
          />
          <input
            name="tagline"
            defaultValue={tagline}
            placeholder="Tagline"
            className="w-full border border-border bg-background px-3 py-2 text-sm"
          />
          <textarea
            name="description"
            defaultValue={description}
            rows={3}
            placeholder="Description"
            className="w-full border border-border bg-background px-3 py-2 text-sm resize-none"
          />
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
      <div className="min-w-0">
        <p className="font-serif text-base">{name}</p>
        <p className="text-xs text-muted-foreground font-mono">/{slug}</p>
        {tagline && <p className="text-xs text-muted-foreground mt-1">{tagline}</p>}
        <p className="text-[10px] tracking-[0.2em] uppercase text-muted-foreground mt-2">
          {productCount} {productCount === 1 ? "product" : "products"}
        </p>
      </div>
      <div className="flex items-center gap-3 flex-shrink-0">
        <button
          onClick={() => setEditing(true)}
          className="text-muted-foreground hover:text-foreground"
          aria-label="Edit"
        >
          <Pencil className="h-4 w-4" />
        </button>
        <button
          disabled={productCount > 0 || pending}
          title={
            productCount > 0
              ? "Move or delete products first"
              : "Delete department"
          }
          onClick={() => {
            if (!confirm(`Delete "${name}"?`)) return
            startTransition(async () => {
              const res = await deleteDepartmentAction(id)
              if (res?.error) toast.error(res.error)
              else toast.success("Department deleted.")
            })
          }}
          aria-label="Delete department"
          className="text-muted-foreground hover:text-destructive disabled:opacity-30 disabled:cursor-not-allowed"
        >
          <Trash2 className="h-4 w-4" />
        </button>
      </div>
    </li>
  )
}
