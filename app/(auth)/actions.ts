"use server"

import { revalidatePath } from "next/cache"
import { redirect } from "next/navigation"
import { prisma } from "@/lib/prisma"
import {
  hashPassword,
  verifyPassword,
  createSession,
  destroySession,
  getGuestToken,
  clearGuestToken,
} from "@/lib/auth"
import { mergeGuestCartIntoUser } from "@/lib/cart"
import { sendWelcomeEmail } from "@/lib/email/notifications"

export interface AuthState {
  error?: string
  ok?: boolean
}

const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export async function registerAction(
  _prev: AuthState,
  form: FormData
): Promise<AuthState> {
  const name = String(form.get("name") ?? "").trim()
  const email = String(form.get("email") ?? "").trim().toLowerCase()
  const password = String(form.get("password") ?? "")
  const phone = String(form.get("phone") ?? "").trim() || null

  if (!emailRe.test(email)) return { error: "Enter a valid email." }
  if (password.length < 8) return { error: "Password must be at least 8 characters." }
  if (!name) return { error: "Tell us your name." }

  const existing = await prisma.user.findUnique({ where: { email } })
  if (existing) return { error: "An account with that email already exists." }

  const user = await prisma.user.create({
    data: {
      email,
      name,
      phone,
      passwordHash: hashPassword(password),
    },
  })

  await createSession(user.id)

  // Merge guest cart if any
  const guestToken = await getGuestToken()
  if (guestToken) {
    await mergeGuestCartIntoUser(user.id, guestToken)
    await clearGuestToken()
  }

  // Best-effort welcome email — never block signup on email failure.
  try {
    await sendWelcomeEmail({ to: user.email, name: user.name })
  } catch (err) {
    console.warn("[email] welcome failed", err)
  }

  revalidatePath("/", "layout")
  redirect("/account")
}

export async function loginAction(
  _prev: AuthState,
  form: FormData
): Promise<AuthState> {
  const email = String(form.get("email") ?? "").trim().toLowerCase()
  const password = String(form.get("password") ?? "")

  if (!email || !password) return { error: "Enter your email and password." }

  const user = await prisma.user.findUnique({ where: { email } })
  if (!user || !verifyPassword(password, user.passwordHash)) {
    return { error: "Email or password is incorrect." }
  }

  await createSession(user.id)

  const guestToken = await getGuestToken()
  if (guestToken) {
    await mergeGuestCartIntoUser(user.id, guestToken)
    await clearGuestToken()
  }

  revalidatePath("/", "layout")
  redirect(user.role === "ADMIN" ? "/admin" : "/account")
}

export async function logoutAction(): Promise<void> {
  await destroySession()
  revalidatePath("/", "layout")
  redirect("/")
}
