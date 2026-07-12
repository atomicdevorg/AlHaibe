"use client"

import { useState, useTransition } from "react"
import { useRouter } from "next/navigation"
import { Minus, Plus, ShoppingBag, Check } from "lucide-react"
import { addToCartAction } from "@/app/cart/actions"

type FieldType =
  | "TEXT"
  | "TEXTAREA"
  | "NUMBER"
  | "SELECT"
  | "RADIO"
  | "CHECKBOX"
  | "CHECKBOX_GROUP"
  | "DATE"
  | "FILE"

interface Field {
  id: string
  label: string
  type: FieldType
  required: boolean
  placeholder?: string
  helpText?: string
  options: { label: string; value: string }[]
}

export function ProductPurchase({
  productId,
  fields,
}: {
  productId: string
  fields: Field[]
}) {
  const router = useRouter()
  const [quantity, setQuantity] = useState(1)
  const [values, setValues] = useState<Record<string, string>>({})
  const [groupValues, setGroupValues] = useState<Record<string, Set<string>>>({})
  const [error, setError] = useState<string | null>(null)
  const [added, setAdded] = useState(false)
  const [pending, startTransition] = useTransition()

  function setVal(id: string, v: string) {
    setValues((s) => ({ ...s, [id]: v }))
  }

  function toggleGroupVal(id: string, v: string) {
    setGroupValues((s) => {
      const next = new Set(s[id] ?? [])
      if (next.has(v)) next.delete(v)
      else next.add(v)
      return { ...s, [id]: next }
    })
  }

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setError(null)

    // Build payload — encode CHECKBOX_GROUP as JSON array string
    const payload: Record<string, string> = {}
    for (const f of fields) {
      if (f.type === "CHECKBOX_GROUP") {
        const set = groupValues[f.id]
        const arr = set ? Array.from(set) : []
        if (arr.length > 0) payload[f.id] = JSON.stringify(arr)
      } else if (f.type === "CHECKBOX") {
        if (values[f.id] === "true") payload[f.id] = "true"
      } else {
        const v = values[f.id]
        if (v !== undefined && v !== "") payload[f.id] = v
      }

      if (f.required) {
        const has =
          f.type === "CHECKBOX_GROUP"
            ? (groupValues[f.id]?.size ?? 0) > 0
            : f.type === "CHECKBOX"
              ? values[f.id] === "true"
              : !!payload[f.id]
        if (!has) {
          setError(`Please fill in: ${f.label}`)
          return
        }
      }
    }

    startTransition(async () => {
      const result = await addToCartAction(productId, quantity, payload)
      if (!result.ok) {
        setError(result.error ?? "Could not add to cart")
        return
      }
      setAdded(true)
      setTimeout(() => setAdded(false), 2000)
    })
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {fields.map((f) => (
        <FieldInput
          key={f.id}
          field={f}
          value={values[f.id] ?? ""}
          groupValue={groupValues[f.id] ?? new Set()}
          onChange={(v) => setVal(f.id, v)}
          onToggleGroup={(v) => toggleGroupVal(f.id, v)}
        />
      ))}

      <div className="flex items-center gap-4">
        <div className="inline-flex items-center border border-border">
          <button
            type="button"
            onClick={() => setQuantity(Math.max(1, quantity - 1))}
            className="h-11 w-11 flex items-center justify-center text-muted-foreground hover:text-foreground"
            aria-label="Decrease"
          >
            <Minus className="h-3.5 w-3.5" />
          </button>
          <span className="h-11 w-12 flex items-center justify-center text-sm font-medium">
            {quantity}
          </span>
          <button
            type="button"
            onClick={() => setQuantity(quantity + 1)}
            className="h-11 w-11 flex items-center justify-center text-muted-foreground hover:text-foreground"
            aria-label="Increase"
          >
            <Plus className="h-3.5 w-3.5" />
          </button>
        </div>

        <button
          type="submit"
          disabled={pending}
          className="flex-1 inline-flex items-center justify-center gap-2 bg-foreground text-background h-11 px-6 text-xs tracking-[0.2em] uppercase hover:bg-foreground/90 transition-colors disabled:opacity-60"
        >
          {added ? (
            <>
              <Check className="h-4 w-4" />
              Added to cart
            </>
          ) : (
            <>
              <ShoppingBag className="h-4 w-4" />
              {pending ? "Adding…" : "Add to cart"}
            </>
          )}
        </button>
      </div>

      {error && (
        <p className="text-xs text-destructive border border-destructive/30 bg-destructive/5 px-3 py-2">
          {error}
        </p>
      )}

      {added && (
        <button
          type="button"
          onClick={() => router.push("/cart")}
          className="w-full text-xs tracking-[0.2em] uppercase text-muted-foreground hover:text-foreground underline underline-offset-4"
        >
          Continue to cart →
        </button>
      )}
    </form>
  )
}

