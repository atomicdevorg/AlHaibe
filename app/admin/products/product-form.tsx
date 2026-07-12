"use client"

import { useActionState, useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { Plus, Trash2, GripVertical } from "lucide-react"
import { toast } from "sonner"
import type { ProductFormState } from "./actions"

// Plain shapes used in the form — match server-side ParsedField/ParsedImage.
export type FieldType =
  | "TEXT"
  | "TEXTAREA"
  | "NUMBER"
  | "SELECT"
  | "RADIO"
  | "CHECKBOX"
  | "CHECKBOX_GROUP"
  | "DATE"
  | "FILE"

export type PreviewMode = "IMAGE_ONLY" | "MODEL_ONLY" | "IMAGE_AND_MODEL"

export interface FieldOption {
  id?: string
  label: string
  value: string
}

export interface FormField {
  id?: string
  label: string
  type: FieldType
  required: boolean
  placeholder?: string
  helpText?: string
  options: FieldOption[]
}

export interface FormImage {
  id?: string
  assetId: string
  alt?: string
  url?: string // for preview only
}

export interface MediaAssetLite {
  id: string
  url: string
  fileName: string
  kind: "IMAGE" | "MODEL_3D"
}

export interface DepartmentLite {
  id: string
  name: string
  slug: string
}

export interface ProductInitial {
  name: string
  slug: string
  meta: string
  shortDescription: string
  description: string
  departmentId: string
  price: string
  priceLabel: string
  currency: string
  badge: string
  inStock: boolean
  isPublished: boolean
  isFeatured: boolean
  previewMode: PreviewMode
  modelAssetId: string | null
  images: FormImage[]
  fields: FormField[]
}

const FIELD_TYPE_LABELS: Record<FieldType, string> = {
  TEXT: "Text input",
  TEXTAREA: "Long text",
  NUMBER: "Number",
  SELECT: "Dropdown",
  RADIO: "Radio buttons",
  CHECKBOX: "Single checkbox",
  CHECKBOX_GROUP: "Checkbox group",
  DATE: "Date",
  FILE: "File upload",
}

const PREVIEW_MODE_LABELS: Record<PreviewMode, string> = {
  IMAGE_ONLY: "Images only",
  MODEL_ONLY: "3D model only",
  IMAGE_AND_MODEL: "Images and 3D model",
}

const TYPES_WITH_OPTIONS: FieldType[] = ["SELECT", "RADIO", "CHECKBOX_GROUP"]

interface Props {
  mode: "create" | "edit"
  initial: ProductInitial
  departments: DepartmentLite[]
  imageAssets: MediaAssetLite[]
  modelAssets: MediaAssetLite[]
  action: (
    state: ProductFormState,
    form: FormData
  ) => Promise<ProductFormState>
}

const initialState: ProductFormState = {}

export function ProductForm({
  mode,
  initial,
  departments,
  imageAssets,
  modelAssets,
  action,
}: Props) {
  const router = useRouter()
  const [state, formAction, pending] = useActionState(action, initialState)

  useEffect(() => {
    if (state.ok) toast.success("Product saved.")
  }, [state])

  const [name, setName] = useState(initial.name)
  const [slug, setSlug] = useState(initial.slug)
  const [meta, setMeta] = useState(initial.meta)
  const [shortDescription, setShortDescription] = useState(initial.shortDescription)
  const [description, setDescription] = useState(initial.description)
  const [departmentId, setDepartmentId] = useState(initial.departmentId)
  const [price, setPrice] = useState(initial.price)
  const [priceLabel, setPriceLabel] = useState(initial.priceLabel)
  const [currency, setCurrency] = useState(initial.currency)
  const [badge, setBadge] = useState(initial.badge)
  const [inStock, setInStock] = useState(initial.inStock)
  const [isPublished, setIsPublished] = useState(initial.isPublished)
  const [isFeatured, setIsFeatured] = useState(initial.isFeatured)
  const [previewMode, setPreviewMode] = useState<PreviewMode>(initial.previewMode)
  const [modelAssetId, setModelAssetId] = useState<string | null>(initial.modelAssetId)
  const [images, setImages] = useState<FormImage[]>(initial.images)
  const [fields, setFields] = useState<FormField[]>(initial.fields)

  const slugFromName = (s: string) =>
    s
      .toLowerCase()
      .trim()
      .replace(/[^\w\s-]/g, "")
      .replace(/\s+/g, "-")
      .replace(/-+/g, "-")

  function addImage(assetId: string) {
    const a = imageAssets.find((x) => x.id === assetId)
    if (!a) return
    if (images.some((i) => i.assetId === assetId)) return
    setImages([...images, { assetId, url: a.url, alt: "" }])
  }

  function moveImage(idx: number, dir: -1 | 1) {
    const next = [...images]
    const target = idx + dir
    if (target < 0 || target >= next.length) return
    ;[next[idx], next[target]] = [next[target], next[idx]]
    setImages(next)
  }

  function addField() {
    setFields([
      ...fields,
      {
        label: "",
        type: "TEXT",
        required: false,
        placeholder: "",
        helpText: "",
        options: [],
      },
    ])
  }

  function updateField(idx: number, patch: Partial<FormField>) {
    setFields(fields.map((f, i) => (i === idx ? { ...f, ...patch } : f)))
  }

  function removeField(idx: number) {
    setFields(fields.filter((_, i) => i !== idx))
  }

  function moveField(idx: number, dir: -1 | 1) {
    const next = [...fields]
    const target = idx + dir
    if (target < 0 || target >= next.length) return
    ;[next[idx], next[target]] = [next[target], next[idx]]
    setFields(next)
  }

  function addOption(fieldIdx: number) {
    const next = [...fields]
    next[fieldIdx].options.push({ label: "", value: "" })
    setFields(next)
  }

  function updateOption(
    fieldIdx: number,
    optIdx: number,
    patch: Partial<FieldOption>
  ) {
    const next = [...fields]
    next[fieldIdx].options[optIdx] = {
      ...next[fieldIdx].options[optIdx],
      ...patch,
    }
    setFields(next)
  }

  function removeOption(fieldIdx: number, optIdx: number) {
    const next = [...fields]
    next[fieldIdx].options.splice(optIdx, 1)
    setFields(next)
  }

  return (
    <form action={formAction} className="space-y-10 max-w-4xl">
      {/* Hidden serialized blocks */}
      <input
        type="hidden"
        name="images"
        value={JSON.stringify(
          images.map(({ id, assetId, alt }) => ({ id, assetId, alt }))
        )}
      />
      <input type="hidden" name="fields" value={JSON.stringify(fields)} />

      {/* Basics */}
      <Section title="Basics">
        <div className="grid sm:grid-cols-2 gap-4">
          <Input
            label="Name"
            name="name"
            value={name}
            onChange={(e) => {
              const v = e.target.value
              setName(v)
              if (mode === "create" && (slug === "" || slug === slugFromName(name))) {
                setSlug(slugFromName(v))
              }
            }}
            required
          />
          <Input
            label="Slug"
            name="slug"
            value={slug}
            onChange={(e) => setSlug(e.target.value)}
            placeholder="walnut-live-edge-table"
          />
          <Input
            label="Meta line (small description)"
            name="meta"
            value={meta}
            onChange={(e) => setMeta(e.target.value)}
            className="sm:col-span-2"
            placeholder="French walnut · 280 × 100 cm"
          />
          <Textarea
            label="Short description (for cards)"
            name="shortDescription"
            value={shortDescription}
            onChange={(e) => setShortDescription(e.target.value)}
            rows={2}
            className="sm:col-span-2"
            placeholder="One sentence the customer reads in the listing."
          />
          <Textarea
            label="Description"
            name="description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={6}
            className="sm:col-span-2"
          />
          <Input
            label="Badge (optional)"
            name="badge"
            value={badge}
            onChange={(e) => setBadge(e.target.value)}
            placeholder="e.g. Made to Order, In Stock, One of One"
          />
          <Input
            label="Price label (optional)"
            name="priceLabel"
            value={priceLabel}
            onChange={(e) => setPriceLabel(e.target.value)}
            placeholder="e.g. From $X · Quoted on inquiry"
          />
          <Select
            label="Department"
            name="departmentId"
            value={departmentId}
            onChange={(e) => setDepartmentId(e.target.value)}
            required
          >
            <option value="">— Pick a department —</option>
            {departments.map((d) => (
              <option key={d.id} value={d.id}>
                {d.name}
              </option>
            ))}
          </Select>
          <div className="grid grid-cols-[1fr_120px] gap-2">
            <Input
              label="Price"
              name="price"
              type="number"
              step="0.01"
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              placeholder="Leave blank for ‘on request’"
            />
            <Input
              label="Currency"
              name="currency"
              value={currency}
              onChange={(e) => setCurrency(e.target.value.toUpperCase())}
              maxLength={3}
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-6 mt-2">
          <Toggle
            label="In stock"
            name="inStock"
            checked={inStock}
            onChange={setInStock}
          />
          <Toggle
            label="Published"
            name="isPublished"
            checked={isPublished}
            onChange={setIsPublished}
          />
          <Toggle
            label="Featured"
            name="isFeatured"
            checked={isFeatured}
            onChange={setIsFeatured}
          />
        </div>
      </Section>

      {/* Preview */}
      <Section title="Preview">
        <Select
          label="Preview mode"
          name="previewMode"
          value={previewMode}
          onChange={(e) => setPreviewMode(e.target.value as PreviewMode)}
        >
          {(Object.keys(PREVIEW_MODE_LABELS) as PreviewMode[]).map((m) => (
            <option key={m} value={m}>
              {PREVIEW_MODE_LABELS[m]}
            </option>
          ))}
        </Select>

        {/* Images */}
        {(previewMode === "IMAGE_ONLY" || previewMode === "IMAGE_AND_MODEL") && (
          <div className="mt-6">
            <p className="text-[11px] uppercase tracking-[0.2em] text-muted-foreground mb-3">
              Images
            </p>

            {images.length > 0 ? (
              <ul className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-4">
                {images.map((img, idx) => (
                  <li key={img.assetId} className="border border-border bg-background">
                    {img.url && (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={img.url}
                        alt=""
                        className="aspect-square w-full object-cover"
                      />
                    )}
                    <div className="p-2 space-y-2">
                      <input
                        type="text"
                        value={img.alt ?? ""}
                        onChange={(e) => {
                          const next = [...images]
                          next[idx] = { ...next[idx], alt: e.target.value }
                          setImages(next)
                        }}
                        placeholder="Alt text"
                        className="w-full border border-border px-2 py-1 text-xs"
                      />
                      <div className="flex items-center justify-between">
                        <div className="flex gap-1">
                          <button
                            type="button"
                            onClick={() => moveImage(idx, -1)}
                            disabled={idx === 0}
                            aria-label="Move image earlier"
                            className="text-xs text-muted-foreground hover:text-foreground disabled:opacity-30"
                          >
                            ↑
                          </button>
                          <button
                            type="button"
                            onClick={() => moveImage(idx, 1)}
                            disabled={idx === images.length - 1}
                            aria-label="Move image later"
                            className="text-xs text-muted-foreground hover:text-foreground disabled:opacity-30"
                          >
                            ↓
                          </button>
                        </div>
                        <button
                          type="button"
                          onClick={() =>
                            setImages(images.filter((_, i) => i !== idx))
                          }
                          aria-label="Remove image"
                          className="text-muted-foreground hover:text-destructive"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-muted-foreground mb-4">No images yet.</p>
            )}

            <select
              onChange={(e) => {
                if (e.target.value) {
                  addImage(e.target.value)
                  e.target.value = ""
                }
              }}
              aria-label="Add image from media library"
              className="border border-border bg-background px-3 py-2 text-sm"
              defaultValue=""
            >
              <option value="">+ Add image from media…</option>
              {imageAssets
                .filter((a) => !images.some((i) => i.assetId === a.id))
                .map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.fileName}
                  </option>
                ))}
            </select>
          </div>
        )}

        {/* 3D model */}
        {(previewMode === "MODEL_ONLY" || previewMode === "IMAGE_AND_MODEL") && (
          <div className="mt-6">
            <p className="text-[11px] uppercase tracking-[0.2em] text-muted-foreground mb-3">
              3D model
            </p>
            <select
              name="modelAssetId"
              value={modelAssetId ?? ""}
              onChange={(e) => setModelAssetId(e.target.value || null)}
              className="border border-border bg-background px-3 py-2 text-sm w-full"
            >
              <option value="">— No model —</option>
              {modelAssets.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.fileName}
                </option>
              ))}
            </select>
          </div>
        )}

        {/* Always include modelAssetId so it's submitted even when hidden */}
        {previewMode === "IMAGE_ONLY" && (
          <input type="hidden" name="modelAssetId" value="" />
        )}
      </Section>

      {/* Custom fields */}
      <Section
        title="Custom order fields"
        description="Add fields the customer fills in when adding this product to their cart — engraving text, fabric choice, dimensions, etc."
      >
        <div className="space-y-4">
          {fields.map((f, idx) => {
            const showOptions = TYPES_WITH_OPTIONS.includes(f.type)
            return (
              <div key={idx} className="border border-border bg-background p-5">
                <div className="flex items-start gap-3 mb-4">
                  <div className="flex flex-col gap-1 pt-2">
                    <button
                      type="button"
                      onClick={() => moveField(idx, -1)}
                      disabled={idx === 0}
                      aria-label="Move field up"
                      className="text-muted-foreground hover:text-foreground disabled:opacity-30 text-xs"
                    >
                      ↑
                    </button>
                    <button
                      type="button"
                      onClick={() => moveField(idx, 1)}
                      disabled={idx === fields.length - 1}
                      aria-label="Move field down"
                      className="text-muted-foreground hover:text-foreground disabled:opacity-30 text-xs"
                    >
                      ↓
                    </button>
                  </div>
                  <GripVertical className="h-4 w-4 text-muted-foreground/50 mt-2.5" />

                  <div className="flex-1 grid sm:grid-cols-2 gap-3">
                    <Input
                      label="Label"
                      value={f.label}
                      onChange={(e) => updateField(idx, { label: e.target.value })}
                    />
                    <Select
                      label="Type"
                      value={f.type}
                      onChange={(e) =>
                        updateField(idx, {
                          type: e.target.value as FieldType,
                          options: TYPES_WITH_OPTIONS.includes(
                            e.target.value as FieldType
                          )
                            ? f.options
                            : [],
                        })
                      }
                    >
                      {(Object.keys(FIELD_TYPE_LABELS) as FieldType[]).map((t) => (
                        <option key={t} value={t}>
                          {FIELD_TYPE_LABELS[t]}
                        </option>
                      ))}
                    </Select>
                    <Input
                      label="Placeholder"
                      value={f.placeholder ?? ""}
                      onChange={(e) =>
                        updateField(idx, { placeholder: e.target.value })
                      }
                    />
                    <Input
                      label="Help text"
                      value={f.helpText ?? ""}
                      onChange={(e) =>
                        updateField(idx, { helpText: e.target.value })
                      }
                    />
                  </div>

                  <button
                    type="button"
                    onClick={() => removeField(idx)}
                    className="text-muted-foreground hover:text-destructive mt-2"
                    aria-label="Remove field"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>

                <div className="ml-7 flex items-center gap-6 mb-4">
                  <Toggle
                    label="Required"
                    checked={f.required}
                    onChange={(v) => updateField(idx, { required: v })}
                  />
                </div>

                {showOptions && (
                  <div className="ml-7 border-t border-border pt-4">
                    <p className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground mb-3">
                      Options
                    </p>
                    {f.options.length > 0 && (
                      <ul className="space-y-2 mb-3">
                        {f.options.map((opt, oIdx) => (
                          <li key={oIdx} className="flex gap-2 items-center">
                            <input
                              type="text"
                              placeholder="Label"
                              value={opt.label}
                              onChange={(e) =>
                                updateOption(idx, oIdx, {
                                  label: e.target.value,
                                  value: opt.value || slugFromName(e.target.value),
                                })
                              }
                              className="flex-1 border border-border px-3 py-1.5 text-sm"
                            />
                            <input
                              type="text"
                              placeholder="Value"
                              value={opt.value}
                              onChange={(e) =>
                                updateOption(idx, oIdx, { value: e.target.value })
                              }
                              className="flex-1 border border-border px-3 py-1.5 text-sm font-mono"
                            />
                            <button
                              type="button"
                              onClick={() => removeOption(idx, oIdx)}
                              className="text-muted-foreground hover:text-destructive"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </li>
                        ))}
                      </ul>
                    )}
                    <button
                      type="button"
                      onClick={() => addOption(idx)}
                      className="text-xs underline underline-offset-2 text-muted-foreground hover:text-foreground"
                    >
                      + Add option
                    </button>
                  </div>
                )}
              </div>
            )
          })}

          <button
            type="button"
            onClick={addField}
            className="w-full border border-dashed border-border py-4 text-sm text-muted-foreground hover:text-foreground hover:border-foreground/30 transition-colors flex items-center justify-center gap-2"
          >
            <Plus className="h-4 w-4" />
            Add field
          </button>
        </div>
      </Section>

      {state.error && (
        <p className="text-sm text-destructive border border-destructive/30 bg-destructive/5 px-3 py-2">
          {state.error}
        </p>
      )}

      <div className="flex items-center justify-between gap-3 sticky bottom-0 bg-secondary/30 -mx-4 px-4 sm:-mx-6 sm:px-6 py-4 border-t border-border">
        <button
          type="button"
          onClick={() => router.back()}
          className="text-sm text-muted-foreground hover:text-foreground underline underline-offset-2"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={pending}
          className="bg-foreground text-background px-6 py-3 text-xs tracking-[0.2em] uppercase hover:bg-foreground/90 transition-colors disabled:opacity-60"
        >
          {pending
            ? "Saving…"
            : mode === "create"
              ? "Create product"
              : "Save changes"}
        </button>
      </div>
    </form>
  )
}

