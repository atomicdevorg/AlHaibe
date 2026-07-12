import { Star, Quote } from "lucide-react"
import { departmentLogos } from "@/components/department-logos"
import { listPublishedTestimonials } from "@/lib/content"
import { TestimonialCard, TestimonialHeading } from "@/components/testimonials-client"
import type { DepartmentSlug } from "@/lib/site"

const KNOWN_SLUGS: DepartmentSlug[] = ["furniture", "wood", "live-edge"]

const SLUG_LABELS: Record<DepartmentSlug, string> = {
  furniture: "Furniture",
  wood: "Wood",
  "live-edge": "Live Edge",
}

export async function Testimonials() {
  const rows = await listPublishedTestimonials()
  if (rows.length === 0) return null

  return (
    <section className="py-24 bg-secondary/30">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <TestimonialHeading
          eyebrow="From Our Customers"
          headline="Built once, used for decades"
        />

        <div className="grid md:grid-cols-3 gap-5">
          {rows.map((t, index) => {
            const slug = (KNOWN_SLUGS as string[]).includes(
              t.departmentSlug ?? ""
            )
              ? (t.departmentSlug as DepartmentSlug)
              : null
            const Logo = slug ? departmentLogos[slug] : null
            const departmentLabel = slug ? SLUG_LABELS[slug] : null

            return (
              <TestimonialCard key={t.id} index={index}>
                <Quote
                  className="h-8 w-8 text-primary/10 absolute top-6 right-6"
                  aria-hidden
                />

                <div className="flex gap-0.5 mb-4">
                  {Array.from({ length: t.rating }).map((_, i) => (
                    <Star
                      key={i}
                      className="h-4 w-4 fill-accent text-accent"
                      aria-hidden
                    />
                  ))}
                </div>

                <p className="text-foreground leading-relaxed mb-6">{`"${t.quote}"`}</p>

                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium text-foreground">{t.authorName}</p>
                    {t.authorContext && (
                      <p className="text-sm text-muted-foreground">
                        {t.authorContext}
                      </p>
                    )}
                  </div>
                  {Logo && departmentLabel && (
                    <span className="inline-flex items-center gap-1.5 text-[10px] font-medium tracking-[0.1em] text-primary uppercase">
                      <Logo className="h-3 w-3" />
                      {departmentLabel}
                    </span>
                  )}
                </div>
              </TestimonialCard>
            )
          })}
        </div>
      </div>
    </section>
  )
}
