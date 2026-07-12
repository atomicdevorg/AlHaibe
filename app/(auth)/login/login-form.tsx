"use client"

import { useActionState } from "react"
import { loginAction, type AuthState } from "../actions"

const initial: AuthState = {}

export function LoginForm() {
  const [state, formAction, pending] = useActionState(loginAction, initial)

  return (
    <form action={formAction} className="space-y-5">
      <div>
        <label htmlFor="email" className="block text-[11px] uppercase tracking-[0.2em] text-muted-foreground mb-2">
          Email
        </label>
        <input
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          required
          className="w-full border border-border bg-background px-4 py-3 text-sm focus:border-foreground focus:outline-none transition-colors"
          placeholder="you@example.com"
        />
      </div>

      <div>
        <label htmlFor="password" className="block text-[11px] uppercase tracking-[0.2em] text-muted-foreground mb-2">
          Password
        </label>
        <input
          id="password"
          name="password"
          type="password"
          autoComplete="current-password"
          required
          minLength={8}
          className="w-full border border-border bg-background px-4 py-3 text-sm focus:border-foreground focus:outline-none transition-colors"
          placeholder="••••••••"
        />
      </div>

      {state.error && (
        <p className="text-sm text-destructive border border-destructive/30 bg-destructive/5 px-3 py-2">
          {state.error}
        </p>
      )}

      <button
        type="submit"
        disabled={pending}
        className="w-full bg-foreground text-background py-3 text-sm tracking-[0.15em] uppercase hover:bg-foreground/90 transition-colors disabled:opacity-60"
      >
        {pending ? "Signing in…" : "Sign in"}
      </button>
    </form>
  )
}