function FieldInput({
  field: f,
  value,
  groupValue,
  onChange,
  onToggleGroup,
}: {
  field: Field
  value: string
  groupValue: Set<string>
  onChange: (v: string) => void
  onToggleGroup: (v: string) => void
}) {
  const baseLabel = (
    <span className="block text-[11px] uppercase tracking-[0.2em] text-muted-foreground mb-2">
      {f.label}
      {f.required && <span className="text-primary"> *</span>}
    </span>
  )

  const help = f.helpText ? (
    <p className="text-[11px] text-muted-foreground mt-1.5">{f.helpText}</p>
  ) : null

  switch (f.type) {
    case "TEXTAREA":
      return (
        <label className="block">
          {baseLabel}
          <textarea
            rows={4}
            required={f.required}
            placeholder={f.placeholder}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            className="w-full border border-border bg-background px-3 py-2 text-sm focus:border-foreground focus:outline-none resize-none"
          />
          {help}
        </label>
      )
    case "NUMBER":
      return (
        <label className="block">
          {baseLabel}
          <input
            type="number"
            required={f.required}
            placeholder={f.placeholder}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            className="w-full border border-border bg-background px-3 py-2 text-sm"
          />
          {help}
        </label>
      )
    case "DATE":
      return (
        <label className="block">
          {baseLabel}
          <input
            type="date"
            required={f.required}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            className="w-full border border-border bg-background px-3 py-2 text-sm"
          />
          {help}
        </label>
      )
    case "FILE":
      return (
        <label className="block">
          {baseLabel}
          <input
            type="text"
            placeholder={f.placeholder ?? "Paste a link"}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            className="w-full border border-border bg-background px-3 py-2 text-sm"
          />
          <p className="text-[11px] text-muted-foreground mt-1.5">
            {f.helpText ?? "Send any reference photos to us by email."}
          </p>
        </label>
      )
    case "SELECT":
      return (
        <label className="block">
          {baseLabel}
          <select
            required={f.required}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            className="w-full border border-border bg-background px-3 py-2 text-sm"
          >
            <option value="">— Choose —</option>
            {f.options.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
          {help}
        </label>
      )
    case "RADIO":
      return (
        <fieldset>
          {baseLabel}
          <div className="grid sm:grid-cols-2 gap-2">
            {f.options.map((o) => (
              <label
                key={o.value}
                className={`flex items-center gap-2 px-3 py-2 border cursor-pointer text-sm transition-colors ${
                  value === o.value
                    ? "border-foreground bg-secondary/40"
                    : "border-border hover:border-foreground/30"
                }`}
              >
                <input
                  type="radio"
                  name={f.id}
                  value={o.value}
                  checked={value === o.value}
                  onChange={() => onChange(o.value)}
                  className="sr-only"
                />
                {o.label}
              </label>
            ))}
          </div>
          {help}
        </fieldset>
      )
    case "CHECKBOX":
      return (
        <label className="flex items-start gap-2 cursor-pointer">
          <input
            type="checkbox"
            checked={value === "true"}
            onChange={(e) => onChange(e.target.checked ? "true" : "")}
            className="h-4 w-4 mt-0.5"
          />
          <span className="text-sm">
            {f.label}
            {f.required && <span className="text-primary"> *</span>}
            {f.helpText && (
              <span className="block text-[11px] text-muted-foreground">
                {f.helpText}
              </span>
            )}
          </span>
        </label>
      )
    case "CHECKBOX_GROUP":
      return (
        <fieldset>
          {baseLabel}
          <div className="grid sm:grid-cols-2 gap-2">
            {f.options.map((o) => {
              const checked = groupValue.has(o.value)
              return (
                <label
                  key={o.value}
                  className={`flex items-center gap-2 px-3 py-2 border cursor-pointer text-sm transition-colors ${
                    checked
                      ? "border-foreground bg-secondary/40"
                      : "border-border hover:border-foreground/30"
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => onToggleGroup(o.value)}
                    className="h-4 w-4"
                  />
                  {o.label}
                </label>
              )
            })}
          </div>
          {help}
        </fieldset>
      )
    case "TEXT":
    default:
      return (
        <label className="block">
          {baseLabel}
          <input
            type="text"
            required={f.required}
            placeholder={f.placeholder}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            className="w-full border border-border bg-background px-3 py-2 text-sm"
          />
          {help}
        </label>
      )
  }
}
