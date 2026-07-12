import type { Metadata } from "next"
import Link from "next/link"
import { Header } from "@/components/header"
import { Footer } from "@/components/footer"
import { PageHero } from "@/components/page-hero"
import { site } from "@/lib/site"
import { getContentBlocks } from "@/lib/content"
import { resolveIcon } from "@/lib/icons"

export const metadata: Metadata = {
  title: "Heritage — Galerie Antoine El Haibe",
  description: `The story of Galerie Antoine El Haibe — founded in ${site.founded} by ${site.founder}, run today by his sons ${site.owners[0]} and ${site.owners[1]}.`,
}

export const dynamic = "force-dynamic"

export default async function AboutPage() {
  const blocks = await getContentBlocks([
    "about.hero",
    "about.founderStory",
    "about.timeline",
    "about.values",
    "about.closingCta",
  ])

  const hero = blocks["about.hero"]
  const founder = blocks["about.founderStory"]
  const timeline = blocks["about.timeline"]
  const values = blocks["about.values"]
  const closing = blocks["about.closingCta"]

  return (
    <main className="min-h-screen bg-background">
      <Header />
      <PageHero
        eyebrow={hero?.eyebrow ?? `Since ${site.founded}`}
        title={hero?.headline ?? "A workshop, a family, a gallery."}
        subtitle={hero?.body ?? ""}
      />

      {/* Founder portrait + opening story */}
      {founder && founder.isPublished && (
        <section className="py-20 border-b border-border/30">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="grid lg:grid-cols-5 gap-10 lg:gap-16 items-center">
              <div className="lg:col-span-2 relative">
                <div className="aspect-[3/4] overflow-hidden bg-muted">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={
                      founder.imageUrl ??
                      "https://images.unsplash.com/photo-1611784728558-6a7645e72a40?q=80&w=2070&auto=format&fit=crop"
                    }
                    alt={founder.imageAlt ?? "Workshop bench with hand tools"}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="absolute -bottom-4 -right-4 w-32 h-32 bg-secondary -z-10" />
              </div>
              <div className="lg:col-span-3">
                {founder.eyebrow && (
                  <p className="text-[11px] font-medium tracking-[0.25em] text-primary uppercase mb-4">
                    {founder.eyebrow}
                  </p>
                )}
                {founder.headline && (
                  <h2 className="font-serif text-3xl sm:text-4xl font-medium text-foreground leading-tight">
                    {founder.headline}
                  </h2>
                )}
                {founder.body && (
                  <div className="mt-6 text-lg text-muted-foreground leading-relaxed space-y-4">
                    {founder.body.split(/\n\s*\n/).map((para, i) => (
                      <p key={i}>{para}</p>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Timeline */}
      {timeline && timeline.isPublished && (
        <section className="py-20 bg-secondary/30 border-b border-border/30">
          <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-16">
              {timeline.eyebrow && (
                <p className="text-[11px] font-medium tracking-[0.25em] text-primary uppercase mb-4">
                  {timeline.eyebrow}
                </p>
              )}
              {timeline.headline && (
                <h2 className="font-serif text-3xl sm:text-4xl font-medium text-foreground">
                  {timeline.headline}
                </h2>
              )}
            </div>

            <div className="space-y-12">
              {timeline.items.map((entry, i) => (
                <div
                  key={entry.id}
                  className="grid sm:grid-cols-[180px_1fr] gap-6 sm:gap-10 border-t border-foreground/15 pt-8"
                >
                  <div>
                    <p className="font-serif text-4xl text-primary/80 leading-none">
                      {entry.eyebrow}
                    </p>
                    <p className="text-[10px] tracking-[0.2em] uppercase text-muted-foreground mt-3">
                      {String(i + 1).padStart(2, "0")} of {timeline.items.length}
                    </p>
                  </div>
                  <div>
                    {entry.title && (
                      <h3 className="font-serif text-xl sm:text-2xl font-medium text-foreground">
                        {entry.title}
                      </h3>
                    )}
                    {entry.body && (
                      <p className="mt-3 text-muted-foreground leading-relaxed">
                        {entry.body}
                      </p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Values */}
      {values && values.isPublished && values.items.length > 0 && (
        <section className="py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-12">
              {values.eyebrow && (
                <p className="text-[11px] font-medium tracking-[0.25em] text-primary uppercase mb-4">
                  {values.eyebrow}
                </p>
              )}
              {values.headline && (
                <h2 className="font-serif text-3xl sm:text-4xl font-medium text-foreground">
                  {values.headline}
                </h2>
              )}
            </div>

            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {values.items.map((v) => {
                const Icon = resolveIcon(v.iconName)
                return (
                  <div
                    key={v.id}
                    className="border border-border/40 p-6 bg-background"
                  >
                    {Icon && (
                      <span className="inline-flex items-center justify-center w-10 h-10 bg-secondary text-foreground mb-4">
                        <Icon className="h-5 w-5" />
                      </span>
                    )}
                    {v.title && (
                      <h3 className="font-serif text-lg font-medium text-foreground">
                        {v.title}
                      </h3>
                    )}
                    {v.body && (
                      <p className="text-sm text-muted-foreground mt-2 leading-relaxed">
                        {v.body}
                      </p>
                    )}
                  </div>
                )
              })}
            </div>
          </div>
        </section>
      )}

      {/* Closing CTA */}
      {closing && closing.isPublished && (
        <section className="py-20 bg-secondary/30">
          <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8 text-center">
            {closing.headline && (
              <h2 className="font-serif text-3xl sm:text-4xl font-medium text-foreground">
                {closing.headline}
              </h2>
            )}
            {closing.body && (
              <p className="mt-4 text-muted-foreground leading-relaxed">
                {closing.body}
              </p>
            )}
            {closing.ctaLabel && closing.ctaHref && (
              <Link
                href={closing.ctaHref}
                className="inline-flex items-center justify-center gap-2 h-12 px-8 mt-8 bg-foreground text-background text-sm font-medium hover:bg-foreground/90 transition-colors"
              >
                {closing.ctaLabel}
              </Link>
            )}
          </div>
        </section>
      )}

      <Footer />
    </main>
  )
}
