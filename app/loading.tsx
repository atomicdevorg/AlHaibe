export default function Loading() {
  return (
    <main className="min-h-screen bg-background flex items-center justify-center">
      <div className="text-center">
        <p className="font-serif text-2xl text-foreground/80">El Haibe</p>
        <p className="mt-2 text-[11px] tracking-[0.25em] uppercase text-muted-foreground animate-pulse">
          Loading the gallery…
        </p>
      </div>
    </main>
  )
}
