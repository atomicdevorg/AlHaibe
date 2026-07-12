"use client"

import { useState, useTransition } from "react"
import { Check, Trash2 } from "lucide-react"
import { toast } from "sonner"
import {
  deleteSiteSettingAction,
  updateSiteSettingsAction,
} from "./actions"

interface Row {
  key: string
  value: string
  label: string | null
}

export function SettingsForm({ rows }: { rows: Row[] }) {
  const [pending, startTransition] = useTransition()
  const [deletingKey, setDeletingKey] = useState<string | null>(null)

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const fd = new FormData(e.currentTarget)
    startTransition(async () => {
      const res = await updateSiteSettingsAction(fd)
      if (res?.error) toast.error(res.error)
      else toast.success("Settings saved.")
    })
  }

  function handleDelete(key: string) {
    if (!confirm(`Delete setting "${key}"?`)) return
    setDeletingKey(key)
    startTransition(async () => {
      const res = await deleteSiteSettingAction(key)
      setDeletingKey(null)
      if (res?.error) toast.error(res.error)
      else toast.success(`Setting "${key}" deleted.`)
    })
  }

  return (
    <form onSubmit={handleSubmit} className="divide-y divide-border">
      {rows.map((r) => {
        const isLong = r.value.length > 60 || r.value.includes("\n")
        return (
          <div key={r.key} className="px-5 py-4 grid sm:grid-cols-[200px_1fr_auto] gap-3 items-start">
            <div className="min-w-0">
              <p className="text-sm">{r.label ?? r.key}</p>
              <p className="text-[11px] text-muted-foreground font-mono truncate">
                {r.key}
              </p>
            </div>
            {isLong ? (
              <textarea
                name={`value:${r.key}`}
                defaultValue={r.value}
                rows={3}
                aria-label={r.label ?? r.key}
                className="w-full border border-border bg-background px-3 py-2 text-sm resize-y"
              />
            ) : (
              <input
                name={`value:${r.key}`}
                defaultValue={r.value}
                aria-label={r.label ?? r.key}
                className="w-full border border-border bg-background px-3 py-2 text-sm"
              />
            )}
            <button
              type="button"
              disabled={pending}
              onClick={() => handleDelete(r.key)}
              className="text-muted-foreground hover:text-destructive p-2 disabled:opacity-40"
              aria-label={`Delete ${r.key}`}
              title="Delete this setting"
            >
              {deletingKey === r.key ? (
                <span className="text-[10px] tracking-wide uppercase">…</span>
              ) : (
                <Trash2 className="h-4 w-4" />
              )}
            </button>
          </div>
        )
      })}

      <div className="px-5 py-4 flex items-center justify-end gap-3">
        <button
          type="submit"
          disabled={pending}
          className="bg-foreground text-background px-5 py-2 text-xs tracking-[0.2em] uppercase inline-flex items-center gap-2 disabled:opacity-60"
        >
          <Check className="h-3.5 w-3.5" />
          {pending ? "Saving…" : "Save group"}
        </button>
      </div>
    </form>
  )
}
