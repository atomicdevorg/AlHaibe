import type { Metadata } from "next"
import Link from "next/link"
import { Header } from "@/components/header"
import { Footer } from "@/components/footer"
import { PageHero } from "@/components/page-hero"
import { Clock } from "lucide-react"
import { getContentBlocks } from "@/lib/content"
import { resolveIcon } from "@/lib/icons"

export const metadata: Metadata = {
  title: "Delivery & Pickup — Galerie Antoine El Haibe",
  description:
    "Pickup from the gallery in Beit Ikiko or delivery across Lebanon. Custom-build timelines, firewood logistics and antique freight handled in-house.",
}

export const dynamic = "force-dynamic"

export default async function DeliveryPage() {
  const blocks = await getContentBlocks([
    "delivery.hero",
    "delivery.options",
    "delivery.timelines",
    "delivery.notes",
    "delivery.quoteCta",
  ])

  const hero = blocks["delivery.hero"]
  const options = blocks["delivery.options"]
  const timelines = blocks["delivery.timelines"]
  const notes = blocks["delivery.notes"]
  const quote = blocks["delivery.quoteCta"]

  return (
    <main className="min-h-screen bg-background">
      <Header />
      <PageHero
        eyebrow={hero?.eyebrow ?? "Delivery & Pickup"}
        title={hero?.headline ?? "From the gallery to the room."}
        subtitle={hero?.body ?? ""}
      />

      {/* Options */}
      {options && options.isPublished && options.items.length > 0 && (
        <section className="py-20 border-b border-border/30">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="mb-10">
              {options.eyebrow && (
                <p className="text-[11px] font-medium tracking-[0.25em] text-primary uppercase mb-3">
                  {options.eyebrow}
                </p>
              )}
              {options.headline && (
                <h2 className="font-serif text-3xl sm:text-4xl font-medium text-foreground">
                  {options.headline}
                </h2>
              )}
            </div>

            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {options.items.map((o) => {
                const Icon = resolveIcon(o.iconName)
                return (
                  <div key={o.id} className="border border-border/40 p-6 bg-background">
                    {Icon && (
                      <span className="inline-flex items-center justify-center w-10 h-10 bg-secondary text-foreground mb-4">
                        <Icon className="h-5 w-5" />
                      </span>
                    )}
                    {o.title && (
                      <h3 className="font-serif text-lg font-medium text-foreground">
                        {o.title}
                      </h3>
                    )}
                    {o.body && (
                      <p className="text-sm text-muted-foreground mt-2 leading-relaxed">
                        {o.body}
                      </p>
                    )}
                  </div>
                )
              })}
            </div>
          </div>
        </section>
      )}

      {/* Timelines */}
      {timelines && timelines.isPublished && timelines.items.length > 0 && (
        <section className="py-20 bg-secondary/30 border-b border-border/30">
          <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
            <div className="mb-8">
              <p className="text-[11px] font-medium tracking-[0.25em] text-primary uppercase mb-3 inline-flex items-center gap-2">
                <Clock className="h-3 w-3" />
                {timelines.eyebrow ?? "Timelines"}
              </p>
              {timelines.headline && (
                <h2 className="font-serif text-3xl sm:text-4xl font-medium text-foreground">
                  {timelines.headline}
                </h2>
              )}
              {timelines.body && (
                <p className="mt-3 text-muted-foreground leading-relaxed">
                  {timelines.body}
                </p>
              )}
            </div>

            <div className="bg-background border border-border/40 divide-y divide-border/40">
              {timelines.items.map((t) => (
                <div
                  key={t.id}
                  className="flex items-baseline justify-between gap-4 px-5 py-4"
                >
                  <span className="text-foreground">{t.title}</span>
                  <span className="font-serif text-primary text-right shrink-0">
                    {t.body}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Notes */}
      {notes && notes.isPublished && notes.items.length > 0 && (
        <section className="py-20">
          <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 grid sm:grid-cols-2 gap-8">
            {notes.items.map((n) => {
              const Icon = resolveIcon(n.iconName)
              return (
                <div key={n.id}>
                  {Icon && <Icon className="h-6 w-6 text-primary mb-3" aria-hidden />}
                  {n.title && (
                    <h3 className="font-serif text-xl font-medium text-foreground">
                      {n.title}
                    </h3>
                  )}
                  {n.body && (
                    <p className="mt-3 text-muted-foreground leading-relaxed">
                      {n.body}
                    </p>
                  )}
                </div>
              )
            })}
          </div>
        </section>
      )}

      {quote && quote.isPublished && (
        <section className="py-20 bg-secondary/30">
          <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8 text-center">
            {quote.headline && (
              <h2 className="font-serif text-3xl font-medium text-foreground">
                {quote.headline}
              </h2>
            )}
            {quote.body && (
              <p className="mt-4 text-muted-foreground leading-relaxed">{quote.body}</p>
            )}
            {quote.ctaLabel && quote.ctaHref && (
              <Link
                href={quote.ctaHref}
                className="inline-flex items-center justify-center h-12 px-8 mt-8 bg-foreground text-background text-sm font-medium hover:bg-foreground/90 transition-colors"
              >
                {quote.ctaLabel}
              </Link>
            )}
          </div>
        </section>
      )}

      <Footer />
    </main>
  )
}
