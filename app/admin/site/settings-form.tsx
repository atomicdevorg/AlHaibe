"use client"

import { useState, useTransition } from "react"
import { Check, Trash2 } from "lucide-react"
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
  const [savedAt, setSavedAt] = useState<number | null>(null)

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const fd = new FormData(e.currentTarget)
    startTransition(async () => {
      await updateSiteSettingsAction(fd)
      setSavedAt(Date.now())
    })
  }

  function handleDelete(key: string) {
    if (!confirm(`Delete setting "${key}"?`)) return
    startTransition(async () => {
      await deleteSiteSettingAction(key)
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
                className="w-full border border-border bg-background px-3 py-2 text-sm resize-y"
              />
            ) : (
              <input
                name={`value:${r.key}`}
                defaultValue={r.value}
                className="w-full border border-border bg-background px-3 py-2 text-sm"
              />
            )}
            <button
              type="button"
              onClick={() => handleDelete(r.key)}
              className="text-muted-foreground hover:text-destructive p-2"
              aria-label={`Delete ${r.key}`}
              title="Delete this setting"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        )
      })}

      <div className="px-5 py-4 flex items-center justify-end gap-3">
        {savedAt && !pending && (
          <span className="text-xs text-muted-foreground">Saved.</span>
        )}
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
