import Link from "next/link"
import { redirect } from "next/navigation"
import { getCurrentUser } from "@/lib/auth"
import { RegisterForm } from "./register-form"

export const metadata = {
  title: "Create account — Galerie Antoine El Haibe",
}

export default async function RegisterPage() {
  const user = await getCurrentUser()
  if (user) redirect(user.role === "ADMIN" ? "/admin" : "/account")

  return (
    <div>
      <div className="text-center mb-8">
        <h1 className="font-serif text-3xl font-medium text-foreground">Create your account</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Save your delivery details, track orders, and revisit favourite pieces.
        </p>
      </div>

      <RegisterForm />

      <p className="mt-8 text-center text-sm text-muted-foreground">
        Already have an account?{" "}
        <Link href="/login" className="text-foreground underline underline-offset-4 hover:text-primary">
          Sign in
        </Link>
      </p>
    </div>
  )
}
