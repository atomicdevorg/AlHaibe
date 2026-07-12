import type { Metadata } from "next"
import { Header } from "@/components/header"
import { Footer } from "@/components/footer"
import { PageHero } from "@/components/page-hero"
import { getContentBlock } from "@/lib/content"

export const metadata: Metadata = {
  title: "Privacy — Galerie Antoine El Haibe",
  description:
    "How Galerie Antoine El Haibe collects, uses and protects your personal information.",
}

export const dynamic = "force-dynamic"

export default async function PrivacyPage() {
  const policy = await getContentBlock("privacy.policy")

  return (
    <main className="min-h-screen bg-background">
      <Header />
      <PageHero
        eyebrow={policy?.eyebrow ?? "Privacy"}
        title={policy?.headline ?? "A short, plain-language policy."}
        subtitle={
          policy?.body ??
          "We take your information as seriously as we take your furniture orders. Here's exactly how we handle it."
        }
      />

      <section className="py-20">
        <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8 space-y-10">
          {policy && policy.isPublished &&
            policy.items.map((s) => (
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
