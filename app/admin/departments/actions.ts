"use server"

import { revalidatePath } from "next/cache"
import { requireAdmin } from "@/lib/auth"
import { prisma } from "@/lib/prisma"

function slugify(s: string): string {
  return s
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
}

export interface DepartmentFormState {
  error?: string
  ok?: boolean
}

export async function createDepartmentAction(
  _prev: DepartmentFormState,
  form: FormData
): Promise<DepartmentFormState> {
  await requireAdmin()
  const name = String(form.get("name") ?? "").trim()
  const shortName =
    String(form.get("shortName") ?? "").trim() || name
  const slug = String(form.get("slug") ?? "").trim() || slugify(name)
  const tagline = String(form.get("tagline") ?? "").trim()
  const description = String(form.get("description") ?? "").trim()
  const blurb = String(form.get("blurb") ?? "").trim() || null

  if (!name) return { error: "Name is required." }
  if (!tagline) return { error: "Add a short tagline." }
  if (!description) return { error: "Add a description." }

  const exists = await prisma.department.findUnique({ where: { slug } })
  if (exists) return { error: "A department with this slug already exists." }

  const last = await prisma.department.findFirst({
    orderBy: { sortOrder: "desc" },
  })

  await prisma.department.create({
    data: {
      name,
      shortName,
      slug,
      tagline,
      description,
      blurb,
      sortOrder: (last?.sortOrder ?? 0) + 1,
    },
  })

  revalidatePath("/admin/departments")
  revalidatePath("/admin")
  revalidatePath("/", "layout")
  return { ok: true }
}

export async function updateDepartmentAction(
  id: string,
  form: FormData
): Promise<DepartmentFormState> {
  await requireAdmin()
  const name = String(form.get("name") ?? "").trim()
  const shortName = String(form.get("shortName") ?? "").trim() || name
  const tagline = String(form.get("tagline") ?? "").trim()
  const description = String(form.get("description") ?? "").trim()
  const blurb = String(form.get("blurb") ?? "").trim() || null
  if (!name) return { error: "Name is required." }
  if (!tagline) return { error: "Add a short tagline." }
  if (!description) return { error: "Add a description." }

  try {
    await prisma.department.update({
      where: { id },
      data: { name, shortName, tagline, description, blurb },
    })
  } catch {
    return { error: "Could not save the department. Please try again." }
  }

  revalidatePath("/admin/departments")
  revalidatePath("/", "layout")
  return { ok: true }
}

export async function deleteDepartmentAction(
  id: string
): Promise<DepartmentFormState> {
  await requireAdmin()
  const count = await prisma.product.count({ where: { departmentId: id } })
  if (count > 0)
    return { error: "Move or delete this department's products first." }
  const deleted = await prisma.department
    .delete({ where: { id } })
    .catch(() => null)
  if (!deleted) return { error: "Could not delete the department." }
  revalidatePath("/admin/departments")
  revalidatePath("/", "layout")
  return { ok: true }
}
