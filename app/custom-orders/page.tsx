import type { Metadata } from "next"
import Link from "next/link"
import { Header } from "@/components/header"
import { Footer } from "@/components/footer"
import { PageHero } from "@/components/page-hero"
import { getContentBlocks } from "@/lib/content"
import { resolveIcon } from "@/lib/icons"

export const metadata: Metadata = {
  title: "Custom Orders — Galerie Antoine El Haibe",
  description:
    "Made to your measurements. Bring the dimensions of your room and we'll build to fit — workshop furniture, live edge tables, upholstery and more.",
}

export const dynamic = "force-dynamic"

export default async function CustomOrdersPage() {
  const blocks = await getContentBlocks([
    "customOrders.hero",
    "customOrders.process",
    "customOrders.examples",
    "customOrders.closingCta",
  ])

  const hero = blocks["customOrders.hero"]
  const process = blocks["customOrders.process"]
  const examples = blocks["customOrders.examples"]
  const closing = blocks["customOrders.closingCta"]

  return (
    <main className="min-h-screen bg-background">
      <Header />
      <PageHero
        eyebrow={hero?.eyebrow ?? "Made to Measure"}
        title={hero?.headline ?? "Build it for your room."}
        subtitle={hero?.body ?? ""}
      />

      {/* Process */}
      {process && process.isPublished && process.items.length > 0 && (
        <section className="py-20 border-b border-border/30">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-12">
              {process.eyebrow && (
                <p className="text-[11px] font-medium tracking-[0.25em] text-primary uppercase mb-3">
                  {process.eyebrow}
                </p>
              )}
              {process.headline && (
                <h2 className="font-serif text-3xl sm:text-4xl font-medium text-foreground">
                  {process.headline}
                </h2>
              )}
            </div>

            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {process.items.map((s) => {
                const Icon = resolveIcon(s.iconName)
                return (
                  <div key={s.id} className="border-t border-foreground/20 pt-6">
                    {Icon && (
                      <span className="inline-flex items-center justify-center w-10 h-10 bg-secondary text-foreground mb-4">
                        <Icon className="h-5 w-5" />
                      </span>
                    )}
                    {s.title && (
                      <h3 className="font-serif text-lg font-medium text-foreground">
                        {s.eyebrow ? `${s.eyebrow} · ${s.title}` : s.title}
                      </h3>
                    )}
                    {s.body && (
                      <p className="text-sm text-muted-foreground mt-2 leading-relaxed">
                        {s.body}
                      </p>
                    )}
                  </div>
                )
              })}
            </div>
          </div>
        </section>
      )}

      {/* What we'll build */}
      {examples && examples.isPublished && examples.items.length > 0 && (
        <section className="py-20 bg-secondary/30 border-b border-border/30">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="mb-10">
              {examples.eyebrow && (
                <p className="text-[11px] font-medium tracking-[0.25em] text-primary uppercase mb-3">
                  {examples.eyebrow}
                </p>
              )}
              {examples.headline && (
                <h2 className="font-serif text-3xl sm:text-4xl font-medium text-foreground">
                  {examples.headline}
                </h2>
              )}
            </div>

            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {examples.items.map((e) => (
                <div key={e.id}>
                  {e.imageUrl && (
                    <div className="aspect-[4/5] overflow-hidden bg-muted mb-3">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={e.imageUrl}
                        alt={e.imageAlt ?? e.title ?? ""}
                        className="w-full h-full object-cover"
                      />
                    </div>
                  )}
                  {e.title && <h3 className="font-medium text-foreground">{e.title}</h3>}
                  {e.body && (
                    <p className="text-sm text-muted-foreground mt-1 leading-relaxed">
                      {e.body}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* CTA */}
      {closing && closing.isPublished && (
        <section className="py-20">
          <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8 text-center">
            {closing.headline && (
              <h2 className="font-serif text-3xl sm:text-4xl font-medium text-foreground">
                {closing.headline}
              </h2>
            )}
            {closing.body && (
              <p className="mt-4 text-muted-foreground leading-relaxed">{closing.body}</p>
            )}
            <div className="mt-8 flex flex-col sm:flex-row gap-3 justify-center">
              {closing.ctaLabel && closing.ctaHref && (
                <Link
                  href={closing.ctaHref}
                  className="inline-flex items-center justify-center gap-2 h-12 px-8 bg-foreground text-background text-sm font-medium hover:bg-foreground/90 transition-colors"
                >
                  {closing.ctaLabel}
                </Link>
              )}
              {closing.ctaLabel2 && closing.ctaHref2 && (
                <Link
                  href={closing.ctaHref2}
                  className="inline-flex items-center justify-center gap-2 h-12 px-8 border border-foreground/20 text-foreground text-sm font-medium hover:bg-foreground hover:text-background transition-all"
                >
                  {closing.ctaLabel2}
                </Link>
              )}
            </div>
          </div>
        </section>
      )}

      <Footer />
    </main>
  )
}
