"use server"

import { revalidatePath } from "next/cache"
import { requireAdmin } from "@/lib/auth"
import { prisma } from "@/lib/prisma"

function emptyToNull(s: FormDataEntryValue | null): string | null {
  const v = String(s ?? "").trim()
  return v.length === 0 ? null : v
}

export interface ContentActionResult {
  ok?: boolean
  error?: string
}

// =============================================================
// ContentBlock — top-level fields
// =============================================================

export async function updateContentBlockAction(
  id: string,
  form: FormData
): Promise<ContentActionResult> {
  await requireAdmin()
  const eyebrow = emptyToNull(form.get("eyebrow"))
  const headline = emptyToNull(form.get("headline"))
  const body = emptyToNull(form.get("body"))
  const imageUrl = emptyToNull(form.get("imageUrl"))
  const imageAlt = emptyToNull(form.get("imageAlt"))
  const ctaLabel = emptyToNull(form.get("ctaLabel"))
  const ctaHref = emptyToNull(form.get("ctaHref"))
  const ctaLabel2 = emptyToNull(form.get("ctaLabel2"))
  const ctaHref2 = emptyToNull(form.get("ctaHref2"))
  const isPublished = form.get("isPublished") === "on"

  try {
    await prisma.contentBlock.update({
      where: { id },
      data: {
        eyebrow,
        headline,
        body,
        imageUrl,
        imageAlt,
        ctaLabel,
        ctaHref,
        ctaLabel2,
        ctaHref2,
        isPublished,
      },
    })
  } catch {
    return { error: "Could not save the block. Please try again." }
  }

  revalidatePath("/admin/content", "layout")
  revalidatePath("/", "layout")
  return { ok: true }
}

// =============================================================
// ContentItem — children inside a block
// =============================================================

export async function createContentItemAction(
  blockId: string,
  form: FormData
): Promise<ContentActionResult> {
  await requireAdmin()
  const last = await prisma.contentItem.findFirst({
    where: { blockId },
    orderBy: { sortOrder: "desc" },
  })

  try {
    await prisma.contentItem.create({
      data: {
        blockId,
        iconName: emptyToNull(form.get("iconName")),
        eyebrow: emptyToNull(form.get("eyebrow")),
        title: emptyToNull(form.get("title")),
        body: emptyToNull(form.get("body")),
        imageUrl: emptyToNull(form.get("imageUrl")),
        imageAlt: emptyToNull(form.get("imageAlt")),
        href: emptyToNull(form.get("href")),
        ctaLabel: emptyToNull(form.get("ctaLabel")),
        sortOrder: (last?.sortOrder ?? -1) + 1,
      },
    })
  } catch {
    return { error: "Could not add the item. Please try again." }
  }

  revalidatePath("/admin/content", "layout")
  revalidatePath("/", "layout")
  return { ok: true }
}

export async function updateContentItemAction(
  id: string,
  form: FormData
): Promise<ContentActionResult> {
  await requireAdmin()
  try {
    await prisma.contentItem.update({
      where: { id },
      data: {
        iconName: emptyToNull(form.get("iconName")),
        eyebrow: emptyToNull(form.get("eyebrow")),
        title: emptyToNull(form.get("title")),
        body: emptyToNull(form.get("body")),
        imageUrl: emptyToNull(form.get("imageUrl")),
        imageAlt: emptyToNull(form.get("imageAlt")),
        href: emptyToNull(form.get("href")),
        ctaLabel: emptyToNull(form.get("ctaLabel")),
      },
    })
  } catch {
    return { error: "Could not save the item. Please try again." }
  }
  revalidatePath("/admin/content", "layout")
  revalidatePath("/", "layout")
  return { ok: true }
}

export async function deleteContentItemAction(
  id: string
): Promise<ContentActionResult> {
  await requireAdmin()
  const deleted = await prisma.contentItem
    .delete({ where: { id } })
    .catch(() => null)
  if (!deleted) return { error: "Could not delete the item." }
  revalidatePath("/admin/content", "layout")
  revalidatePath("/", "layout")
  return { ok: true }
}

export async function moveContentItemAction(
  id: string,
  direction: "up" | "down"
): Promise<ContentActionResult> {
  await requireAdmin()
  const item = await prisma.contentItem.findUnique({ where: { id } })
  if (!item) return { error: "Item not found." }

  const neighbour = await prisma.contentItem.findFirst({
    where: {
      blockId: item.blockId,
      sortOrder:
        direction === "up"
          ? { lt: item.sortOrder }
          : { gt: item.sortOrder },
    },
    orderBy: { sortOrder: direction === "up" ? "desc" : "asc" },
  })
  if (!neighbour) return { ok: true }

  await prisma.$transaction([
    prisma.contentItem.update({
      where: { id: item.id },
      data: { sortOrder: neighbour.sortOrder },
    }),
    prisma.contentItem.update({
      where: { id: neighbour.id },
      data: { sortOrder: item.sortOrder },
    }),
  ])

  revalidatePath("/admin/content", "layout")
  revalidatePath("/", "layout")
  return { ok: true }
}
