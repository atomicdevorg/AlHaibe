import type { Metadata } from "next"
import { Header } from "@/components/header"
import { Footer } from "@/components/footer"
import { PageHero } from "@/components/page-hero"
import { getContentBlock } from "@/lib/content"

export const metadata: Metadata = {
  title: "Terms — Galerie Antoine El Haibe",
  description:
    "Terms of service and order conditions for Galerie Antoine El Haibe.",
}

export const dynamic = "force-dynamic"

export default async function TermsPage() {
  const terms = await getContentBlock("terms.service")

  return (
    <main className="min-h-screen bg-background">
      <Header />
      <PageHero
        eyebrow={terms?.eyebrow ?? "Terms"}
        title={terms?.headline ?? "The terms behind every order."}
        subtitle={
          terms?.body ??
          "Plain conditions for custom builds, in-stock items, antiques, firewood and delivery."
        }
      />

      <section className="py-20">
        <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8 space-y-10">
          {terms && terms.isPublished &&
            terms.items.map((s) => (
              <article key={s.id} className="border-t border-foreground/15 pt-6">
                {s.eyebrow && (
                  <p className="text-[10px] tracking-[0.2em] uppercase text-muted-foreground mb-2">
                    Section {s.eyebrow}
                  </p>
                )}
                {s.title && (
                  <h2 className="font-serif text-xl sm:text-2xl font-medium text-foreground">
                    {s.title}
                  </h2>
                )}
                {s.body && (
                  <div className="mt-3 text-muted-foreground leading-relaxed space-y-3">
                    {s.body.split(/\n\s*\n/).map((para, i) => (
                      <p key={i}>{para}</p>
                    ))}
                  </div>
                )}
              </article>
            ))}

          <p className="text-sm text-muted-foreground pt-6 border-t border-foreground/15">
            Last updated: {new Date().getFullYear()}.
          </p>
        </div>
      </section>

      <Footer />
    </main>
  )
}