// ---------- primitives ----------

function Section({
  title,
  description,
  children,
}: {
  title: string
  description?: string
  children: React.ReactNode
}) {
  return (
    <section className="space-y-5">
      <div className="border-b border-border pb-3">
        <h2 className="font-serif text-xl font-medium">{title}</h2>
        {description && (
          <p className="text-sm text-muted-foreground mt-1">{description}</p>
        )}
      </div>
      {children}
    </section>
  )
}

function Input({
  label,
  className = "",
  ...props
}: React.InputHTMLAttributes<HTMLInputElement> & { label: string }) {
  return (
    <label className={`block ${className}`}>
      <span className="block text-[11px] uppercase tracking-[0.2em] text-muted-foreground mb-2">
        {label}
        {props.required && <span className="text-primary"> *</span>}
      </span>
      <input
        {...props}
        className="w-full border border-border bg-background px-3 py-2 text-sm focus:border-foreground focus:outline-none transition-colors"
      />
    </label>
  )
}

function Textarea({
  label,
  className = "",
  ...props
}: React.TextareaHTMLAttributes<HTMLTextAreaElement> & { label: string }) {
  return (
    <label className={`block ${className}`}>
      <span className="block text-[11px] uppercase tracking-[0.2em] text-muted-foreground mb-2">
        {label}
      </span>
      <textarea
        {...props}
        className="w-full border border-border bg-background px-3 py-2 text-sm focus:border-foreground focus:outline-none transition-colors resize-none"
      />
    </label>
  )
}

function Select({
  label,
  className = "",
  children,
  ...props
}: React.SelectHTMLAttributes<HTMLSelectElement> & { label: string }) {
  return (
    <label className={`block ${className}`}>
      <span className="block text-[11px] uppercase tracking-[0.2em] text-muted-foreground mb-2">
        {label}
        {props.required && <span className="text-primary"> *</span>}
      </span>
      <select
        {...props}
        className="w-full border border-border bg-background px-3 py-2 text-sm focus:border-foreground focus:outline-none"
      >
        {children}
      </select>
    </label>
  )
}

function Toggle({
  label,
  name,
  checked,
  onChange,
}: {
  label: string
  name?: string
  checked: boolean
  onChange: (v: boolean) => void
}) {
  return (
    <label className="inline-flex items-center gap-2 cursor-pointer">
      <input
        type="checkbox"
        name={name}
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        className="h-4 w-4"
      />
      <span className="text-sm">{label}</span>
    </label>
  )
}
