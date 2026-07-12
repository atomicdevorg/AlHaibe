"use client"

import { useEffect } from "react"
import Link from "next/link"
import { RotateCcw } from "lucide-react"

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  useEffect(() => {
    console.error(error)
  }, [error])

  return (
    <main className="min-h-screen bg-background flex flex-col">
      <section className="flex-1 flex items-center justify-center py-20">
        <div className="mx-auto max-w-2xl px-4 sm:px-6 lg:px-8 text-center">
          <p className="font-serif text-7xl sm:text-8xl text-primary/30 leading-none">
            Oops
          </p>
          <h1 className="font-serif text-3xl sm:text-4xl font-medium text-foreground mt-6">
            Something slipped off the bench.
          </h1>
          <p className="mt-4 text-muted-foreground leading-relaxed">
            An unexpected error stopped this page from loading. It&apos;s on our
            side, not yours — try again, or head back to the gallery.
          </p>
          {error.digest && (
            <p className="mt-2 text-xs text-muted-foreground/60">
              Error reference: {error.digest}
            </p>
          )}

          <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-3">
            <button
              onClick={reset}
              className="inline-flex items-center justify-center gap-2 h-12 px-8 bg-foreground text-background text-sm font-medium hover:bg-foreground/90 transition-colors"
            >
              <RotateCcw className="h-4 w-4" />
              Try Again
            </button>
            <Link
              href="/"
              className="inline-flex items-center justify-center h-12 px-8 border border-border text-sm font-medium text-foreground hover:bg-secondary/40 transition-colors"
            >
              Back to the Gallery
            </Link>
          </div>
        </div>
      </section>
    </main>
  )
}
