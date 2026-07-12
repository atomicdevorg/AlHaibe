import Link from "next/link"
import { redirect } from "next/navigation"
import { getCurrentUser } from "@/lib/auth"
import { LoginForm } from "./login-form"

export const metadata = {
  title: "Sign in — Galerie Antoine El Haibe",
}

export default async function LoginPage() {
  const user = await getCurrentUser()
  if (user) redirect(user.role === "ADMIN" ? "/admin" : "/account")

  return (
    <div>
      <div className="text-center mb-8">
        <h1 className="font-serif text-3xl font-medium text-foreground">Welcome back</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Sign in to view your orders and continue your purchase.
        </p>
      </div>

      <LoginForm />

      <p className="mt-8 text-center text-sm text-muted-foreground">
        New to the gallery?{" "}
        <Link href="/register" className="text-foreground underline underline-offset-4 hover:text-primary">
          Create an account
        </Link>
      </p>
    </div>
  )
}
