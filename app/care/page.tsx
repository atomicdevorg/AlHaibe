import type { Metadata } from "next"
import Link from "next/link"
import { Header } from "@/components/header"
import { Footer } from "@/components/footer"
import { PageHero } from "@/components/page-hero"
import { getContentBlocks } from "@/lib/content"
import { resolveIcon } from "@/lib/icons"

export const metadata: Metadata = {
  title: "Care Guide — Galerie Antoine El Haibe",
  description:
    "How to care for solid wood furniture, live edge tables, antiques and stored firewood — practical guidance from the workshop.",
}

export const dynamic = "force-dynamic"

export default async function CarePage() {
  const blocks = await getContentBlocks([
    "care.hero",
    "care.guides",
    "care.supportCta",
  ])

  const hero = blocks["care.hero"]
  const guides = blocks["care.guides"]
  const support = blocks["care.supportCta"]

  return (
    <main className="min-h-screen bg-background">
      <Header />
      <PageHero
        eyebrow={hero?.eyebrow ?? "Care Guide"}
        title={hero?.headline ?? "Look after it and it'll outlast you."}
        subtitle={hero?.body ?? ""}
      />

      {guides && guides.isPublished && guides.items.length > 0 && (
        <section className="py-20">
          <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 space-y-12">
            {guides.headline && (
              <div className="text-center">
                {guides.eyebrow && (
                  <p className="text-[11px] font-medium tracking-[0.25em] text-primary uppercase mb-3">
                    {guides.eyebrow}
                  </p>
                )}
                <h2 className="font-serif text-3xl sm:text-4xl font-medium text-foreground">
                  {guides.headline}
                </h2>
              </div>
            )}

            {guides.items.map((g, i) => {
              const Icon = resolveIcon(g.iconName)
              const points = (g.body ?? "").split(/\n+/).filter(Boolean)
              return (
                <article key={g.id} className="border-t border-foreground/15 pt-8">
                  <p className="text-[10px] tracking-[0.2em] uppercase text-muted-foreground mb-2">
                    {String(i + 1).padStart(2, "0")} of {guides.items.length}
                  </p>
                  <div className="flex items-center gap-3">
                    {Icon && (
                      <span className="inline-flex items-center justify-center w-10 h-10 bg-secondary text-foreground">
                        <Icon className="h-5 w-5" />
                      </span>
                    )}
                    {g.title && (
                      <h2 className="font-serif text-2xl sm:text-3xl font-medium text-foreground">
                        {g.title}
                      </h2>
                    )}
                  </div>
                  {points.length > 0 && (
                    <ul className="mt-5 space-y-3">
                      {points.map((p, idx) => (
                        <li
                          key={idx}
                          className="flex gap-3 text-muted-foreground leading-relaxed"
                        >
                          <span className="text-primary mt-1 shrink-0">·</span>
                          <span>{p}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </article>
              )
            })}
          </div>
        </section>
      )}

      {support && support.isPublished && (
        <section className="py-20 bg-secondary/30">
          <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8 text-center">
            {support.headline && (
              <h2 className="font-serif text-3xl font-medium text-foreground">
                {support.headline}
              </h2>
            )}
            {support.body && (
              <p className="mt-4 text-muted-foreground leading-relaxed">
                {support.body}
              </p>
            )}
            {support.ctaLabel && support.ctaHref && (
              <Link
                href={support.ctaHref}
                className="inline-flex items-center justify-center h-12 px-8 mt-8 bg-foreground text-background text-sm font-medium hover:bg-foreground/90 transition-colors"
              >
                {support.ctaLabel}
              </Link>
            )}
          </div>
        </section>
      )}

      <Footer />
    </main>
  )
}
