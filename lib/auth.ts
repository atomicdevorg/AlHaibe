import "server-only"
import { cookies } from "next/headers"
import { randomBytes, scryptSync, timingSafeEqual } from "node:crypto"
import { prisma } from "@/lib/prisma"
import type { Role, User } from "@/lib/generated/prisma/client"

// =============================================================
// Password hashing — scrypt, no external deps
// =============================================================

const SCRYPT_KEYLEN = 64

export function hashPassword(plain: string): string {
  const salt = randomBytes(16).toString("hex")
  const hash = scryptSync(plain, salt, SCRYPT_KEYLEN).toString("hex")
  return `${salt}:${hash}`
}

export function verifyPassword(plain: string, stored: string): boolean {
  const [salt, hash] = stored.split(":")
  if (!salt || !hash) return false
  const target = Buffer.from(hash, "hex")
  const candidate = scryptSync(plain, salt, SCRYPT_KEYLEN)
  if (target.length !== candidate.length) return false
  return timingSafeEqual(target, candidate)
}

// =============================================================
// Cookies
// =============================================================

export const SESSION_COOKIE = "elh_session"
export const GUEST_COOKIE = "elh_guest"

const SESSION_TTL_MS = 1000 * 60 * 60 * 24 * 30 // 30 days
const GUEST_TTL_MS = 1000 * 60 * 60 * 24 * 60 // 60 days

const cookieBase = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax" as const,
  path: "/",
}

// =============================================================
// Sessions (logged-in users)
// =============================================================

export async function createSession(userId: string): Promise<string> {
  const token = randomBytes(32).toString("hex")
  const expiresAt = new Date(Date.now() + SESSION_TTL_MS)
  await prisma.session.create({ data: { token, userId, expiresAt } })

  const jar = await cookies()
  jar.set(SESSION_COOKIE, token, { ...cookieBase, expires: expiresAt })
  return token
}

export async function destroySession(): Promise<void> {
  const jar = await cookies()
  const token = jar.get(SESSION_COOKIE)?.value
  if (token) {
    await prisma.session.deleteMany({ where: { token } }).catch(() => null)
  }
  jar.delete(SESSION_COOKIE)
}

export async function getCurrentUser(): Promise<User | null> {
  const jar = await cookies()
  const token = jar.get(SESSION_COOKIE)?.value
  if (!token) return null

  const session = await prisma.session.findUnique({
    where: { token },
    include: { user: true },
  })

  if (!session) return null
  if (session.expiresAt < new Date()) {
    await prisma.session.delete({ where: { id: session.id } }).catch(() => null)
    return null
  }
  return session.user
}

export async function requireUser(): Promise<User> {
  const user = await getCurrentUser()
  if (!user) throw new Error("UNAUTHORIZED")
  return user
}

export async function requireRole(role: Role): Promise<User> {
  const user = await requireUser()
  if (user.role !== role && user.role !== "ADMIN") throw new Error("FORBIDDEN")
  return user
}

export async function requireAdmin(): Promise<User> {
  const user = await requireUser()
  if (user.role !== "ADMIN") throw new Error("FORBIDDEN")
  return user
}

// =============================================================
// Guest session token (for guest carts)
// =============================================================

export async function getOrCreateGuestToken(): Promise<string> {
  const jar = await cookies()
  const existing = jar.get(GUEST_COOKIE)?.value
  if (existing) return existing

  const token = randomBytes(24).toString("hex")
  jar.set(GUEST_COOKIE, token, {
    ...cookieBase,
    expires: new Date(Date.now() + GUEST_TTL_MS),
  })
  return token
}

export async function getGuestToken(): Promise<string | null> {
  const jar = await cookies()
  return jar.get(GUEST_COOKIE)?.value ?? null
}

export async function clearGuestToken(): Promise<void> {
  const jar = await cookies()
  jar.delete(GUEST_COOKIE)
}
