"use client"

import { useId, useState, useTransition } from "react"
import {
  Pencil,
  Trash2,
  Check,
  X,
  ArrowUp,
  ArrowDown,
} from "lucide-react"
import { toast } from "sonner"
import {
  deleteContentItemAction,
  moveContentItemAction,
  updateContentItemAction,
} from "../actions"

interface Item {
  id: string
  iconName: string
  eyebrow: string
  title: string
  body: string
  imageUrl: string
  imageAlt: string
  href: string
  ctaLabel: string
}

export function ItemList({ items }: { items: Item[] }) {
  if (items.length === 0) {
    return (
      <p className="bg-background border border-border p-8 text-center text-sm text-muted-foreground">
        No items yet — use the form below to add the first one.
      </p>
    )
  }
  return (
    <ul className="bg-background border border-border divide-y divide-border">
      {items.map((it, idx) => (
        <ItemRow
          key={it.id}
          item={it}
          isFirst={idx === 0}
          isLast={idx === items.length - 1}
        />
      ))}
    </ul>
  )
}

function ItemRow({
  item,
  isFirst,
  isLast,
}: {
  item: Item
  isFirst: boolean
  isLast: boolean
}) {
  const [editing, setEditing] = useState(false)
  const [pending, startTransition] = useTransition()
  const bodyId = useId()

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const fd = new FormData(e.currentTarget)
    startTransition(async () => {
      const res = await updateContentItemAction(item.id, fd)
      if (res?.error) {
        toast.error(res.error)
        return // keep the editor open so nothing is lost
      }
      toast.success("Item saved.")
      setEditing(false)
    })
  }

  if (editing) {
    return (
      <li className="p-5 bg-secondary/30">
        <form onSubmit={handleSubmit} className="space-y-3">
          <div className="grid sm:grid-cols-3 gap-3">
            <FieldSm name="iconName" label="Icon" defaultValue={item.iconName} />
            <FieldSm name="eyebrow" label="Eyebrow" defaultValue={item.eyebrow} />
            <FieldSm name="title" label="Title" defaultValue={item.title} />
          </div>
          <div>
            <label
              htmlFor={bodyId}
              className="text-[11px] tracking-[0.2em] uppercase text-muted-foreground"
            >
              Body
            </label>
            <textarea
              id={bodyId}
              name="body"
              defaultValue={item.body}
              rows={4}
              className="mt-1 w-full border border-border bg-background px-3 py-2 text-sm resize-y"
            />
          </div>
          <div className="grid sm:grid-cols-2 gap-3">
            <FieldSm name="imageUrl" label="Image URL" defaultValue={item.imageUrl} mono />
            <FieldSm name="imageAlt" label="Image alt" defaultValue={item.imageAlt} />
          </div>
          <div className="grid sm:grid-cols-2 gap-3">
            <FieldSm name="href" label="Link href" defaultValue={item.href} mono />
            <FieldSm name="ctaLabel" label="Link label" defaultValue={item.ctaLabel} />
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
              Save item
            </button>
          </div>
        </form>
      </li>
    )
  }

  const headline = item.title || item.eyebrow || "(untitled)"
  return (
    <li className="p-5 flex items-start justify-between gap-4">
      <div className="min-w-0 flex-1">
        {item.eyebrow && (
          <p className="text-[10px] tracking-[0.25em] uppercase text-muted-foreground">
            {item.eyebrow}
          </p>
        )}
        <p className="font-serif text-base">{headline}</p>
        {item.body && (
          <p className="text-xs text-muted-foreground mt-1 line-clamp-2">
            {item.body}
          </p>
        )}
        {(item.iconName || item.href) && (
          <p className="text-[11px] text-muted-foreground font-mono mt-2 truncate">
            {item.iconName && `icon: ${item.iconName}`}
            {item.iconName && item.href && " · "}
            {item.href && `→ ${item.href}`}
          </p>
        )}
      </div>
      <div className="flex items-center gap-2 flex-shrink-0">
        <button
          disabled={isFirst || pending}
          onClick={() =>
            startTransition(async () => {
              const res = await moveContentItemAction(item.id, "up")
              if (res?.error) toast.error(res.error)
            })
          }
          className="text-muted-foreground hover:text-foreground disabled:opacity-20"
          aria-label="Move up"
        >
          <ArrowUp className="h-4 w-4" />
        </button>
        <button
          disabled={isLast || pending}
          onClick={() =>
            startTransition(async () => {
              const res = await moveContentItemAction(item.id, "down")
              if (res?.error) toast.error(res.error)
            })
          }
          className="text-muted-foreground hover:text-foreground disabled:opacity-20"
          aria-label="Move down"
        >
          <ArrowDown className="h-4 w-4" />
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
            if (!confirm(`Delete this item?`)) return
            startTransition(async () => {
              const res = await deleteContentItemAction(item.id)
              if (res?.error) toast.error(res.error)
              else toast.success("Item deleted.")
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

function FieldSm({
  name,
  label,
  defaultValue,
  mono,
}: {
  name: string
  label: string
  defaultValue: string
  mono?: boolean
}) {
  const id = useId()
  return (
    <div>
      <label
        htmlFor={id}
        className="text-[11px] tracking-[0.2em] uppercase text-muted-foreground"
      >
        {label}
      </label>
      <input
        id={id}
        name={name}
        defaultValue={defaultValue}
        className={`mt-1 w-full border border-border bg-background px-3 py-2 text-sm ${
          mono ? "font-mono" : ""
        }`}
      />
    </div>
  )
}
