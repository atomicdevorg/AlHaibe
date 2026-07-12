"use server"

import { revalidatePath } from "next/cache"
import { requireAdmin } from "@/lib/auth"
import { prisma } from "@/lib/prisma"

function clampRating(n: number): number {
  if (!Number.isFinite(n)) return 5
  return Math.max(1, Math.min(5, Math.round(n)))
}

export interface TestimonialFormState {
  error?: string
  ok?: boolean
}

export async function createTestimonialAction(
  _prev: TestimonialFormState | null,
  form: FormData
): Promise<TestimonialFormState> {
  await requireAdmin()
  const quote = String(form.get("quote") ?? "").trim()
  const authorName = String(form.get("authorName") ?? "").trim()
  const authorContext =
    String(form.get("authorContext") ?? "").trim() || null
  const departmentSlug =
    String(form.get("departmentSlug") ?? "").trim() || null
  const rating = clampRating(Number(form.get("rating") ?? "5"))
  const isPublished = form.get("isPublished") === "on"

  if (!quote) return { error: "Add the quote." }
  if (!authorName) return { error: "Add the author's name." }

  const last = await prisma.testimonial.findFirst({
    orderBy: { sortOrder: "desc" },
  })

  await prisma.testimonial.create({
    data: {
      quote,
      authorName,
      authorContext,
      departmentSlug,
      rating,
      isPublished,
      sortOrder: (last?.sortOrder ?? 0) + 1,
    },
  })

  revalidatePath("/admin/testimonials")
  revalidatePath("/", "layout")
  return { ok: true }
}

export async function updateTestimonialAction(
  id: string,
  form: FormData
): Promise<TestimonialFormState> {
  await requireAdmin()
  const quote = String(form.get("quote") ?? "").trim()
  const authorName = String(form.get("authorName") ?? "").trim()
  const authorContext =
    String(form.get("authorContext") ?? "").trim() || null
  const departmentSlug =
    String(form.get("departmentSlug") ?? "").trim() || null
  const rating = clampRating(Number(form.get("rating") ?? "5"))
  const isPublished = form.get("isPublished") === "on"

  if (!quote) return { error: "Add the quote." }
  if (!authorName) return { error: "Add the author's name." }

  try {
    await prisma.testimonial.update({
      where: { id },
      data: { quote, authorName, authorContext, departmentSlug, rating, isPublished },
    })
  } catch {
    return { error: "Could not save the testimonial. Please try again." }
  }

  revalidatePath("/admin/testimonials")
  revalidatePath("/", "layout")
  return { ok: true }
}

export async function togglePublishedAction(
  id: string
): Promise<TestimonialFormState> {
  await requireAdmin()
  const t = await prisma.testimonial.findUnique({ where: { id } })
  if (!t) return { error: "Testimonial not found." }
  await prisma.testimonial.update({
    where: { id },
    data: { isPublished: !t.isPublished },
  })
  revalidatePath("/admin/testimonials")
  revalidatePath("/", "layout")
  return { ok: true }
}

export async function deleteTestimonialAction(
  id: string
): Promise<TestimonialFormState> {
  await requireAdmin()
  const deleted = await prisma.testimonial
    .delete({ where: { id } })
    .catch(() => null)
  if (!deleted) return { error: "Could not delete the testimonial." }
  revalidatePath("/admin/testimonials")
  revalidatePath("/", "layout")
  return { ok: true }
}
