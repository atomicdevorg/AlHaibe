"use server"

import { revalidatePath } from "next/cache"
import { requireAdmin } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { invalidateSiteSettings } from "@/lib/content"

/**
 * Updates one or more SiteSetting rows in a single submit. The form posts
 * field names of the form `value:<key>` so we can iterate without knowing the
 * keys ahead of time.
 */
export async function updateSiteSettingsAction(
  form: FormData
): Promise<{ ok?: boolean; error?: string }> {
  await requireAdmin()

  const updates: { key: string; value: string }[] = []
  for (const [name, raw] of form.entries()) {
    if (!name.startsWith("value:")) continue
    const key = name.slice("value:".length)
    updates.push({ key, value: String(raw ?? "") })
  }

  if (updates.length === 0) return { ok: true }

  try {
    await prisma.$transaction(
      updates.map((u) =>
        prisma.siteSetting.update({
          where: { key: u.key },
          data: { value: u.value },
        })
      )
    )
  } catch {
    return { error: "Could not save the settings. Please try again." }
  }

  invalidateSiteSettings()
  revalidatePath("/admin/site")
  revalidatePath("/", "layout")
  return { ok: true }
}

/**
 * Creates a new SiteSetting row. Useful when admins want to add ad-hoc keys
 * (e.g. promotional banner text) without code changes.
 */
export async function createSiteSettingAction(
  _prev: { error?: string; ok?: boolean } | null,
  form: FormData
): Promise<{ error?: string; ok?: boolean }> {
  await requireAdmin()
  const key = String(form.get("key") ?? "").trim()
  const label = String(form.get("label") ?? "").trim() || null
  const group = String(form.get("group") ?? "").trim() || null
  const value = String(form.get("value") ?? "")

  if (!key) return { error: "A key is required." }
  if (!/^[a-zA-Z0-9._-]+$/.test(key))
    return { error: "Keys may contain letters, numbers, dots, dashes, and underscores." }

  const exists = await prisma.siteSetting.findUnique({ where: { key } })
  if (exists) return { error: "A setting with this key already exists." }

  await prisma.siteSetting.create({
    data: { key, value, label, group, sortOrder: 999 },
  })

  invalidateSiteSettings()
  revalidatePath("/admin/site")
  revalidatePath("/", "layout")
  return { ok: true }
}

export async function deleteSiteSettingAction(
  key: string
): Promise<{ ok?: boolean; error?: string }> {
  await requireAdmin()
  const deleted = await prisma.siteSetting
    .delete({ where: { key } })
    .catch(() => null)
  if (!deleted) return { error: "Could not delete the setting." }
  invalidateSiteSettings()
  revalidatePath("/admin/site")
  revalidatePath("/", "layout")
  return { ok: true }
}
