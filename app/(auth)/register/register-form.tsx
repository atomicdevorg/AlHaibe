"use client"

import { useActionState } from "react"
import { registerAction, type AuthState } from "../actions"

const initial: AuthState = {}

export function RegisterForm() {
  const [state, formAction, pending] = useActionState(registerAction, initial)

  return (
    <form action={formAction} className="space-y-5">
      <div>
        <label htmlFor="name" className="block text-[11px] uppercase tracking-[0.2em] text-muted-foreground mb-2">
          Full name
        </label>
        <input
          id="name"
          name="name"
          type="text"
          autoComplete="name"
          required
          className="w-full border border-border bg-background px-4 py-3 text-sm focus:border-foreground focus:outline-none transition-colors"
          placeholder="Chadi El Haibe"
        />
      </div>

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
        <label htmlFor="phone" className="block text-[11px] uppercase tracking-[0.2em] text-muted-foreground mb-2">
          Phone <span className="text-muted-foreground/60 normal-case tracking-normal">(optional)</span>
        </label>
        <input
          id="phone"
          name="phone"
          type="tel"
          autoComplete="tel"
          className="w-full border border-border bg-background px-4 py-3 text-sm focus:border-foreground focus:outline-none transition-colors"
          placeholder="+961 ..."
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
          autoComplete="new-password"
          required
          minLength={8}
          className="w-full border border-border bg-background px-4 py-3 text-sm focus:border-foreground focus:outline-none transition-colors"
          placeholder="At least 8 characters"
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
        {pending ? "Creating account…" : "Create account"}
      </button>

      <p className="text-xs text-muted-foreground/80 text-center leading-relaxed">
        By creating an account you agree to our{" "}
        <a href="/terms" className="underline underline-offset-2">Terms</a> and{" "}
        <a href="/privacy" className="underline underline-offset-2">Privacy</a>.
      </p>
    </form>
  )
}
